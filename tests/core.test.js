import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_STATE, LIMITS, transition, renderGlobalPrompt, validateState, sessionSettings,
  GlobalPromptsService, createPromptTool, promptFromMarkdown,
} from '../core.js';

const make = (state, request, key = 'p1') => transition(state, { expectedRevision: state.revision, ...request }, () => key);
const saved = (state = INITIAL_STATE, extra = {}, key) => make(state, { action: 'save', title: 'Coding style', content: 'Use clear names. {{literal}}', ...extra }, key);

function memoryService(initial = INITIAL_STATE, rejectSave = false, options = {}) {
  let state = validateState(initial);
  let writes = 0;
  const service = new GlobalPromptsService({
    readState: () => state,
    writable: () => true,
    workspaces: options.workspaces ?? (() => []),
    knownWorkspaces: options.knownWorkspaces,
    async persist(change) {
      const next = change(state);
      if (rejectSave) throw new Error('Disk unavailable');
      state = next;
      writes++;
    },
  });
  return { service, writes: () => writes };
}

test('new libraries and newly written prompts contribute no instructions until enabled', () => {
  assert.equal(renderGlobalPrompt(INITIAL_STATE), '');
  const state = saved();
  assert.equal(state.revision, 1);
  assert.equal(state.prompts[0].enabled, false);
  assert.equal(renderGlobalPrompt(state), '');
  assert.deepEqual(INITIAL_STATE.prompts, []);
});

test('individual switches, master switch and ordering control the exact contributed text', () => {
  let state = saved(INITIAL_STATE, { enabled: true });
  state = saved(state, { title: 'Reply style', content: 'Answer concisely.', enabled: true }, 'p2');
  const first = renderGlobalPrompt(state);
  assert.ok(first.indexOf('Coding style') < first.indexOf('Reply style'));
  assert.ok(first.includes('{{literal}}'));
  state = make(state, { action: 'move', id: 'p2', direction: 'up' });
  assert.ok(renderGlobalPrompt(state).indexOf('Reply style') < renderGlobalPrompt(state).indexOf('Coding style'));
  state = make(state, { action: 'toggle', id: 'p1', enabled: false });
  assert.ok(!renderGlobalPrompt(state).includes('Coding style'));
  const disabled = make(state, { action: 'set_enabled', enabled: false });
  assert.equal(renderGlobalPrompt(disabled), '');
  assert.deepEqual(disabled.prompts, state.prompts);
  assert.equal(renderGlobalPrompt(make(disabled, { action: 'set_enabled', enabled: true })), renderGlobalPrompt(state));
});

test('Markdown import strips a BOM, preserves raw content, derives titles, and starts disabled', () => {
  const file = { name: 'C:\\somewhere\\rules.MD', content: '\uFEFF# 项目规则\r\n\r\n不要修改 {{literal}}。\n<script>alert(1)</script>' };
  const prompt = promptFromMarkdown(file, () => 'import1');
  assert.equal(prompt.title, '项目规则');
  assert.equal(prompt.source, 'rules.MD');
  assert.equal(prompt.content, file.content.slice(1));
  assert.equal(prompt.enabled, false);
  assert.equal(promptFromMarkdown({ name: 'plain.markdown', content: 'Plain text' }, () => 'import2').title, 'plain');
  assert.throws(() => promptFromMarkdown({ name: 'file.html', content: 'hello' }), { code: 'INVALID_FILE' });
  assert.throws(() => promptFromMarkdown({ name: 'file.md', content: ' \n ' }), { code: 'INVALID_TEXT' });
});

test('import validation is atomic and uses UTF-8 byte limits', async () => {
  const { service, writes } = memoryService();
  await assert.rejects(service.dispatch({ action: 'import', expectedRevision: 0, files: [{ name: 'ok.md', content: '# Valid' }, { name: 'bad.txt', content: 'bad' }] }), { code: 'INVALID_FILE' });
  assert.equal(writes(), 0);
  assert.equal(service.snapshot().revision, 0);
  assert.throws(() => saved(INITIAL_STATE, { content: '中'.repeat(Math.ceil(LIMITS.maxContentBytes / 3)) }), { code: 'TOO_LARGE' });
  assert.throws(() => make(INITIAL_STATE, { action: 'import', enabled: true, files: [{ name: 'x.md', content: 'hello' }] }), { code: 'IMPORT_DISABLED' });
});

