import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { Config, apply } from '../index.js';
import { INITIAL_STATE, SECTION_NAME, GlobalPromptsService } from '../core.js';
import { API_PATH, createHttpHandler } from '../http.js';

function fixture(options = {}) {
  let raw = {};
  let state = structuredClone(INITIAL_STATE);
  const effects = [];
  const sections = [];
  const tools = [];
  const routes = [];
  const events = new Map();
  const agents = options.agents ?? [];
  const registry = options.registry;
  const ctx = {
    fiber: { entry: { id: 'local-global-prompts' } },
    configEditor: { async edit(_entry, change) { raw = change(raw); state = structuredClone(raw.state); } },
    systemPrompt: {
      getSectionOrder: () => 10200,
      section(section) { sections.push(section); return () => sections.splice(sections.indexOf(section), 1); },
      async assemble() {
        return {
          sections: [{ name: 'harness:identity', text: 'Harness identity.' }],
          contexts: [],
          variables: {},
        };
      },
    },
    tools: { register(tool) { tools.push(tool); return () => tools.splice(tools.indexOf(tool), 1); } },
    webServer: { register(route) { routes.push(route); return () => routes.splice(routes.indexOf(route), 1); } },
    connection: { admit: () => ({ peer: { principal: { kind: 'owner' } } }) },
    provide() { return () => {}; },
    effect(factory) { const dispose = factory(); effects.push(dispose); return dispose; },
    on(event, listener) {
      const list = events.get(event) ?? [];
      list.push(listener);
      events.set(event, list);
      return () => { events.set(event, (events.get(event) ?? []).filter(entry => entry !== listener)); };
    },
    get(service) {
      if (service === 'agents') return { list: () => agents };
      if (service === 'workspaceRegistry') return registry;
      return undefined;
    },
    emit(event, payload) { for (const listener of events.get(event) ?? []) listener(payload); },
    inject(_keys, callback) { callback({ settings: { configure: () => () => {} }, effect: factory => { effects.push(factory()); } }); },
  };
  apply(ctx, { state: { get: () => state } });
  return { sections, tools, routes, agents, ctx, dispose() { effects.reverse().forEach(f => f?.()); } };
}

/** A stand-in Agent exposing just the members the per-agent wiring touches. */
function fakeAgent(id, sessionId) {
  const scoped = [];
  const listeners = new Map();
  const agent = {
    id,
    session: { id: sessionId },
    ctx: {
      systemPrompt: { section(section) { scoped.push(section); return () => scoped.splice(scoped.indexOf(section), 1); } },
      effect(factory) { const dispose = factory(); return dispose; },
      on(event, listener) {
        const list = listeners.get(event) ?? [];
        list.push(listener);
        listeners.set(event, list);
        return () => { listeners.set(event, (listeners.get(event) ?? []).filter(entry => entry !== listener)); };
      },
    },
  };
  return { agent, scoped, listeners };
}

/** Run the agent's assemble waterfall listener against a fake base assembly. */
async function runWaterfall(listener, sections = [{ name: 'harness:identity', text: 'Harness identity.' }]) {
  const base = { sections, contexts: [{ name: 'cwd', text: 'cwd: /x' }], variables: {} };
  return listener(base, {}, async () => base);
}

test('the official schema creates a live state reference with valid empty defaults', () => {
  const config = Config({});
  assert.deepEqual(config.state.get(), { revision: 0, enabled: true, prompts: [], harnessDisabled: [], sessions: {} });
  assert.throws(() => Config({ state: { revision: -1 } }));
});

test('plugin contributes one literal global section and saves without re-registering', async () => {
  const host = fixture();
  assert.equal(host.sections.length, 1);
  assert.equal(host.sections[0].name, SECTION_NAME);
  assert.equal(host.sections[0].interpolate, false);
  assert.equal(host.sections[0].complete, undefined);
  assert.equal(host.sections[0].text(), '');
  assert.equal(host.routes[0].path, API_PATH);
  const tool = host.tools[0];
  const created = await tool.execute({ action: 'save', expectedRevision: 0, title: 'Global', content: 'Keep {{braces}} literal.', enabled: true });
  assert.equal(created.ok, true);
  assert.match(host.sections[0].text(), /Keep \{\{braces\}\} literal\./);
  await tool.execute({ action: 'set_enabled', expectedRevision: 1, enabled: false });
  assert.equal(host.sections[0].text(), '');
  assert.equal(host.sections.length, 1);
  host.dispose();
  assert.equal(host.sections.length, 0);
  assert.equal(host.routes.length, 0);
  assert.equal(host.tools.length, 0);
});

