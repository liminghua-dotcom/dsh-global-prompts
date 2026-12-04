# dsh-global-prompts

A global prompt library for DeepSeek Harness. It manages prompts that every workspace in the current profile uses, with per-prompt switches, per-workspace scoping, manual editing, and Markdown import.

[中文说明](README.zh.md)

## Features

- Two entries share one store: a **Global prompts** icon in the sidebar and **Settings → Global prompts**.
- Write, create, edit, and delete multiple prompts.
- A master switch plus an individual switch per prompt; disabling keeps the content.
- Per-workspace scoping: a prompt applies to every workspace by default, or only to the workspaces you select. A conversation receives only the prompts that apply to its workspace.
- The panel shows the assembled system prompt read-only, and each workspace can enable or disable the Harness built-in prompt. It is enabled everywhere by default and has no global switch.
- A prompt icon in the conversation header edits the current Session's own switches without leaving the conversation: which prompts this Session sends, whether it keeps the built-in prompt, and a one-click restore of the inherited workspace/profile settings.
- Disabling the built-in prompt for one workspace leaves only this plugin's prompts for that workspace and omits the other sections and the runtime context. Presets that enable DSH's complete system-prompt mode keep their complete prompt, because DSH restores it after the assembly waterfall.
- Import UTF-8 `.md` / `.markdown` files, multiple at once, or drop them anywhere on the page. Each file becomes one prompt, and imported prompts start disabled.
- Reorder prompts; enabled prompts are composed in list order.
- Saved through DSH's own configuration system, so it survives restarts and does not depend on browser storage.
- Changes apply from the next model step; requests already in flight are unaffected.

The “Preview workspace” selector above the list only filters the display, so you can check which prompts a workspace receives without changing anything.

The “Harness system prompt” card shows the assembled global part read-only; session-level runtime context and preset differences are not included, and this plugin's prompts appear at the end. Whether a workspace receives it is decided only by the per-workspace “Enable Harness prompts” switches below the card; there is no global switch. Changes affect later requests only.

## How it works

- The Host half registers one profile-level system-prompt section (the fallback for agents without a workspace binding) and one scoped section per agent, so workspace-scoped text follows the session's workspace within the durable workspace registry; a per-agent assembly-waterfall listener drops the other sections and the runtime context for a workspace that opted out of the built-in prompt.
- The profile-level fallback never contains workspace-scoped prompts.
- The authenticated settings API uses native DSH Connection admission and owner checks, not a plugin-owned token.
- Every change goes through `configEditor.edit`, so the plugin never rewrites the user's profile patch by hand.
- Concurrent edits use revision checks; failed imports and saves never partially change the library.

Limits: at most 32 prompts, 64 KiB UTF-8 per prompt, 256 KiB in total. Prompts consume model context, so keep them short. If a custom agent preset enables DSH's complete system-prompt mode, DSH ignores additional sections by design; this plugin does not override that.

The model tool `global_prompts` and both pages share one Host service. `list` returns revisions and workspace scope, `get` returns full text, and mutations require `expectedRevision`.

## Requirements

- DeepSeek Harness with the Web GUI (`dsh web`).
- Node.js 22 or newer for development.

## Install

```sh
# from this repository
dsh plugin add /absolute/path/to/dsh-global-prompts
```

Or install the directory through the DSH plugin manager. The package is a standalone local Cordis bundle: it does not modify the Harness implementation checkout and does not need a separate web server.

## Development

```sh
npm install --ignore-scripts
npm run check
npm test
```

## Layout

| File | Role |
|---|---|
| `index.js` | Host half: config schema, profile section, per-agent sections, tool, HTTP route |
| `core.js` | Pure state, validation, transitions, rendering, Host service, model tool |
| `http.js` | Authenticated settings API |
| `client.js` | Browser half: sidebar panel, main panel, settings page |
| `cordis.patch.yml` | Bundle patch that inserts the plugin row |
| `locale/` | Plugin display metadata (English and Chinese) |
| `tests/` | Unit and integration tests (`node --test`) |

## License

MIT. The icon artwork is supplied by the plugin owner.
