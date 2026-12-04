import z from '@deepseek-ai/schemastery';
import {
  INITIAL_STATE, LIMITS, GlobalPromptsService, createPromptTool,
  renderAssemblyText, renderGlobalPrompt, sessionSettings, validateState, SECTION_NAME,
} from './core.js';
import { API_PATH, createHttpHandler } from './http.js';

export const name = 'local-global-prompts';
export const inject = ['systemPrompt', 'configEditor', 'webServer', 'connection', 'tools'];

const PromptSchema = z.object({
  id: z.string().required(),
  title: z.string().min(1).max(120).required(),
  content: z.string().min(1).required(),
  enabled: z.boolean().default(false),
  source: z.string().default(''),
  workspaces: z.array(z.string()).default([]),
});

export const Config = z.object({
  state: z.object({
    revision: z.number().step(1).min(0).default(0),
    enabled: z.boolean().default(true),
    prompts: z.array(PromptSchema).max(LIMITS.maxPrompts).default([]),
    harnessDisabled: z.array(z.string()).default([]),
    sessions: z.dict(z.object({
      enabled: z.boolean(),
      harness: z.boolean(),
      promptIds: z.array(z.string()),
    })).default({}),
  }).default({ revision: 0, enabled: true, prompts: [], harnessDisabled: [], sessions: {} }).volatile(),
});

/**
 * Resolve the workspace a Session belongs to through the durable registry's
 * canonical-cwd index. Unknown sessions simply receive global prompts only.
 * @param ctx - profile context that may provide `workspaceRegistry`.
 * @param id - the Session id.
 * @returns the owning workspace, when one matches.
 */
function workspaceOfSession(ctx, id) {
  if (id === undefined || id === null) return undefined;
  const registry = ctx.get('workspaceRegistry');
  if (registry === undefined) return undefined;
  try {
    return registry.list().find(workspace => workspace.sessionIds.includes(id));
  } catch {
    return undefined;
  }
}

/**
 * Mounted at profile scope so every workspace and agent scope inherits the
 * contribution. The profile section is the fallback for agents that never got a
 * scoped one; a scoped section shadows it per agent.
 */