test('library limits reject excess counts and total bytes without mutating inputs', () => {
  let state = INITIAL_STATE;
  for (let i = 0; i < LIMITS.maxPrompts; i++) state = saved(state, { content: 'x' }, 'p' + i);
  assert.throws(() => saved(state, {}, 'extra'), { code: 'TOO_MANY' });
  assert.equal(state.prompts.length, LIMITS.maxPrompts);
  let large = INITIAL_STATE;
  for (let i = 0; i < 4; i++) large = saved(large, { content: 'x'.repeat(65536) }, 'l' + i);
  assert.throws(() => saved(large, { content: 'x' }, 'extra'), { code: 'TOO_LARGE' });
});

test('update preserves ids and imported source, delete removes only the requested entry', () => {
  let state = make(INITIAL_STATE, { action: 'import', files: [{ name: 'source.md', content: '# Title\nBody' }] });
  state = make(state, { action: 'save', id: 'p1', title: 'Renamed', content: 'New body', enabled: true });
  assert.equal(state.prompts[0].id, 'p1');
  assert.equal(state.prompts[0].source, 'source.md');
  assert.equal(state.prompts[0].content, 'New body');
  assert.throws(() => make(state, { action: 'delete', id: 'missing' }), { code: 'NOT_FOUND' });
  state = make(state, { action: 'delete', id: 'p1' });
  assert.deepEqual(state.prompts, []);
});

test('stale or absent revisions fail; no-op switches retain the revision', () => {
  const state = saved();
  assert.throws(() => transition(state, { action: 'set_enabled', enabled: false }), { code: 'REVISION_REQUIRED' });
  assert.throws(() => transition(state, { action: 'set_enabled', enabled: false, expectedRevision: 0 }), { code: 'CONFLICT' });
  assert.equal(make(state, { action: 'set_enabled', enabled: true }).revision, state.revision);
  assert.equal(make(state, { action: 'move', id: 'p1', direction: 'up' }).revision, state.revision);
});

test('serialized simultaneous edits recheck the latest persisted revision', async () => {
  const { service, writes } = memoryService();
  const result = await Promise.allSettled([
    service.dispatch({ action: 'save', expectedRevision: 0, title: 'One', content: 'First' }),
    service.dispatch({ action: 'save', expectedRevision: 0, title: 'Two', content: 'Second' }),
  ]);
  assert.equal(result[0].status, 'fulfilled');
  assert.equal(result[1].status, 'rejected');
  assert.equal(result[1].reason.code, 'CONFLICT');
  assert.equal(writes(), 1);
  assert.equal(service.snapshot().prompts[0].title, 'One');
  // A failed request must not poison the queue.
  await service.dispatch({ action: 'set_enabled', enabled: false, expectedRevision: 1 });
  assert.equal(service.snapshot().enabled, false);
});

test('a failed persistence operation does not report a save or change state', async () => {
  const { service } = memoryService(INITIAL_STATE, true);
  await assert.rejects(service.dispatch({ action: 'save', expectedRevision: 0, title: 'Lost', content: 'No write' }), /Disk unavailable/);
  assert.deepEqual(service.snapshot(), { revision: 0, enabled: true, prompts: [], harnessDisabled: [], sessions: {} });
});

test('saved invalid data, duplicated ids, NUL content and invalid booleans fail loudly', () => {
  assert.throws(() => validateState({ revision: '0', enabled: true, prompts: [] }), { code: 'INVALID_STATE' });
  const state = saved();
  assert.throws(() => validateState({ ...state, prompts: [state.prompts[0], state.prompts[0]] }), { code: 'DUPLICATE_ID' });
  assert.throws(() => saved(INITIAL_STATE, { content: 'a\0b' }), { code: 'INVALID_TEXT' });
  assert.throws(() => make(state, { action: 'toggle', id: 'p1', enabled: 'false' }), { code: 'INVALID_BOOLEAN' });
});

