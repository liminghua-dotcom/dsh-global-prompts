import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFile(resolve(root, path), 'utf8');

test('the standalone bundle exports every runtime and localized display resource', async () => {
  const manifest = JSON.parse(await read('package.json'));
  assert.equal(manifest.name, '@local/dsh-global-prompts');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(manifest.dsh.client.platform, 'web');
  for (const file of ['index.js', 'core.js', 'http.js', 'client.js', 'icon.png', 'cordis.patch.yml']) {
    assert.ok((await stat(resolve(root, file))).size > 0, file);
    assert.ok(manifest.files.includes(file), file);
  }
  for (const language of ['zh', 'en']) {
    const meta = JSON.parse(await read(`locale/${language}.json`)).meta;
    assert.ok(meta.title.length > 0);
    assert.ok(meta.description.length > 10);
  }
  assert.equal(manifest.exports['./icon'], './icon.png');
  assert.equal(manifest.exports['./locale/*.json'], './locale/*.json');
  const icon = await readFile(resolve(root, 'icon.png'));
  assert.deepEqual([...icon.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.ok(icon.length < 256 * 1024);
});

test('the Client module uses only React and profile-owned authenticated requests', async () => {
  const source = await read('client.js');
  const imports = [...source.matchAll(/require\(["']([^"']+)["']\)/gu)].map(match => match[1]);
  assert.deepEqual(imports, ['react', 'react-dom']);
  assert.ok(source.includes('"@local/dsh-global-prompts"'));
  assert.ok(source.includes('"X-DSH-Global-Prompts": "1"'));
  assert.ok(source.includes('credentials: "same-origin"'));
  assert.ok(!/localStorage|dangerouslySetInnerHTML|createRoot\(/u.test(source));
  // The per-Session popup is a body portal, like the host's own modals.
  assert.ok(source.includes('ReactDOM.createPortal('));
  assert.ok(source.includes('document.body'));
  // Markdown import: one shared pipeline for the picker and drag-and-drop.
  assert.ok(source.includes('async function importEntries(files)'));
  assert.ok(source.includes('onDragEnter') && source.includes('onDragOver') && source.includes('onDrop'));
  assert.ok(source.includes('type: "file"') && source.includes('multiple: true'));
  // Per-Session control in the conversation header.
  assert.ok(source.includes('"conversation.session.header.utilities"'));
  assert.ok(source.includes('action: "set_session"'));
  assert.ok(source.includes('?sessionId='));
});
