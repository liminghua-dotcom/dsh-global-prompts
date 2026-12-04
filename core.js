import { randomUUID } from 'node:crypto';

export const LIMITS = Object.freeze({ maxPrompts: 32, maxContentBytes: 65536, maxTotalBytes: 262144, maxSessions: 128 });
export const INITIAL_STATE = Object.freeze({ revision: 0, enabled: true, prompts: Object.freeze([]), harnessDisabled: Object.freeze([]), sessions: Object.freeze({}) });
export const SECTION_NAME = 'local:global-prompts';

export class PromptError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'PromptError';
    this.code = code;
    this.status = status;
  }
}

function fail(code, message, status) { throw new PromptError(code, message, status); }
function object(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function text(value, field, maxBytes, allowEmpty = false) {
  if (typeof value !== 'string' || (!allowEmpty && !value.trim()) || value.includes('\0')) {
    fail('INVALID_TEXT', `${field} must be nonempty text without NUL characters.`);
  }
  if (Buffer.byteLength(value, 'utf8') > maxBytes) fail('TOO_LARGE', `${field} exceeds ${maxBytes} UTF-8 bytes.`);
  return value;
}
function title(value) {
  const result = text(value, 'title', 480).trim();
  if (result.length > 120 || /[\r\n]/u.test(result)) fail('INVALID_TITLE', 'title must be one line of at most 120 characters.');
  return result;
}
function boolean(value, field) {
  if (typeof value !== 'boolean') fail('INVALID_BOOLEAN', `${field} must be true or false.`);
  return value;
}
function id(value) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/u.test(value)) fail('INVALID_ID', 'Invalid prompt id.');
  return value;
}
/** Workspace ids are opaque; an empty list means every workspace. */
function workspaceIds(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 64) fail('INVALID_WORKSPACES', 'workspaces must be a list of at most 64 workspace ids.');
  const seen = new Set();
  for (const entry of value) {
    if (typeof entry !== 'string' || !entry.trim() || entry.length > 200 || /[\u0000-\u001f\u007f]/u.test(entry)) {
      fail('INVALID_WORKSPACES', 'Every workspace id must be nonempty printable text.');
    }
    seen.add(entry);
  }
  return [...seen];
}

function workspaceId(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 200 || /[\u0000-\u001f\u007f]/u.test(value)) {
    fail('INVALID_WORKSPACES', 'A workspace id must be nonempty printable text.');
  }
  return value;
}

/** A Session id: opaque, but printable and bounded like a workspace id. */
function sessionId(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 200 || /[\u0000-\u001f\u007f]/u.test(value)) {
    fail('INVALID_SESSION', 'A session id must be nonempty printable text.');
  }
  return value;
}

/** One Session's own switch state; an absent field inherits the profile defaults. */
function sessionOverride(value) {
  if (!object(value)) fail('INVALID_SESSION_OVERRIDE', 'A session override must be an object.');
  const override = {};
  if (value.enabled !== undefined) override.enabled = boolean(value.enabled, 'enabled');
  if (value.harness !== undefined) override.harness = boolean(value.harness, 'harness');
  if (value.promptIds !== undefined) {
    if (!Array.isArray(value.promptIds) || value.promptIds.length > LIMITS.maxPrompts) {
      fail('TOO_MANY', `A session may select at most ${LIMITS.maxPrompts} prompts.`);
    }
    override.promptIds = workspaceIds(value.promptIds);
  }
  return override;
}

function sessionOverrides(value) {
  if (value === undefined) return {};
  if (!object(value)) fail('INVALID_SESSIONS', 'sessions must be an object keyed by session id.');
  const entries = Object.entries(value);
  if (entries.length > LIMITS.maxSessions) fail('TOO_MANY', `At most ${LIMITS.maxSessions} session overrides are allowed.`);
  const map = {};
  for (const [key, override] of entries) map[sessionId(key)] = sessionOverride(override);
  return map;
}