test('agent tool alone can create, inspect, enable and remove through the shared service', async () => {
  const { service } = memoryService();
  const tool = createPromptTool(service);
  const created = await tool.execute({ action: 'save', expectedRevision: 0, title: 'Tool-created', content: 'Instruction' });
  assert.equal(created.ok, true);
  assert.equal(created.state.revision, 1);
  assert.equal(created.state.prompts[0].content, undefined);
  const key = created.state.prompts[0].id;
  const full = await tool.execute({ action: 'get', id: key });
  assert.equal(full.prompt.content, 'Instruction');
  const enabled = await tool.execute({ action: 'toggle', expectedRevision: 1, id: key, enabled: true });
  assert.equal(enabled.state.activeCount, 1);
  const conflict = await tool.execute({ action: 'delete', expectedRevision: 0, id: key });
  assert.equal(conflict.error.code, 'CONFLICT');
  assert.equal(conflict.state.revision, 2);
  const removed = await tool.execute({ action: 'delete', expectedRevision: 2, id: key });
  assert.deepEqual(removed.state.prompts, []);
});

test('a workspace-scoped prompt applies only where its workspace matches', () => {
  let state = saved(INITIAL_STATE, { title: 'All', content: 'Everywhere.', enabled: true }, 'all');
  state = saved(state, { title: 'Cat only', content: 'Only in cat.', enabled: true, workspaces: ['ws_cat'] }, 'cat');
  assert.equal(renderGlobalPrompt(state), 'User-authored global instructions for this DSH profile:\n\n## All\n\nEverywhere.');
  assert.match(renderGlobalPrompt(state, 'ws_cat'), /Cat only/);
  assert.doesNotMatch(renderGlobalPrompt(state, 'ws_other'), /Cat only/);
  assert.match(renderGlobalPrompt(state, 'ws_other'), /All/);
  const cleared = make(state, { action: 'save', id: 'cat', title: 'Cat only', content: 'Only in cat.', workspaces: [] });
  assert.match(renderGlobalPrompt(cleared, 'ws_other'), /Cat only/);
  assert.throws(() => saved(state, { workspaces: ['ok', 3] }), { code: 'INVALID_WORKSPACES' });
});

test('the service lists workspaces and rejects ids no workspace owns', async () => {
  const listed = memoryService(INITIAL_STATE, false, {
    workspaces: () => [{ id: 'ws_cat', title: 'cat', path: 'C:/cat' }],
    knownWorkspaces: () => ['ws_cat'],
  });
  const result = await listed.service.dispatch({ action: 'list' });
  assert.deepEqual(result.workspaces, [{ id: 'ws_cat', title: 'cat', path: 'C:/cat' }]);
  const savedPrompt = await listed.service.dispatch({ action: 'save', expectedRevision: 0, title: 'Cat', content: 'Body', workspaces: ['ws_cat'] });
  assert.deepEqual(savedPrompt.state.prompts[0].workspaces, ['ws_cat']);
  await assert.rejects(
    listed.service.dispatch({ action: 'save', expectedRevision: 1, title: 'Bad', content: 'Body', workspaces: ['ws_missing'] }),
    { code: 'WORKSPACE_UNKNOWN' },
  );
});