test('a workspace-scoped prompt reaches only the agent whose session owns that workspace', async () => {
  const cat = fakeAgent('agent-cat', 'session-cat');
  const other = fakeAgent('agent-other', 'session-other');
  const registry = {
    list: () => [
      { id: 'ws_cat', title: 'cat', path: 'C:/cat', sessionIds: ['session-cat'] },
      { id: 'ws_other', title: 'other', path: 'C:/other', sessionIds: ['session-other'] },
    ],
  };
  const host = fixture({ agents: [cat.agent, other.agent], registry });
  // The profile keeps exactly one fallback; each live agent gets one scoped section.
  assert.equal(host.sections.length, 1);
  assert.equal(cat.scoped.length, 1);
  assert.equal(other.scoped.length, 1);
  assert.equal(cat.scoped[0].name, SECTION_NAME);
  const tool = host.tools[0];
  await tool.execute({ action: 'save', expectedRevision: 0, title: 'Cat rules', content: 'Only for cat.', enabled: true, workspaces: ['ws_cat'] });
  await tool.execute({ action: 'save', expectedRevision: 1, title: 'Shared', content: 'Everywhere.', enabled: true });
  assert.match(cat.scoped[0].text(), /Only for cat\./);
  assert.match(cat.scoped[0].text(), /Everywhere\./);
  assert.doesNotMatch(other.scoped[0].text(), /Only for cat\./);
  assert.match(other.scoped[0].text(), /Everywhere\./);
  // The fallback stays global-only, so an agent without a scoped section is safe.
  assert.doesNotMatch(host.sections[0].text(), /Only for cat\./);
  assert.match(host.sections[0].text(), /Everywhere\./);
  // An agent that starts later attaches through the event.
  const late = fakeAgent('agent-late', 'session-cat');
  host.ctx.emit('agent/created', { agent: late.agent });
  assert.equal(late.scoped.length, 1);
  assert.match(late.scoped[0].text(), /Only for cat\./);
  host.dispose();
});

test('the fallback section never leaks workspace-scoped prompts', () => {
  const host = fixture();
  assert.equal(host.sections.length, 1);
  assert.equal(host.sections[0].text(), '');
  host.dispose();
});

test('the built-in prompt is shown read-only and toggled per workspace, never globally', async () => {
  const cat = fakeAgent('agent-cat', 'session-cat');
  const registry = { list: () => [{ id: 'ws_cat', title: 'cat', path: 'C:/cat', sessionIds: ['session-cat'] }] };
  const host = fixture({ agents: [cat.agent], registry });
  const tool = host.tools[0];
  const listed = await tool.execute({ action: 'list' });
  assert.deepEqual(listed.state.harnessDisabled, []);
  assert.deepEqual(listed.workspaces, [{ id: 'ws_cat', title: 'cat', path: 'C:/cat' }]);
  // Enabled by default: the waterfall listener leaves the full prompt alone.
  const listener = cat.listeners.get('system-prompt/assemble')[0];
  assert.equal(typeof listener, 'function');
  const enabled = await runWaterfall(listener);
  assert.equal(enabled.sections.length, 1);
  assert.equal(enabled.contexts.length, 1);
  // Disable it for the workspace: only this plugin's section survives.
  const disabled = await tool.execute({ action: 'set_harness', expectedRevision: 0, workspaceId: 'ws_cat', enabled: false });
  assert.equal(disabled.ok, true);
  assert.deepEqual(disabled.state.harnessDisabled, ['ws_cat']);
  const suppressed = await runWaterfall(listener);
  assert.deepEqual(suppressed.sections, []);
  assert.deepEqual(suppressed.contexts, []);
  // Re-enable restores the default.
  const restored = await tool.execute({ action: 'set_harness', expectedRevision: 1, workspaceId: 'ws_cat', enabled: true });
  assert.deepEqual(restored.state.harnessDisabled, []);
  assert.equal((await runWaterfall(listener)).sections.length, 1);
  const unknown = await tool.execute({ action: 'set_harness', expectedRevision: 2, workspaceId: 'ws_unknown', enabled: false });
  assert.equal(unknown.error.code, 'WORKSPACE_UNKNOWN');
  host.dispose();
});

test('a Session override drops the built-in prompt for that one Session only', async () => {
  const first = fakeAgent('agent-first', 'session-first');
  const second = fakeAgent('agent-second', 'session-second');
  const registry = {
    list: () => [{ id: 'ws_cat', title: 'cat', path: 'C:/cat', sessionIds: ['session-first', 'session-second'] }],
  };
  const host = fixture({ agents: [first.agent, second.agent], registry });
  const tool = host.tools[0];
  await tool.execute({ action: 'save', expectedRevision: 0, title: 'Shared', content: 'Everywhere.', enabled: true });
  const listener = first.listeners.get('system-prompt/assemble')[0];
  assert.equal((await runWaterfall(listener)).sections.length, 1);
  const off = await tool.execute({ action: 'set_session', expectedRevision: 1, sessionId: 'session-first', override: { harness: false } });
  assert.equal(off.ok, true);
  assert.deepEqual(off.state.sessions['session-first'], { harness: false });
  const suppressed = await runWaterfall(listener);
  assert.deepEqual(suppressed.sections, [], 'the opted-out Session keeps only this plugin section, which is empty without prompts');
  const other = second.listeners.get('system-prompt/assemble')[0];
  assert.equal((await runWaterfall(other)).sections.length, 1, 'the sibling Session keeps the built-in prompt');
  host.dispose();
});