/** Validate persisted state before using it. Malformed state never silently becomes an empty library. */
export function validateState(value = INITIAL_STATE) {
  if (!object(value) || !Number.isSafeInteger(value.revision) || value.revision < 0 || typeof value.enabled !== 'boolean' || !Array.isArray(value.prompts)) {
    fail('INVALID_STATE', 'The saved global prompt configuration is invalid.');
  }
  if (value.prompts.length > LIMITS.maxPrompts) fail('TOO_MANY', `At most ${LIMITS.maxPrompts} prompts are allowed.`);
  const seen = new Set();
  let bytes = 0;
  const prompts = value.prompts.map(p => {
    if (!object(p)) fail('INVALID_STATE', 'Invalid saved prompt.');
    const key = id(p.id);
    if (seen.has(key)) fail('DUPLICATE_ID', 'Saved prompt ids must be unique.');
    seen.add(key);
    const content = text(p.content, 'content', LIMITS.maxContentBytes);
    bytes += Buffer.byteLength(content, 'utf8');
    return {
      id: key, title: title(p.title), content,
      enabled: boolean(p.enabled, 'enabled'),
      source: text(p.source ?? '', 'source', 1024, true),
      workspaces: workspaceIds(p.workspaces),
    };
  });
  if (bytes > LIMITS.maxTotalBytes) fail('TOO_LARGE', `Combined prompt content exceeds ${LIMITS.maxTotalBytes} UTF-8 bytes.`);
  return {
    revision: value.revision, enabled: value.enabled, prompts,
    harnessDisabled: workspaceIds(value.harnessDisabled),
    sessions: sessionOverrides(value.sessions),
  };
}

function sourceFilename(name) {
  const result = text(name, 'filename', 1024).replaceAll('\\', '/').split('/').at(-1);
  if (!result || !/\.(md|markdown)$/iu.test(result)) fail('INVALID_FILE', 'Import accepts .md and .markdown files only.');
  return result;
}

export function promptFromMarkdown(file, makeId = randomUUID) {
  if (!object(file)) fail('INVALID_FILE', 'Each imported file needs a name and content.');
  const name = sourceFilename(file.name);
  const raw = text(file.content, 'Markdown content', LIMITS.maxContentBytes);
  const content = raw.replace(/^\uFEFF/u, '');
  text(content, 'Markdown content', LIMITS.maxContentBytes);
  const heading = /^ {0,3}#{1,6}[\t ]+(.+?)[\t ]*#*[\t ]*$/mu.exec(content)?.[1]?.trim();
  const label = (heading || name.replace(/\.(md|markdown)$/iu, '')).slice(0, 120);
  return { id: id(makeId()), title: title(label), content, enabled: false, source: name, workspaces: [] };
}