test('a Session override replaces that Session selection and can drop the built-in prompt', async () => {
  let state = saved(INITIAL_STATE, { title: 'All', content: 'Everywhere.', enabled: true }, 'all');
  state = saved(state, { title: 'Scoped', content: 'Cat only.', enabled: true, workspaces: ['ws_cat'] }, 'scoped');
  // Without an override the Session inherits the profile selection for its workspace.
  assert.match(renderGlobalPrompt(state, 'ws_cat', 'session-a'), /Everywhere/);
  assert.match(renderGlobalPrompt(state, 'ws_cat', 'session-a'), /Cat only/);
  const { service } = memoryService(state);
  // An explicit promptIds selection replaces (not extends) the workspace selection.
  const selected = await service.dispatch({ action: 'set_session', expectedRevision: state.revision, sessionId: 'session-a', override: { promptIds: ['scoped'] } });
  assert.deepEqual(selected.state.sessions['session-a'], { promptIds: ['scoped'] });
  assert.equal(renderGlobalPrompt(selected.state, 'ws_cat', 'session-a'), 'User-authored instructions for this session:\n\n## Scoped\n\nCat only.');
  assert.equal(renderGlobalPrompt(selected.state, 'ws_cat', 'session-b'), renderGlobalPrompt(state, 'ws_cat'));
  // Per-Session switches resolve against the profile default.
  const off = await service.dispatch({ action: 'set_session', expectedRevision: selected.state.revision, sessionId: 'session-a', override: { enabled: false } });
  assert.equal(renderGlobalPrompt(off.state, 'ws_cat', 'session-a'), '');
  const settings = sessionSettings(off.state, 'ws_cat', 'session-a');
  assert.equal(settings.enabled, false);
  assert.equal(settings.harness, true);
  assert.equal(sessionSettings(off.state, 'ws_cat', 'session-b').enabled, true);
  // A workspace opt-out flows into the Session default, and the Session can override it back.
  const workspaceOff = make(off.state, { action: 'set_harness', workspaceId: 'ws_cat', enabled: false });
  assert.equal(sessionSettings(workspaceOff, 'ws_cat', 'session-b').harness, false);
  const back = await service.dispatch({ action: 'set_session', expectedRevision: off.state.revision, sessionId: 'session-b', override: { harness: true } });
  assert.equal(sessionSettings(back.state, 'ws_cat', 'session-b').harness, true);
  // An empty override removes the entry so nothing inert is stored.
  const cleared = await service.dispatch({ action: 'set_session', expectedRevision: back.state.revision, sessionId: 'session-a', override: {} });
  assert.equal(cleared.state.sessions['session-a'], undefined);
  assert.equal(renderGlobalPrompt(cleared.state, 'ws_cat', 'session-a'), renderGlobalPrompt(state, 'ws_cat'));
});

test('an override listing a disabled prompt sends nothing for that id', () => {
  let state = saved(INITIAL_STATE, { title: 'All', content: 'Everywhere.', enabled: true }, 'all');
  state = make(state, { action: 'set_session', sessionId: 'session-a', override: { promptIds: ['all'] } });
  assert.match(renderGlobalPrompt(state, undefined, 'session-a'), /Everywhere/);
  state = make(state, { action: 'toggle', id: 'all', enabled: false });
  assert.equal(renderGlobalPrompt(state, undefined, 'session-a'), '');
});

test('invalid Session overrides and ids fail loudly', () => {
  const state = saved();
  assert.throws(() => make(state, { action: 'set_session', sessionId: '', override: { enabled: true } }), { code: 'INVALID_SESSION' });
  assert.throws(() => make(state, { action: 'set_session', sessionId: 's', override: { enabled: 'yes' } }), { code: 'INVALID_BOOLEAN' });
  assert.throws(() => make(state, { action: 'set_session', sessionId: 's', override: 'on' }), { code: 'INVALID_SESSION_OVERRIDE' });
  assert.throws(() => validateState({ ...state, sessions: { s: { enabled: true }, 'bad\u0000': {} } }), { code: 'INVALID_SESSION' });
});

test('the saved override table is bounded and validated on load', () => {
  const state = saved();
  const many = {};
  for (let index = 0; index < LIMITS.maxSessions + 1; index++) many['s' + index] = { enabled: true };
  assert.throws(() => validateState({ ...state, sessions: many }), { code: 'TOO_MANY' });
  assert.deepEqual(validateState({ ...state, sessions: undefined }).sessions, {});
  assert.throws(() => validateState({ ...state, sessions: { s: { promptIds: new Array(LIMITS.maxPrompts + 1).fill('x') } } }), { code: 'TOO_MANY' });
});

test('read-only settings still allow bounded reads and reject all writes', async () => {
  const service = new GlobalPromptsService({ readState: () => INITIAL_STATE, writable: () => false, persist: () => assert.fail('must not persist') });
  assert.equal((await service.dispatch({ action: 'list' })).ok, true);
  await assert.rejects(service.dispatch({ action: 'set_enabled', enabled: false, expectedRevision: 0 }), { code: 'READ_ONLY' });
});