async function apiFixture(t) {
  let state = structuredClone(INITIAL_STATE);
  const service = new GlobalPromptsService({
    readState: () => state, writable: () => true,
    workspaces: () => [{ id: 'ws_cat', title: 'cat', path: 'C:/cat' }],
    knownWorkspaces: () => ['ws_cat'],
    async persist(change) { state = change(state); },
  });
  const connection = {
    admit: req => req.headers.authorization === 'test-owner'
      ? { peer: { principal: { kind: 'owner' } } }
      : req.headers.authorization === 'test-guest'
        ? { peer: { principal: { kind: 'guest' } } }
        : { rejection: 401 },
  };
  const server = createServer(createHttpHandler(service, connection, {
    harness: async () => {
      const text = 'Harness identity.\n\n## Rules\n\nBe precise.';
      return { text, characters: text.length, sections: 2, source: 'global-assembly' };
    },
    session: async ({ sessionId }) => ({
      sessionId,
      workspace: { id: 'ws_cat', title: 'cat' },
      settings: { enabled: true, harness: true, promptIds: undefined, availablePromptIds: [], override: {} },
      text: 'User-authored global instructions for this DSH profile:\n\n## Shared\n\nEverywhere.',
      prompts: [],
    }),
  }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const url = 'http://127.0.0.1:' + server.address().port + API_PATH;
  const send = async (body, options = {}) => {
    const headers = options.headers ?? { authorization: 'test-owner', 'Content-Type': 'application/json', 'X-DSH-Global-Prompts': '1' };
    const response = await fetch(url + (options.query ?? ''), {
      method: options.method ?? (body === undefined ? 'GET' : 'POST'),
      headers,
      ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
      signal: AbortSignal.timeout(5000),
    });
    return { status: response.status, cache: response.headers.get('cache-control'), value: await response.json() };
  };
  return { send, service };
}

test('HTTP reads require native admission and owner authority', async t => {
  const { send } = await apiFixture(t);
  assert.equal((await send(undefined, { headers: {} })).status, 401);
  assert.equal((await send(undefined, { headers: { authorization: 'test-guest' } })).status, 403);
  const owner = await send();
  assert.equal(owner.status, 200);
  assert.equal(owner.cache, 'no-store');
  assert.equal(owner.value.scope, 'profile');
  assert.equal(owner.value.writable, true);
  assert.equal(owner.value.harness.source, 'global-assembly');
  assert.match(owner.value.harness.text, /Harness identity\./);
  assert.equal(owner.value.harness.characters, owner.value.harness.text.length);
});

test('the Session endpoint returns that Session settings when a session id is supplied', async t => {
  const { send } = await apiFixture(t);
  const plain = await send();
  assert.equal(plain.value.session, undefined, 'the profile endpoint omits per-Session data');
  const scoped = await send(undefined, { query: '?sessionId=session-a' });
  assert.equal(scoped.status, 200);
  assert.equal(scoped.value.session.sessionId, 'session-a');
  assert.equal(scoped.value.session.settings.enabled, true);
  assert.equal(scoped.value.session.settings.harness, true);
});

test('HTTP validates method, content type, UTF-8 and body size before mutation', async t => {
  const { send, service } = await apiFixture(t);
  assert.equal((await send(undefined, { method: 'DELETE' })).status, 405);
  assert.equal((await send('{}', { headers: { authorization: 'test-owner', 'Content-Type': 'text/plain', 'X-DSH-Global-Prompts': '1' } })).status, 415);
  assert.equal((await send('{}', { body: Buffer.from([0xff, 0xfe, 0xfd]) })).status, 400);
  const oversized = await send('x'.repeat(2 * 1024 * 1024 + 1));
  assert.equal(oversized.status, 413);
  assert.equal(service.snapshot().revision, 0);
});

test('HTTP actions and tool actions share writes, revision checks and rejection behavior', async t => {
  const { send, service } = await apiFixture(t);
  const request = { action: 'save', title: 'API prompt', content: '# 原文', expectedRevision: 0 };
  const denied = await send(request, { headers: { authorization: 'test-owner', 'Content-Type': 'application/json' } });
  assert.equal(denied.status, 403);
  assert.equal(service.snapshot().revision, 0);
  const saved = await send(request);
  assert.equal(saved.status, 200);
  assert.equal(saved.value.state.prompts[0].content, '# 原文');
  const conflict = await send(request);
  assert.equal(conflict.status, 409);
  assert.equal(conflict.value.error.code, 'CONFLICT');
  assert.equal(conflict.value.state.revision, 1);
  const invalid = await send('{bad');
  assert.equal(invalid.status, 400);
  assert.equal(invalid.value.error.code, 'INVALID_JSON');
  assert.equal(service.snapshot().prompts.length, 1);
});