/** Pure transition shared by UI and agent operations. */
export function transition(current, request, makeId = randomUUID) {
  const state = validateState(current);
  if (!object(request)) fail('INVALID_REQUEST', 'A JSON object is required.');
  if (!Number.isSafeInteger(request.expectedRevision) || request.expectedRevision < 0) {
    fail('REVISION_REQUIRED', 'Read the current library and supply expectedRevision before changing it.');
  }
  if (request.expectedRevision !== state.revision) fail('CONFLICT', 'The library changed elsewhere. Reload before saving.', 409);
  if (state.revision === Number.MAX_SAFE_INTEGER) fail('REVISION_LIMIT', 'The configuration revision limit has been reached.');
  const prompts = state.prompts.map(p => ({ ...p }));
  const index = () => {
    const at = prompts.findIndex(p => p.id === id(request.id));
    if (at < 0) fail('NOT_FOUND', 'The prompt no longer exists.', 404);
    return at;
  };
  let enabled = state.enabled;
  let harnessDisabled = [...state.harnessDisabled];
  let sessions = Object.fromEntries(Object.entries(state.sessions).map(([key, value]) => [key, { ...value }]));
  switch (request.action) {
    case 'set_enabled': enabled = boolean(request.enabled, 'enabled'); break;
    case 'set_harness': {
      const workspace = workspaceId(request.workspaceId);
      const next = boolean(request.enabled, 'enabled');
      harnessDisabled = harnessDisabled.filter(entry => entry !== workspace);
      if (!next) harnessDisabled.push(workspace);
      break;
    }
    case 'set_session': {
      const key = sessionId(request.sessionId);
      const override = sessionOverride(request.override ?? {});
      // An empty override removes the entry instead of storing an inert key.
      if (Object.keys(override).length === 0) delete sessions[key];
      else sessions[key] = override;
      break;
    }
    case 'save': {
      const at = request.id === undefined ? -1 : index();
      const previous = at < 0 ? undefined : prompts[at];
      const prompt = {
        id: previous?.id ?? id(makeId()), title: title(request.title),
        content: text(request.content, 'content', LIMITS.maxContentBytes),
        enabled: request.enabled === undefined ? previous?.enabled ?? false : boolean(request.enabled, 'enabled'),
        source: text(request.source ?? previous?.source ?? '', 'source', 1024, true),
        workspaces: request.workspaces === undefined ? previous?.workspaces ?? [] : workspaceIds(request.workspaces),
      };
      if (at < 0) prompts.push(prompt); else prompts[at] = prompt;
      break;
    }
    case 'toggle': prompts[index()].enabled = boolean(request.enabled, 'enabled'); break;
    case 'delete': prompts.splice(index(), 1); break;
    case 'move': {
      const at = index();
      if (!['up', 'down'].includes(request.direction)) fail('INVALID_DIRECTION', 'direction must be up or down.');
      const to = at + (request.direction === 'up' ? -1 : 1);
      if (to >= 0 && to < prompts.length) [prompts[at], prompts[to]] = [prompts[to], prompts[at]];
      break;
    }
    case 'import': {
      if (request.enabled !== undefined && request.enabled !== false) fail('IMPORT_DISABLED', 'Imported prompts start disabled; enable them after review.');
      if (!Array.isArray(request.files) || request.files.length === 0 || request.files.length > LIMITS.maxPrompts) {
        fail('INVALID_FILES', `Select between 1 and ${LIMITS.maxPrompts} Markdown files.`);
      }
      prompts.push(...request.files.map(file => promptFromMarkdown(file, makeId)));
      break;
    }
    default: fail('INVALID_ACTION', 'Unknown global prompt operation.');
  }
  const candidate = validateState({ revision: state.revision + 1, enabled, prompts, harnessDisabled, sessions });
  // Idempotent switches and boundary moves do not invalidate other open editors.
  if (candidate.enabled === state.enabled
    && JSON.stringify(candidate.prompts) === JSON.stringify(state.prompts)
    && JSON.stringify(candidate.harnessDisabled) === JSON.stringify(state.harnessDisabled)
    && JSON.stringify(candidate.sessions) === JSON.stringify(state.sessions)) return state;
  return candidate;
}

/**
 * Render the instructions one agent receives: the profile's enabled prompts that
 * apply to its workspace, then that Session's own selection. A Session override
 * replaces the profile selection rather than adding to it.
 * @param current - persisted library state.
 * @param workspaceId - the agent session's workspace, when known.
 * @param sessionId - the agent session the instructions are for.
 * @returns the combined heading-and-body text, or '' when nothing applies.
 */
export function renderGlobalPrompt(current, workspaceId, sessionId) {
  const state = validateState(current);
  const override = sessionId === undefined ? undefined : state.sessions[sessionId];
  if (override?.enabled === false) return '';
  if (!state.enabled) return '';
  const profilePrompts = state.prompts.filter(p => p.enabled
    && (p.workspaces.length === 0 || (workspaceId !== undefined && p.workspaces.includes(workspaceId))));
  let prompts = profilePrompts;
  if (override?.promptIds !== undefined) {
    const selected = new Set(override.promptIds);
    // An explicit Session selection still needs the prompt to be enabled here.
    prompts = state.prompts.filter(p => selected.has(p.id) && p.enabled);
  }
  if (!prompts.length) return '';
  const heading = override?.promptIds === undefined
    ? 'User-authored global instructions for this DSH profile:'
    : 'User-authored instructions for this session:';
  return `${heading}\n\n` + prompts.map(p => `## ${p.title}\n\n${p.content}`).join('\n\n');
}