export function apply(ctx, config) {
  const entry = ctx.fiber.entry;
  const editor = ctx.configEditor;
  const readState = () => validateState(config.state.get() ?? INITIAL_STATE);
  // Fail loudly on a malformed hand-edited configuration instead of dropping the library.
  readState();
  const workspaceList = () => {
    const registry = ctx.get('workspaceRegistry');
    if (registry === undefined) return [];
    try {
      return registry.list().map(({ id, title, path }) => ({ id, title, path }));
    } catch {
      return [];
    }
  };
  const knownWorkspaceIds = () => ctx.get('workspaceRegistry') === undefined ? undefined : workspaceList().map(workspace => workspace.id);
  const service = new GlobalPromptsService({
    readState,
    writable: () => entry !== undefined && editor !== undefined,
    workspaces: workspaceList,
    knownWorkspaces: knownWorkspaceIds,
    persist: change => editor.edit(entry, current => ({
      ...current,
      state: change(validateState(current.state ?? INITIAL_STATE)),
    })),
  });

  ctx.effect(() => ctx.provide('localGlobalPrompts', service), 'global-prompts: service');
  // Fallback: every workspace's global prompts only, for agents without a scoped section.
  ctx.effect(() => ctx.systemPrompt.section({
    name: SECTION_NAME,
    order: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX') + 50,
    interpolate: false,
    text: () => renderGlobalPrompt(readState()),
  }), 'global-prompts: instructions');

  // Read-only view of the prompt the profile currently assembles. Workspace
  // suppression is deliberately not applied here: the card shows what Harness
  // would send without the per-workspace opt-out, and the UI marks an opt-out.
  const harnessPrompt = async () => {
    try {
      const assembly = await ctx.systemPrompt.assemble({});
      const text = renderAssemblyText(assembly);
      return { text, characters: text.length, sections: assembly.sections.length, source: 'global-assembly' };
    } catch (error) {
      return {
        text: '', characters: 0, sections: 0, source: 'unavailable',
        error: error instanceof Error ? error.message : String(error),
      };
    }
  };

  // Per-agent sections add the prompts scoped to that agent's workspace. A
  // scoped section with the same name shadows the fallback above, so text is
  // never contributed twice; the text closure resolves the workspace and the
  // Session override on every assembly, so changes apply from the next step.
  const scopedDisposers = new Map();
  const attach = (agent) => {
    if (agent === undefined || agent === null || typeof agent.id !== 'string') return;
    if (scopedDisposers.has(agent.id) || typeof agent.ctx?.effect !== 'function' || typeof agent.ctx?.systemPrompt?.section !== 'function') return;
    const sessionId = () => agent.session?.id ?? agent.id;
    const workspaceId = () => workspaceOfSession(ctx, sessionId())?.id;
    const harnessSuppressed = () => !sessionSettings(readState(), workspaceId(), sessionId()).harness;
    const disposers = [];
    try {
      disposers.push(agent.ctx.effect(() => agent.ctx.systemPrompt.section({
        name: SECTION_NAME,
        order: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX') + 50,
        interpolate: false,
        text: () => renderGlobalPrompt(readState(), workspaceId(), sessionId()),
      }), 'global-prompts: agent workspace instructions'));
      // An opt-out keeps this plugin's own prompt and drops every other section
      // and runtime context for that agent. A preset's complete section is
      // restored after this waterfall, so complete presets keep their prompt.
      disposers.push(agent.ctx.on('system-prompt/assemble', async (assembly, _context, next) => {
        const base = await next();
        if (!harnessSuppressed()) return base;
        return {
          ...base,
          sections: base.sections.filter(section => section.name === SECTION_NAME),
          contexts: [],
        };
      }));
    } catch {
      // A disposing agent scope must not fail creation or the plugin unload.
      for (const dispose of disposers) {
        try { dispose(); } catch { /* the agent scope may already be gone */ }
      }
      return;
    }
    scopedDisposers.set(agent.id, disposers);
  };
  const detach = (agentId) => {
    const disposers = scopedDisposers.get(agentId);
    if (disposers === undefined) return;
    scopedDisposers.delete(agentId);
    for (const dispose of disposers) {
      try { dispose(); } catch { /* the agent scope may already be gone */ }
    }
  };
  // Unloading the plugin also removes every per-agent registration it owns.
  ctx.effect(() => () => {
    for (const agentId of [...scopedDisposers.keys()]) detach(agentId);
  }, 'global-prompts: agent sections');
  ctx.on('agent/created', ({ agent }) => { attach(agent); });
  ctx.on('agent/disposed', ({ agent }) => { if (agent !== undefined) detach(agent.id); });
  // A plugin mounted into a running profile also serves its live agents.
  try {
    for (const agent of ctx.get('agents')?.list() ?? []) attach(agent);
  } catch {
    // No live-agent registry in this deployment: created agents still attach.
  }

  ctx.effect(() => ctx.tools.register(createPromptTool(service)), 'global-prompts: tool');
  // Per-Session read used by the conversation header menu: the effective switches
  // plus the text this Session would currently send, resolved the same way the
  // per-agent section does.
  const sessionView = async ({ sessionId }) => {
    const workspace = workspaceOfSession(ctx, sessionId);
    const workspaceId = workspace?.id;
    const settings = sessionSettings(readState(), workspaceId, sessionId);
    return {
      sessionId,
      workspace: workspace === undefined ? null : { id: workspace.id, title: workspace.title },
      settings,
      text: renderGlobalPrompt(readState(), workspaceId, sessionId),
      prompts: readState().prompts.filter(p => p.enabled).map(({ id, title }) => ({ id, title })),
    };
  };
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: API_PATH,
    handler: createHttpHandler(service, ctx.connection, { harness: harnessPrompt, session: sessionView }),
  }), 'global-prompts: authenticated settings API');

  // A purpose-built editor owns this library; suppress the duplicate automatic config form.
  ctx.inject(['settings'], inner => {
    inner.effect(() => inner.settings.configure({ auto: false }), 'global-prompts: settings policy');
  });
}