/**
 * The effective per-Session switch state, with profile and workspace defaults
 * applied. The header menu and the settings page both read this.
 * @param current - persisted library state.
 * @param workspaceId - the Session's workspace, when known.
 * @param sessionId - the Session in question.
 * @returns whether this Session sends prompts and whether it keeps the built-in prompt.
 */
export function sessionSettings(current, workspaceId, sessionId) {
  const state = validateState(current);
  const override = sessionId === undefined ? undefined : state.sessions[sessionId];
  const harnessDefault = workspaceId === undefined || harnessEnabledIn(state, workspaceId);
  return {
    enabled: override?.enabled ?? state.enabled,
    harness: override?.harness ?? harnessDefault,
    promptIds: override?.promptIds,
    availablePromptIds: state.prompts.filter(p => p.enabled).map(p => p.id),
    override: override === undefined ? {} : { ...override },
  };
}

/** Render an assembled prompt for display: resolve known variables, drop empty sections. */
export function renderAssemblyText(assembly) {
  const variables = assembly?.variables ?? {};
  const interpolate = (text, flag) => {
    if (flag === false) return text;
    return text.replace(/\{\{([a-z][a-z0-9_]*)\}\}/gu, (match, name) => (
      Object.hasOwn(variables, name) && variables[name] !== undefined ? variables[name] : match
    ));
  };
  return (assembly?.sections ?? [])
    .map(section => interpolate(section.text, section.interpolate))
    .filter(text => text.length > 0)
    .join('\n\n');
}

/** The Harness prompt is enabled in a workspace unless that workspace opted out. */
export function harnessEnabledIn(state, workspaceId) {
  return !validateState(state).harnessDisabled.includes(workspaceId);
}

export function summarizeState(state) {
  return {
    revision: state.revision, enabled: state.enabled,
    harnessDisabled: state.harnessDisabled,
    sessions: state.sessions,
    activeCount: state.enabled ? state.prompts.filter(p => p.enabled).length : 0,
    prompts: state.prompts.map(({ content, ...p }) => ({ ...p, characters: content.length, bytes: Buffer.byteLength(content, 'utf8') })),
  };
}

/** This Host service is the single business entry for UI actions and the model tool. */
export class GlobalPromptsService {
  #queue = Promise.resolve();
  constructor({ readState, persist, writable, workspaces = () => [], knownWorkspaces = () => undefined }) {
    this.readState = readState;
    this.persist = persist;
    this.writable = writable;
    this.workspaces = workspaces;
    this.knownWorkspaces = knownWorkspaces;
  }
  snapshot() { return validateState(this.readState()); }
  async dispatch(request) {
    if (!object(request)) fail('INVALID_REQUEST', 'A JSON object is required.');
    if (request.action === 'list') {
      return { ok: true, state: this.snapshot(), workspaces: this.workspaces(), scope: 'profile' };
    }
    if (request.action === 'get') {
      const prompt = this.snapshot().prompts.find(p => p.id === id(request.id));
      if (!prompt) fail('NOT_FOUND', 'The prompt no longer exists.', 404);
      return { ok: true, prompt, workspaces: this.workspaces() };
    }
    if (!this.writable()) fail('READ_ONLY', 'Configuration cannot be saved in this profile.', 403);
    if (request.workspaces !== undefined) {
      const known = this.knownWorkspaces();
      if (known !== undefined) {
        const unknown = workspaceIds(request.workspaces).filter(entry => !known.includes(entry));
        if (unknown.length > 0) fail('WORKSPACE_UNKNOWN', `Unknown workspace: ${unknown.join(', ')}.`, 400);
      }
    }
    if (request.action === 'set_harness') {
      const known = this.knownWorkspaces();
      const workspace = workspaceId(request.workspaceId);
      if (known !== undefined && !known.includes(workspace)) fail('WORKSPACE_UNKNOWN', `Unknown workspace: ${workspace}.`, 400);
    }
    if (request.action === 'set_session') sessionId(request.sessionId);
    const task = this.#queue.then(async () => {
      await this.persist(current => transition(current, request));
      return { ok: true, state: this.snapshot(), workspaces: this.workspaces() };
    });
    this.#queue = task.catch(() => {});
    return task;
  }
}

export function createPromptTool(service) {
  return {
    name: 'global_prompts',
    description: 'Manage 全局提示词 across every workspace in the current DSH profile. Change persistent rules only when the user requests it. List for ids, revisions, workspace scope and per-Session overrides; get for full text. Changes affect subsequent model steps. Imported Markdown prompts start disabled. A prompt without workspaces applies everywhere; with workspace ids it applies only in those workspaces. set_session stores one Session override: enabled, harness, and promptIds replace that Session\'s profile defaults.',
    parameters: {
      type: 'object', required: ['action'], additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['list', 'get', 'save', 'toggle', 'set_enabled', 'delete', 'import', 'move', 'set_harness', 'set_session'] },
        expectedRevision: { type: 'integer', minimum: 0, description: 'Required for every mutation; use the revision returned by list.' },
        id: { type: 'string', description: 'Prompt id for get, update, toggle, delete or move; omit to create with save.' },
        title: { type: 'string', description: 'One-line title for save, at most 120 characters.' },
        content: { type: 'string', description: 'Full prompt text for save, at most 64 KiB UTF-8.' },
        enabled: { type: 'boolean', description: 'Required for toggle/set_enabled. New saves default to false. Import only accepts false. For set_harness it is whether the built-in prompt stays enabled in workspaceId.' },
        source: { type: 'string', description: 'Optional source filename for save.' },
        direction: { type: 'string', enum: ['up', 'down'], description: 'Required for move.' },
        workspaces: {
          type: 'array', description: 'Workspace ids this prompt applies to (save only). Omit or send [] for every workspace.',
          items: { type: 'string' },
        },
        workspaceId: { type: 'string', description: 'Required for set_harness: the workspace whose built-in prompt switch changes.' },
        sessionId: { type: 'string', description: 'Required for set_session: the Session this override belongs to.' },
        override: {
          type: 'object', additionalProperties: false,
          description: 'Required for set_session. Omit a field to inherit the profile/workspace default; an empty object removes the Session override entirely. promptIds replaces the selection for this Session instead of adding to it.',
          properties: {
            enabled: { type: 'boolean', description: 'Whether this Session sends prompts at all.' },
            harness: { type: 'boolean', description: 'Whether this Session keeps the Harness built-in prompt.' },
            promptIds: { type: 'array', description: 'Exact prompt ids this Session sends.', items: { type: 'string' } },
          },
        },
        files: {
          type: 'array', description: 'Required for import; .md/.markdown text files, at most 32 prompts in the library.',
          items: { type: 'object', required: ['name', 'content'], additionalProperties: false, properties: { name: { type: 'string' }, content: { type: 'string' } } },
        },
      },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
    },
    isConcurrencySafe: args => args?.action === 'list' || args?.action === 'get',
    async execute(args) {
      try {
        const result = await service.dispatch(args);
        return result.state ? { ...result, state: summarizeState(result.state) } : result;
      } catch (error) {
        if (!(error instanceof PromptError)) throw error;
        return { ok: false, error: { code: error.code, message: error.message }, ...(error.code === 'CONFLICT' ? { state: summarizeState(service.snapshot()) } : {}) };
      }
    },
  };
}
