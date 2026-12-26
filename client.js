window.__ModuleLoader__.load({
  id: "@local/dsh-global-prompts",
  factory(require) {
    const React = require("react");
    const ReactDOM = require("react-dom");
    const h = React.createElement;
    const NS = "dsh-global-prompts";
    const MAX_FILE_BYTES = 64 * 1024;

    const zh = {
      title: "全局提示词",
      description: "管理当前 profile 的提示词，并设置适用工作区。",
      scope: "当前 profile 的所有工作区",
      otherProfiles: "其他 profile 独立管理",
      enabledCount: "已启用 {count} / {total}",
      harnessTitle: "Harness 系统提示词",
      harnessDescription: "这是当前 profile 组装出的系统提示词全局部分，不含会话级上下文与预设差异；本插件附加的全局提示词位于末尾。",
      harnessTiming: "修改仅在新建会话或下一次请求时生效；正在发送的请求不受影响。",
      harnessSnapshot: "显示最近一次加载的组装结果。",
      harnessText: "查看提示词原文",
      harnessUnavailable: "当前无法获取 Harness 系统提示词。",
      harnessEmpty: "当前组装结果为空。",
      harnessRefresh: "刷新",
      harnessWorkspaces: "工作区 Harness 提示词",
      harnessEnabled: "启用 Harness 提示词",
      harnessDisabled: "已关闭：该工作区只发送本插件提示词",
      masterSwitch: "启用全局提示词",
      masterHelp: "关闭后会保留提示词，但不会在模型请求中使用。",
      newPrompt: "新建提示词",
      importMarkdown: "导入 Markdown",
      noPrompts: "还没有全局提示词。",
      edit: "编辑",
      delete: "删除",
      confirmDelete: "确认删除",
      cancel: "取消",
      moveUp: "上移",
      moveDown: "下移",
      enabled: "已启用",
      disabled: "未启用",
      source: "来源",
      sourceManual: "手动编辑",
      characters: "字符",
      titleLabel: "标题",
      contentLabel: "正文",
      enabledForPrompt: "启用这条提示词",
      workspaceScope: "适用范围",
      allWorkspaces: "所有工作区",
      selectedWorkspaces: "指定工作区",
      previewWorkspace: "预览工作区",
      allPrompts: "所有提示词",
      previewHint: "仅筛选下方列表，不会修改提示词的适用范围。",
      noMatchingPrompts: "没有适用于此工作区的提示词。",
      noWorkspaces: "当前没有可选择的工作区。",
      chooseWorkspace: "请至少选择一个工作区，或改为所有工作区。",
      workspaceUnavailable: "此工作区已不可用，可取消勾选或改为所有工作区。",
      save: "保存",
      close: "取消编辑",
      create: "创建",
      saving: "正在保存…",
      loading: "正在加载…",
      importing: "正在导入…",
      dropHint: "松开即可导入 Markdown 文件",
      finishEditingFirst: "请先保存或取消当前编辑，再导入文件。",
      saved: "已保存。",
      imported: "已导入提示词。",
      updated: "已更新。",
      deleted: "已删除。",
      moved: "顺序已更新。",
      reloaded: "已重新加载最新配置。",
      loadFailed: "加载失败，请重试。",
      networkError: "网络错误，请重试。",
      retry: "重试",
      reloadLatest: "重新加载最新配置",
      reloadConfirm: "重新加载会丢弃当前草稿。",
      reloadNow: "重新加载",
      titleRequired: "请输入标题。",
      contentRequired: "请输入正文。",
      fileTypeError: "只能导入 UTF-8 编码的 .md 或 .markdown 文件。",
      fileSizeError: "每个 Markdown 文件不能超过 64 KiB。",
      conflictNotice: "配置已被其他窗口修改。当前草稿已保留，请重新加载最新配置后再基于新内容编辑。",
      serverError: "操作失败",
      writableOnly: "当前配置为只读，无法修改。",
      emptyContent: "正文为空",
      appliedNotice: "保存后从下一次模型步骤起使用；正在发送的请求不受影响。",
      importHint: "支持多个 UTF-8 .md / .markdown 文件，每个文件最多 64 KiB。",
      deleteHint: "删除后无法恢复。",
      status: "状态",
      sessionMenu: "本会话提示词",
      sessionLoadFailed: "无法读取本会话的提示词配置。",
      sessionEnabled: "本会话发送提示词",
      sessionHarness: "本会话使用 Harness 内置提示词",
      sessionPrompts: "本会话使用的提示词",
      sessionNotice: "只影响本会话；继承自工作区与全局设置，修改后从下一次请求起生效。",
      resetSession: "恢复继承设置",
      confirmReset: "确认恢复",
      noWorkspace: "未归属工作区"
    };

    const en = {
      title: "Global prompts",
      description: "Manage profile prompts and choose which workspaces use them.",
      scope: "All workspaces in the current profile",
      otherProfiles: "Other profiles are independent",
      enabledCount: "{count} enabled / {total}",
      harnessTitle: "Harness system prompt",
      harnessDescription: "This is the global part of the system prompt assembled for the current profile. It excludes session context and preset differences; this plugin's global prompts are appended at the end.",
      harnessTiming: "Changes take effect for new sessions or the next request; requests already being sent are unaffected.",
      harnessSnapshot: "Shows the most recently loaded assembly.",
      harnessText: "View prompt text",
      harnessUnavailable: "The Harness system prompt is currently unavailable.",
      harnessEmpty: "The current assembly is empty.",
      harnessRefresh: "Refresh",
      harnessWorkspaces: "Harness prompts by workspace",
      harnessEnabled: "Enable Harness prompts",
      harnessDisabled: "Disabled: this workspace sends only this plugin's prompts",
      masterSwitch: "Enable global prompts",
      masterHelp: "When off, prompts stay saved but are not used in model requests.",
      newPrompt: "New prompt",
      importMarkdown: "Import Markdown",
      noPrompts: "No global prompts yet.",
      edit: "Edit",
      delete: "Delete",
      confirmDelete: "Confirm delete",
      cancel: "Cancel",
      moveUp: "Move up",
      moveDown: "Move down",
      enabled: "Enabled",
      disabled: "Disabled",
      source: "Source",
      sourceManual: "Manual",
      characters: "characters",
      titleLabel: "Title",
      contentLabel: "Content",
      enabledForPrompt: "Enable this prompt",
      workspaceScope: "Applies to",
      allWorkspaces: "All workspaces",
      selectedWorkspaces: "Selected workspaces",
      previewWorkspace: "Preview workspace",
      allPrompts: "All prompts",
      previewHint: "Filters the list below without changing where prompts apply.",
      noMatchingPrompts: "No prompts apply to this workspace.",
      noWorkspaces: "No workspaces are available to select.",
      chooseWorkspace: "Select at least one workspace, or choose all workspaces.",
      workspaceUnavailable: "This workspace is unavailable. Clear it or choose all workspaces.",
      save: "Save",
      close: "Cancel editing",
      create: "Create",
      saving: "Saving…",
      loading: "Loading…",
      importing: "Importing…",
      dropHint: "Drop Markdown files to import",
      finishEditingFirst: "Save or cancel the current edit before importing.",
      saved: "Saved.",
      imported: "Prompts imported.",
      updated: "Updated.",
      deleted: "Deleted.",
      moved: "Order updated.",
      reloaded: "Latest configuration reloaded.",
      loadFailed: "Loading failed. Try again.",
      networkError: "Network error. Try again.",
      retry: "Retry",
      reloadLatest: "Reload latest",
      reloadConfirm: "Reloading will discard the current draft.",
      reloadNow: "Reload now",
      titleRequired: "Enter a title.",
      contentRequired: "Enter content.",
      fileTypeError: "Only UTF-8 .md or .markdown files can be imported.",
      fileSizeError: "Each Markdown file must be 64 KiB or smaller.",
      conflictNotice: "This configuration changed in another window. Your draft was kept; reload the latest configuration and edit from the new content.",
      serverError: "Operation failed",
      writableOnly: "This configuration is read-only and cannot be changed.",
      emptyContent: "Empty content",
      appliedNotice: "Changes apply from the next model step; requests already being sent are unaffected.",
      importHint: "Multiple UTF-8 .md / .markdown files are supported, up to 64 KiB each.",
      deleteHint: "This cannot be undone.",
      status: "Status",
      sessionMenu: "Session prompts",
      sessionLoadFailed: "This session's prompt configuration could not be read.",
      sessionEnabled: "Send prompts in this session",
      sessionHarness: "Use the Harness built-in prompt in this session",
      sessionPrompts: "Prompts used in this session",
      sessionNotice: "Applies to this session only; it inherits the workspace and profile defaults, and changes apply from the next request.",
      resetSession: "Restore inherited settings",
      confirmReset: "Confirm restore",
      noWorkspace: "No workspace"
    };

    const styles = `
      .dsh-global-prompts {
        box-sizing: border-box;
        position: relative;
        width: 100%;
        max-width: 920px;
        margin: 0 auto;
        padding: 24px 28px 40px;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-base);
        font: inherit;
      }
      .dsh-global-prompts__drop {
        position: absolute;
        inset: 0;
        z-index: 2;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        border: 2px dashed var(--dsw-alias-brand-primary);
        border-radius: 10px;
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
        font-size: 14px;
        font-weight: 550;
        pointer-events: none;
        text-align: center;
        padding: 24px;
      }
      .dsh-global-prompts *, .dsh-global-prompts *::before, .dsh-global-prompts *::after {
        box-sizing: border-box;
      }
      .dsh-global-prompts__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 18px;
        margin-bottom: 22px;
      }
      .dsh-global-prompts__title {
        margin: 0;
        font-size: 21px;
        line-height: 1.3;
        font-weight: 650;
      }
      .dsh-global-prompts__description,
      .dsh-global-prompts__muted {
        margin: 7px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 1.55;
      }
      .dsh-global-prompts__scope {
        margin: 8px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
      }
      .dsh-global-prompts__scope strong {
        color: var(--dsw-alias-label-primary);
        font-weight: 550;
      }
      .dsh-global-prompts__actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
      }
      .dsh-global-prompts__button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        min-height: 34px;
        padding: 7px 12px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 6px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 13px;
        line-height: 1.2;
        cursor: pointer;
      }
      .dsh-global-prompts__button:hover:not(:disabled) {
        border-color: var(--dsw-alias-border-l2);
        background: var(--dsw-alias-bg-layer-2);
      }
      .dsh-global-prompts__button:focus-visible,
      .dsh-global-prompts__switch:focus-visible,
      .dsh-global-prompts__input:focus-visible,
      .dsh-global-prompts__textarea:focus-visible,
      .dsh-global-prompts__check input:focus-visible,
      .dsh-global-prompts__harness-summary:focus-visible,
      .dsh-global-prompts__harness-text:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .dsh-global-prompts__button--primary {
        border-color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-label-primary);
        color: var(--dsw-alias-bg-base);
      }
      .dsh-global-prompts__button--primary:hover:not(:disabled) {
        border-color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-label-primary);
        color: var(--dsw-alias-bg-base);
      }
      .dsh-global-prompts__button--quiet {
        min-height: 30px;
        padding: 5px 9px;
        font-size: 12px;
      }
      .dsh-global-prompts__button--danger {
        color: var(--dsw-alias-state-error-primary);
      }
      .dsh-global-prompts__button:disabled,
      .dsh-global-prompts__switch:disabled {
        cursor: not-allowed;
        opacity: .55;
      }
      .dsh-global-prompts__hidden-input {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .dsh-global-prompts__notice {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin: 0 0 16px;
        padding: 11px 13px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 6px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 1.45;
      }
      .dsh-global-prompts__notice--error {
        border-color: var(--dsw-alias-state-error-primary);
        color: var(--dsw-alias-state-error-primary);
      }
      .dsh-global-prompts__notice--success {
        border-color: var(--dsw-alias-state-success-primary);
        color: var(--dsw-alias-state-success-primary);
      }
      .dsh-global-prompts__notice--warning {
        border-color: var(--dsw-alias-state-warn-primary);
        color: var(--dsw-alias-state-warn-primary);
      }
      .dsh-global-prompts__notice-actions {
        display: flex;
        flex: 0 0 auto;
        flex-wrap: wrap;
        gap: 7px;
      }
      .dsh-global-prompts__summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 16px 0;
        border-top: 1px solid var(--dsw-alias-border-l1);
        border-bottom: 1px solid var(--dsw-alias-border-l1);
      }
      .dsh-global-prompts__summary-title {
        font-size: 14px;
        font-weight: 600;
      }
      .dsh-global-prompts__summary-help {
        margin-top: 4px;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 1.45;
      }
      .dsh-global-prompts__summary-meta {
        margin-top: 7px;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
      }
      .dsh-global-prompts__switch {
        position: relative;
        flex: 0 0 auto;
        width: 42px;
        height: 24px;
        padding: 2px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 13px;
        background: var(--dsw-alias-bg-layer-2);
        cursor: pointer;
      }
      .dsh-global-prompts__switch::after {
        display: block;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--dsw-alias-label-secondary);
        content: "";
        transition: transform .15s ease, background .15s ease;
      }
      .dsh-global-prompts__switch[aria-checked="true"] {
        border-color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-label-primary);
      }
      .dsh-global-prompts__switch[aria-checked="true"]::after {
        background: var(--dsw-alias-bg-base);
        transform: translateX(16px);
      }
      .dsh-global-prompts__list {
        margin-top: 18px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 6px;
        overflow: hidden;
      }
      .dsh-global-prompts__empty {
        padding: 24px 16px;
        color: var(--dsw-alias-label-secondary);
        text-align: center;
        font-size: 13px;
      }
      .dsh-global-prompts__row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 18px;
        padding: 15px 16px;
        background: var(--dsw-alias-bg-layer-1);
      }
      .dsh-global-prompts__row + .dsh-global-prompts__row {
        border-top: 1px solid var(--dsw-alias-border-l1);
      }
      .dsh-global-prompts__row-title {
        margin: 0;
        overflow-wrap: anywhere;
        font-size: 14px;
        font-weight: 600;
        line-height: 1.4;
      }
      .dsh-global-prompts__row-content {
        display: -webkit-box;
        margin: 5px 0 0;
        overflow: hidden;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 1.45;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }
      .dsh-global-prompts__row-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 14px;
        margin-top: 9px;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
      }
      .dsh-global-prompts__row-meta strong {
        color: var(--dsw-alias-label-primary);
        font-weight: 500;
      }
      .dsh-global-prompts__status--enabled {
        color: var(--dsw-alias-state-success-primary);
      }
      .dsh-global-prompts__status--disabled {
        color: var(--dsw-alias-label-secondary);
      }
      .dsh-global-prompts__row-actions {
        display: flex;
        align-items: flex-start;
        justify-content: flex-end;
        gap: 6px;
      }
      .dsh-global-prompts__delete-confirm {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: 7px;
        color: var(--dsw-alias-state-warn-primary);
        font-size: 12px;
      }
      .dsh-global-prompts__editor {
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid var(--dsw-alias-border-l1);
      }
      .dsh-global-prompts__editor-title {
        margin: 0 0 15px;
        font-size: 16px;
        font-weight: 600;
      }
      .dsh-global-prompts__field {
        display: grid;
        gap: 7px;
        margin-bottom: 15px;
      }
      .dsh-global-prompts__label {
        font-size: 13px;
        font-weight: 550;
      }
      .dsh-global-prompts__input,
      .dsh-global-prompts__textarea {
        width: 100%;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 5px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 13px;
      }
      .dsh-global-prompts__input {
        min-height: 36px;
        padding: 8px 10px;
      }
      .dsh-global-prompts__textarea {
        min-height: 250px;
        padding: 10px;
        resize: vertical;
        line-height: 1.55;
      }
      .dsh-global-prompts__check {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        cursor: pointer;
      }
      .dsh-global-prompts__check input {
        width: 16px;
        height: 16px;
        margin: 0;
        accent-color: var(--dsw-alias-brand-primary);
      }
      .dsh-global-prompts__editor-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .dsh-global-prompts__footer-note {
        margin: 18px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 1.5;
      }
      .dsh-global-prompts__harness {
        min-width: 0;
        margin: 18px 0;
        padding: 16px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 6px;
        background: var(--dsw-alias-bg-layer-1);
      }
      .dsh-global-prompts__harness-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .dsh-global-prompts__harness-title {
        margin: 0;
        font-size: 15px;
        font-weight: 600;
        line-height: 1.4;
      }
      .dsh-global-prompts__harness-meta {
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
      }
      .dsh-global-prompts__harness-details {
        margin-top: 12px;
      }
      .dsh-global-prompts__harness-summary {
        width: fit-content;
        max-width: 100%;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        cursor: pointer;
      }
      .dsh-global-prompts__harness-text {
        max-height: 240px;
        margin: 10px 0 0;
        padding: 12px;
        overflow: auto;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 5px;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        font-size: 12px;
        line-height: 1.55;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .dsh-global-prompts__harness-error {
        margin-top: 12px;
        color: var(--dsw-alias-state-error-primary);
        font-size: 13px;
        line-height: 1.5;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .dsh-global-prompts__harness-workspaces {
        margin-top: 18px;
        padding-top: 15px;
        border-top: 1px solid var(--dsw-alias-border-l1);
      }
      .dsh-global-prompts__harness-workspace-title {
        margin: 0 0 4px;
        font-size: 13px;
        font-weight: 600;
      }
      .dsh-global-prompts__harness-workspace {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 12px 0;
      }
      .dsh-global-prompts__harness-workspace + .dsh-global-prompts__harness-workspace {
        border-top: 1px solid var(--dsw-alias-border-l1);
      }
      .dsh-global-prompts__session {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .dsh-global-prompts__session-trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
      }
      .dsh-global-prompts__session-trigger:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .dsh-global-prompts__session-trigger:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .dsh-global-prompts__session-overlay {
        position: fixed;
        inset: 0;
        z-index: 2000;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: 10vh 16px 16px;
        background: rgba(0, 0, 0, .28);
        box-sizing: border-box;
      }
      .dsh-global-prompts__session-panel {
        position: relative;
        width: 360px;
        max-width: calc(100vw - 32px);
        max-height: 70vh;
        overflow: auto;
        box-sizing: border-box;
        padding: 16px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 12px;
        background: var(--dsw-alias-bg-overlay);
        box-shadow: 0 18px 48px rgba(0, 0, 0, .26), 0 2px 8px rgba(0, 0, 0, .08);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.5;
        text-align: left;
      }
      .dsh-global-prompts__session-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }
      .dsh-global-prompts__session-title {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .dsh-global-prompts__session-close {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
      }
      .dsh-global-prompts__session-close:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .dsh-global-prompts__session-head .dsh-global-prompts__muted {
        margin: 0;
        font-size: 12px;
      }
      .dsh-global-prompts__session-panel .dsh-global-prompts__check {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin-bottom: 8px;
        font-size: 13px;
        line-height: 1.45;
      }
      .dsh-global-prompts__session-panel .dsh-global-prompts__check input {
        margin-top: 2px;
        flex: none;
      }
      .dsh-global-prompts__session-prompts {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin: 4px 0 10px;
        padding-top: 8px;
        border-top: 1px solid var(--dsw-alias-border-l1);
      }
      .dsh-global-prompts__session-prompts .dsh-global-prompts__check {
        margin-bottom: 0;
      }
      .dsh-global-prompts__session-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 7px;
      }
      .dsh-global-prompts__session-note {
        margin: 8px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 11.5px;
        line-height: 1.45;
      }
      .dsh-global-prompts__session-error {
        margin: 0 0 8px;
        color: var(--dsw-alias-state-error-primary);
        font-size: 12px;
      }
      .dsh-global-prompts__harness-workspace-copy {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .dsh-global-prompts__harness-workspace-name {
        margin: 0;
        font-size: 13px;
        font-weight: 550;
      }
      .dsh-global-prompts__harness-disabled {
        margin: 6px 0 0;
        color: var(--dsw-alias-state-warn-primary);
        font-size: 12px;
        line-height: 1.45;
      }
      .dsh-global-prompts__preview {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 12px;
        margin-top: 18px;
      }
      .dsh-global-prompts__preview-select {
        width: auto;
        min-width: 200px;
        max-width: 100%;
      }
      .dsh-global-prompts__preview-hint {
        flex-basis: 100%;
        margin: 0;
      }
      .dsh-global-prompts__scope-editor {
        min-width: 0;
        margin: 0 0 18px;
        padding: 0;
        border: 0;
      }
      .dsh-global-prompts__scope-editor legend {
        margin-bottom: 9px;
        padding: 0;
      }
      .dsh-global-prompts__scope-modes {
        display: flex;
        flex-wrap: wrap;
        gap: 10px 20px;
      }
      .dsh-global-prompts__workspace-list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
        margin-top: 12px;
        padding: 12px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 5px;
        background: var(--dsw-alias-bg-layer-1);
      }
      .dsh-global-prompts__workspace {
        align-items: flex-start;
        min-width: 0;
        line-height: 1.4;
      }
      .dsh-global-prompts__workspace input {
        flex: 0 0 auto;
        margin-top: 1px;
      }
      .dsh-global-prompts__workspace-copy {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .dsh-global-prompts__workspace-path {
        display: block;
        margin-top: 3px;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
      }
      @media (max-width: 640px) {
        .dsh-global-prompts__workspace-list {
          grid-template-columns: minmax(0, 1fr);
        }
        .dsh-global-prompts__preview-select {
          width: 100%;
          min-width: 0;
        }
        .dsh-global-prompts {
          padding: 20px 16px 32px;
        }
        .dsh-global-prompts__header,
        .dsh-global-prompts__summary {
          align-items: stretch;
          flex-direction: column;
        }
        .dsh-global-prompts__actions {
          justify-content: flex-start;
        }
        .dsh-global-prompts__row {
          grid-template-columns: minmax(0, 1fr);
          gap: 12px;
        }
        .dsh-global-prompts__row-actions {
          justify-content: flex-start;
          flex-wrap: wrap;
        }
      }
    `;

    function endpoint() {
      if (typeof window === "undefined") return "/_dsh/global-prompts";
      const path = window.location && window.location.pathname;
      return path === "/" || path === "" ? "./_dsh/global-prompts" : "/_dsh/global-prompts";
    }

    async function responseJson(response) {
      let body;
      try {
        body = await response.json();
      } catch (error) {
        throw new Error(`HTTP ${response.status}`);
      }
      if (!response.ok && (!body || body.ok !== false)) {
        return { ok: false, error: { code: `HTTP_${response.status}`, message: `HTTP ${response.status}` } };
      }
      return body;
    }

    async function getPrompts() {
      const response = await fetch(endpoint(), {
        method: "GET",
        credentials: "same-origin",
        headers: { Accept: "application/json" }
      });
      return responseJson(response);
    }

    async function getSessionView(sessionId) {
      const response = await fetch(endpoint() + "?sessionId=" + encodeURIComponent(sessionId), {
        method: "GET",
        credentials: "same-origin",
        headers: { Accept: "application/json" }
      });
      return responseJson(response);
    }

    async function postAction(body) {
      const response = await fetch(endpoint(), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-DSH-Global-Prompts": "1"
        },
        body: JSON.stringify(body)
      });
      return responseJson(response);
    }

    function normalizeState(state, meta) {
      const source = state && typeof state === "object" ? state : {};
      const envelope = meta && typeof meta === "object" ? meta : {};
      const harness = envelope.harness && typeof envelope.harness === "object" ? envelope.harness : {};
      return {
        revision: Number.isInteger(source.revision) ? source.revision : 0,
        enabled: source.enabled !== false,
        harnessDisabled: Array.isArray(source.harnessDisabled) ? source.harnessDisabled.filter((id) => typeof id === "string") : [],
        harness: {
          text: typeof harness.text === "string" ? harness.text : "",
          characters: Number.isInteger(harness.characters) ? harness.characters : typeof harness.text === "string" ? harness.text.length : 0,
          sections: Number.isInteger(harness.sections) ? harness.sections : 0,
          source: harness.source === "global-assembly" ? "global-assembly" : "unavailable",
          error: typeof harness.error === "string" ? harness.error : ""
        },
        prompts: Array.isArray(source.prompts) ? source.prompts.map((prompt) => ({
          id: String(prompt && prompt.id != null ? prompt.id : ""),
          title: String(prompt && prompt.title != null ? prompt.title : ""),
          content: String(prompt && prompt.content != null ? prompt.content : ""),
          enabled: prompt && prompt.enabled === true,
          source: prompt && prompt.source ? String(prompt.source) : "",
          workspaces: Array.isArray(prompt && prompt.workspaces) ? prompt.workspaces.filter((id) => typeof id === "string") : []
        })) : [],
        workspaces: Array.isArray(envelope.workspaces) ? envelope.workspaces.map((workspace) => ({
          id: String(workspace.id),
          title: String(workspace.title || workspace.id),
          path: String(workspace.path || "")
        })) : [],
        writable: typeof envelope.writable === "boolean" ? envelope.writable : source.writable !== false,
        scope: envelope.scope || source.scope || "profile",
        limits: envelope.limits && typeof envelope.limits === "object" ? envelope.limits : source.limits && typeof source.limits === "object" ? source.limits : {
          maxPrompts: 32,
          maxContentBytes: 65536,
          maxTotalBytes: 262144
        }
      };
    }

    function errorMessage(result, fallback) {
      if (result && result.error && result.error.message) return String(result.error.message);
      return fallback;
    }

    function Glyph({ name, size = 16 }) {
      const common = {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
        focusable: "false"
      };
      if (name === "document") {
        return h("svg", common,
          h("path", { d: "M6 3.5h8l4 4V20.5H6z" }),
          h("path", { d: "M14 3.5v4h4M9 12h6M9 15.5h6" })
        );
      }
      if (name === "plus") return h("svg", common, h("path", { d: "M12 5v14M5 12h14" }));
      if (name === "upload") return h("svg", common, h("path", { d: "M12 16V4M8 8l4-4 4 4M5 14v5h14v-5" }));
      if (name === "edit") return h("svg", common, h("path", { d: "M4 17.5V20h2.5L18 8.5 15.5 6zM14 7.5l2.5 2.5M4 4h7" }));
      if (name === "trash") return h("svg", common, h("path", { d: "M5 7h14M10 4h4l1 3H9zM7 7l1 13h8l1-13M10 11v5M14 11v5" }));
      if (name === "up") return h("svg", common, h("path", { d: "M12 19V5M7 10l5-5 5 5" }));
      if (name === "down") return h("svg", common, h("path", { d: "M12 5v14M7 14l5 5 5-5" }));
      if (name === "save") return h("svg", common, h("path", { d: "M5 4h12l2 2v14H5zM8 4v5h8V4M8 20v-7h8v7" }));
      if (name === "refresh") return h("svg", common, h("path", { d: "M19 8a7 7 0 0 0-12-2L5 8M5 4v4h4M5 16a7 7 0 0 0 12 2l2-2M19 20v-4h-4" }));
      return h("svg", common, h("circle", { cx: 12, cy: 12, r: 8 }));
    }

    function SectionIcon({ size = 20, active }) {
      return h("svg", {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: active ? 2.2 : 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
        focusable: "false"
      },
      h("path", { d: "M6 3.5h8l4 4V20.5H6z" }),
      h("path", { d: "M14 3.5v4h4M9 12h6M9 15.5h6" }));
    }

    function PromptSwitch({ checked, disabled, label, onChange }) {
      return h("button", {
        type: "button",
        className: "dsh-global-prompts__switch",
        role: "switch",
        "aria-checked": checked ? "true" : "false",
        "aria-label": label,
        disabled,
        onClick: onChange
      });
    }

    function GlobalPromptsSection({ context }) {
      const ctx = context;
      React.useSyncExternalStore(
        (listener) => ctx.locale.subscribe(listener),
        () => ctx.locale.getSnapshot(),
        () => ctx.locale.getSnapshot()
      );
      const t = ctx.locale.bind(NS);
      const [state, setState] = React.useState(null);
      const [draft, setDraft] = React.useState(null);
      const [busy, setBusy] = React.useState("load");
      const [feedback, setFeedback] = React.useState({ kind: "info", text: t("loading") });
      const [confirmDeleteId, setConfirmDeleteId] = React.useState(null);
      const [reloadConfirm, setReloadConfirm] = React.useState(false);
      const [previewWorkspace, setPreviewWorkspace] = React.useState("");
      const [dragging, setDragging] = React.useState(false);
      const editorId = React.useId();
      const fileInputRef = React.useRef(null);
      const dragDepth = React.useRef(0);
      const mounted = React.useRef(true);
      const requestInFlight = React.useRef(false);

      React.useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
      }, []);

      async function loadLatest(clearDraft) {
        if (requestInFlight.current) return;
        requestInFlight.current = true;
        setBusy("load");
        setFeedback({ kind: "info", text: t("loading") });
        try {
          const result = await getPrompts();
          if (!result || result.ok !== true || !result.state) {
            throw new Error(errorMessage(result, t("loadFailed")));
          }
          if (!mounted.current) return;
          setState(normalizeState(result.state, { ...state, ...result }));
          setConfirmDeleteId(null);
          setReloadConfirm(false);
          if (clearDraft) setDraft(null);
          setFeedback({ kind: "success", text: t("reloaded") });
        } catch (error) {
          if (!mounted.current) return;
          setFeedback({ kind: "error", text: error && error.message ? `${t("loadFailed")} ${error.message}` : t("networkError") });
        } finally {
          requestInFlight.current = false;
          if (mounted.current) setBusy(null);
        }
      }

      React.useEffect(() => {
        loadLatest(false);
      }, []);

      async function mutate(action, payload, successKey, baseRevision) {
        if (requestInFlight.current || busy || !state || !state.writable) return;
        requestInFlight.current = true;
        const expectedRevision = Number.isInteger(baseRevision) ? baseRevision : state.revision;
        setBusy(action);
        setFeedback({ kind: "info", text: t("saving") });
        try {
          const result = await postAction({ action, ...payload, expectedRevision });
          if (!mounted.current) return;
          if (result && result.ok === true) {
            if (result.state) setState(normalizeState(result.state, { ...state, ...result }));
            setFeedback({ kind: "success", text: t(successKey) });
            return true;
          }
          if (result && result.state) setState(normalizeState(result.state, { ...state, ...result }));
          if (result && result.error && result.error.code === "CONFLICT") {
            setDraft((current) => current ? { ...current, conflicted: true } : current);
            setFeedback({ kind: "error", text: t("conflictNotice") });
          } else {
            setFeedback({ kind: "error", text: errorMessage(result, t("serverError")) });
          }
          return false;
        } catch (error) {
          if (mounted.current) setFeedback({ kind: "error", text: error && error.message ? `${t("networkError")} ${error.message}` : t("networkError") });
          return false;
        } finally {
          requestInFlight.current = false;
          if (mounted.current) setBusy(null);
        }
      }

      function beginNew() {
        if (busy || draft) return;
        setConfirmDeleteId(null);
        setDraft({ id: "", title: "", content: "", enabled: false, source: "", workspaces: [], allWorkspaces: true, baseRevision: state.revision, conflicted: false });
      }

      function beginEdit(prompt) {
        if (busy || draft) return;
        setConfirmDeleteId(null);
        setDraft({
          id: prompt.id,
          title: prompt.title,
          content: prompt.content,
          enabled: prompt.enabled,
          source: prompt.source,
          workspaces: [...prompt.workspaces],
          allWorkspaces: prompt.workspaces.length === 0,
          baseRevision: state.revision,
          conflicted: false
        });
      }

      function closeEditor() {
        if (busy) return;
        setDraft(null);
      }

      async function saveDraft(event) {
        event.preventDefault();
        if (!draft || !state || busy || draft.conflicted) return;
        if (!draft.title.trim()) {
          setFeedback({ kind: "error", text: t("titleRequired") });
          return;
        }
        if (!draft.content.trim()) {
          setFeedback({ kind: "error", text: t("contentRequired") });
          return;
        }
        if (!draft.allWorkspaces && draft.workspaces.length === 0) {
          setFeedback({ kind: "error", text: t("chooseWorkspace") });
          return;
        }
        const payload = {
          title: draft.title,
          content: draft.content,
          enabled: draft.enabled,
          workspaces: draft.allWorkspaces ? [] : [...draft.workspaces]
        };
        if (draft.id) payload.id = draft.id;
        if (draft.source) payload.source = draft.source;
        const ok = await mutate("save", payload, "saved", draft.baseRevision);
        if (ok && mounted.current) setDraft(null);
      }

      async function onToggle(prompt) {
        await mutate("toggle", { id: prompt.id, enabled: !prompt.enabled }, "updated");
      }

      async function onMasterToggle() {
        await mutate("set_enabled", { enabled: !state.enabled }, "updated");
      }

      async function onHarnessToggle(workspace) {
        if (!state || draft) return;
        await mutate("set_harness", {
          workspaceId: workspace.id,
          enabled: state.harnessDisabled.includes(workspace.id)
        }, "updated");
      }

      async function onMove(prompt, direction) {
        await mutate("move", { id: prompt.id, direction }, "moved");
      }

      async function onDelete(prompt) {
        if (confirmDeleteId !== prompt.id) {
          setConfirmDeleteId(prompt.id);
          return;
        }
        const ok = await mutate("delete", { id: prompt.id }, "deleted");
        if (ok && mounted.current) setConfirmDeleteId(null);
      }

      async function importEntries(files) {
        if (!files.length) return;
        if (requestInFlight.current || busy || draft || !state || !state.writable) {
          setFeedback({ kind: "error", text: draft ? t("finishEditingFirst") : t("writableOnly") });
          return;
        }
        requestInFlight.current = true;
        const expectedRevision = state.revision;
        let networkPhase = false;
        setBusy("import");
        setFeedback({ kind: "info", text: t("importing") });
        try {
          const decoder = new TextDecoder("utf-8", { fatal: true });
          const entries = [];
          for (const file of files) {
            if (!/\.(?:md|markdown)$/i.test(file.name)) throw new Error(t("fileTypeError"));
            if (file.size > MAX_FILE_BYTES) throw new Error(t("fileSizeError"));
            let content;
            try {
              content = decoder.decode(await file.arrayBuffer());
            } catch (error) {
              throw new Error(t("fileTypeError"));
            }
            entries.push({ name: file.name, content });
          }
          networkPhase = true;
          const result = await postAction({
            action: "import",
            files: entries,
            enabled: false,
            expectedRevision
          });
          if (!mounted.current) return;
          if (result && result.ok === true) {
            if (result.state) setState(normalizeState(result.state, { ...state, ...result }));
            setFeedback({ kind: "success", text: t("imported") });
          } else if (result && result.state) {
            setState(normalizeState(result.state, { ...state, ...result }));
            if (result.error && result.error.code === "CONFLICT") setFeedback({ kind: "error", text: t("conflictNotice") });
            else setFeedback({ kind: "error", text: errorMessage(result, t("serverError")) });
          } else {
            setFeedback({ kind: "error", text: errorMessage(result, t("serverError")) });
          }
        } catch (error) {
          if (mounted.current) setFeedback({ kind: "error", text: networkPhase ? `${t("networkError")} ${error && error.message ? error.message : ""}` : error && error.message ? error.message : t("serverError") });
        } finally {
          requestInFlight.current = false;
          if (mounted.current) setBusy(null);
        }
      }

      async function importFiles(event) {
        const files = Array.from(event.target.files || []);
        event.target.value = "";
        await importEntries(files);
      }

      function dragHasFiles(event) {
        const types = event.dataTransfer && event.dataTransfer.types;
        if (!types) return false;
        for (let index = 0; index < types.length; index++) {
          if (types[index] === "Files") return true;
        }
        return false;
      }

      function onDragEnter(event) {
        if (!dragHasFiles(event) || busy || draft || !state || !state.writable) return;
        event.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      }

      function onDragOver(event) {
        if (!dragHasFiles(event) || busy || draft || !state || !state.writable) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      }

      function onDragLeave(event) {
        if (!dragging) return;
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }

      function onDrop(event) {
        if (!dragHasFiles(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        const files = Array.from((event.dataTransfer && event.dataTransfer.files) || []);
        importEntries(files);
      }

      function requestReload() {
        if (draft) {
          setReloadConfirm(true);
          return;
        }
        loadLatest(false);
      }

      const prompts = state ? state.prompts : [];
      const workspaces = state ? state.workspaces : [];
      const workspaceTitle = (id) => {
        const workspace = workspaces.find((item) => item.id === id);
        return workspace ? workspace.title : id;
      };
      const visiblePrompts = prompts.map((prompt, index) => ({ prompt, index })).filter(({ prompt }) =>
        !previewWorkspace || prompt.workspaces.length === 0 || prompt.workspaces.includes(previewWorkspace)
      );
      const workspaceChoices = draft ? [
        ...workspaces,
        ...draft.workspaces.filter((id) => !workspaces.some((workspace) => workspace.id === id)).map((id) => ({ id, title: id, path: "", unavailable: true }))
      ] : workspaces;
      const enabledCount = prompts.filter((prompt) => prompt.enabled).length;
      const editing = Boolean(draft);
      const controlsDisabled = Boolean(busy) || editing || !state || !state.writable;
      const noticeClass = `dsh-global-prompts__notice dsh-global-prompts__notice--${feedback.kind || "info"}`;

      return h("main", {
        className: "dsh-global-prompts",
        "data-dsh-plugin": "global-prompts",
        "aria-busy": busy === "load" ? "true" : "false",
        "data-dsh-drop-active": dragging ? "true" : undefined,
        onDragEnter,
        onDragOver,
        onDragLeave,
        onDrop
      },
        h("style", { key: "styles" }, styles),
        dragging ? h("div", { key: "drop", className: "dsh-global-prompts__drop", role: "status" },
          h(Glyph, { name: "upload", size: 22 }),
          h("span", null, t("dropHint"))
        ) : null,
        h("header", { className: "dsh-global-prompts__header", "data-dsh-part": "header" },
          h("div", null,
            h("h1", { className: "dsh-global-prompts__title" }, t("title")),
            h("p", { className: "dsh-global-prompts__description" }, t("description")),
            h("p", { className: "dsh-global-prompts__scope" },
              h("strong", null, t("scope")), " · ", t("otherProfiles")
            )
          ),
          h("div", { className: "dsh-global-prompts__actions", "data-dsh-part": "actions" },
            h("button", {
              type: "button",
              className: "dsh-global-prompts__button dsh-global-prompts__button--primary",
              disabled: controlsDisabled,
              onClick: beginNew
            }, h(Glyph, { name: "plus" }), t("newPrompt")),
            h("button", {
              type: "button",
              className: "dsh-global-prompts__button",
              disabled: controlsDisabled,
              onClick: () => fileInputRef.current && fileInputRef.current.click()
            }, h(Glyph, { name: "upload" }), t("importMarkdown")),
            h("input", {
              ref: fileInputRef,
              className: "dsh-global-prompts__hidden-input",
              type: "file",
              accept: ".md,.markdown,text/markdown",
              multiple: true,
              onChange: importFiles,
              tabIndex: -1
            })
          )
        ),
        feedback && feedback.text ? h("div", {
          className: noticeClass,
          role: feedback.kind === "error" ? "alert" : "status",
          "aria-live": "polite",
          "data-dsh-part": "feedback"
        },
          h("span", null, feedback.text),
          h("div", { className: "dsh-global-prompts__notice-actions" },
            feedback.kind === "error" && h("button", {
              type: "button",
              className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
              disabled: Boolean(busy),
              onClick: requestReload
            }, h(Glyph, { name: "refresh", size: 14 }), t("reloadLatest")),
            feedback.kind === "error" && !state && h("button", {
              type: "button",
              className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
              disabled: Boolean(busy),
              onClick: () => loadLatest(false)
            }, h(Glyph, { name: "refresh", size: 14 }), t("retry"))
          )
        ) : null,
        reloadConfirm ? h("div", {
          className: "dsh-global-prompts__notice dsh-global-prompts__notice--warning",
          role: "alert"
        },
          h("span", null, t("reloadConfirm")),
          h("div", { className: "dsh-global-prompts__notice-actions" },
            h("button", {
              type: "button",
              className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
              onClick: () => setReloadConfirm(false)
            }, t("cancel")),
            h("button", {
              type: "button",
              className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
              disabled: Boolean(busy),
              onClick: () => loadLatest(true)
            }, h(Glyph, { name: "refresh", size: 14 }), t("reloadNow"))
          )
        ) : null,
        state ? h("section", {
          className: "dsh-global-prompts__harness",
          "aria-labelledby": editorId + "-harness-title"
        },
          h("div", { className: "dsh-global-prompts__harness-header" },
            h("h2", { id: editorId + "-harness-title", className: "dsh-global-prompts__harness-title" }, t("harnessTitle")),
            h("span", { className: "dsh-global-prompts__harness-meta" }, String(state.harness.characters) + " " + t("characters")),
            h("button", {
              type: "button",
              className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
              disabled: Boolean(busy),
              onClick: requestReload
            }, h(Glyph, { name: "refresh", size: 14 }), state.harness.error || state.harness.source === "unavailable" ? t("retry") : t("harnessRefresh"))
          ),
          h("p", { className: "dsh-global-prompts__muted" }, t("harnessDescription")),
          h("p", { className: "dsh-global-prompts__muted" }, t("harnessTiming")),
          h("p", { className: "dsh-global-prompts__muted" }, t("harnessSnapshot")),
          state.harness.source === "unavailable" ? h("p", { className: "dsh-global-prompts__muted", role: "status" }, t("harnessUnavailable")) : null,
          state.harness.error ? h("p", { className: "dsh-global-prompts__harness-error", role: "alert" }, state.harness.error) : null,
          state.harness.source === "global-assembly" || state.harness.text ? h("details", { className: "dsh-global-prompts__harness-details" },
            h("summary", { className: "dsh-global-prompts__harness-summary" }, t("harnessText")),
            h("pre", {
              className: "dsh-global-prompts__harness-text",
              tabIndex: 0,
              "aria-label": t("harnessTitle")
            }, state.harness.text || t("harnessEmpty"))
          ) : null,
          h("section", { className: "dsh-global-prompts__harness-workspaces", "aria-labelledby": editorId + "-harness-workspaces" },
            h("h3", { id: editorId + "-harness-workspaces", className: "dsh-global-prompts__harness-workspace-title" }, t("harnessWorkspaces")),
            workspaces.length ? workspaces.map((workspace) => h("div", { className: "dsh-global-prompts__harness-workspace", key: workspace.id },
              h("div", { className: "dsh-global-prompts__harness-workspace-copy" },
                h("h4", { className: "dsh-global-prompts__harness-workspace-name" }, workspace.title),
                workspace.path ? h("span", { className: "dsh-global-prompts__workspace-path" }, workspace.path) : null,
                h("p", { className: "dsh-global-prompts__muted" }, t("harnessEnabled")),
                state.harnessDisabled.includes(workspace.id) ? h("p", { className: "dsh-global-prompts__harness-disabled" }, t("harnessDisabled")) : null
              ),
              h(PromptSwitch, {
                checked: !state.harnessDisabled.includes(workspace.id),
                disabled: controlsDisabled,
                label: workspace.title + ": " + t("harnessEnabled"),
                onChange: () => onHarnessToggle(workspace)
              })
            )) : h("p", { className: "dsh-global-prompts__muted" }, t("noWorkspaces"))
          )
        ) : null,
        state ? h("section", { className: "dsh-global-prompts__summary", "data-dsh-part": "summary" },
          h("div", null,
            h("div", { className: "dsh-global-prompts__summary-title" }, t("masterSwitch")),
            h("div", { className: "dsh-global-prompts__summary-help" }, t("masterHelp")),
            h("div", { className: "dsh-global-prompts__summary-meta" }, t("enabledCount").replace("{count}", String(enabledCount)).replace("{total}", String(prompts.length)))
          ),
          h(PromptSwitch, {
            checked: state.enabled,
            disabled: controlsDisabled,
            label: t("masterSwitch"),
            onChange: onMasterToggle
          })
        ) : null,
        state && !state.writable ? h("p", { className: "dsh-global-prompts__muted", "data-dsh-part": "readonly" }, t("writableOnly")) : null,
        state ? h("div", { className: "dsh-global-prompts__preview" },
          h("label", { className: "dsh-global-prompts__label", htmlFor: `${editorId}-preview` }, t("previewWorkspace")),
          h("select", {
            id: `${editorId}-preview`,
            className: "dsh-global-prompts__input dsh-global-prompts__preview-select",
            value: previewWorkspace,
            onChange: (event) => setPreviewWorkspace(event.target.value)
          },
            h("option", { value: "" }, t("allPrompts")),
            workspaces.map((workspace) => h("option", { key: workspace.id, value: workspace.id }, workspace.title)),
            previewWorkspace && !workspaces.some((workspace) => workspace.id === previewWorkspace) ? h("option", { value: previewWorkspace }, previewWorkspace) : null
          ),
          h("p", { className: "dsh-global-prompts__muted dsh-global-prompts__preview-hint" }, t("previewHint"))
        ) : null,
        state ? h("section", { className: "dsh-global-prompts__list", "data-dsh-part": "list", "aria-label": t("title") },
          visiblePrompts.length ? visiblePrompts.map(({ prompt, index }) => h("article", { className: "dsh-global-prompts__row", key: prompt.id || `prompt-${index}` },
            h("div", null,
              h("h2", { className: "dsh-global-prompts__row-title" }, prompt.title || t("emptyContent")),
              h("p", { className: "dsh-global-prompts__row-content" }, prompt.content || t("emptyContent")),
              h("div", { className: "dsh-global-prompts__row-meta" },
                h("span", { className: prompt.enabled ? "dsh-global-prompts__status--enabled" : "dsh-global-prompts__status--disabled" }, `${t("status")}: ${prompt.enabled ? t("enabled") : t("disabled")}`),
                h("span", null, `${t("source")}: ${prompt.source || t("sourceManual")}`),
                h("span", null, `${t("workspaceScope")}: ${prompt.workspaces.length ? prompt.workspaces.map(workspaceTitle).join(", ") : t("allWorkspaces")}`),
                h("span", null, `${prompt.content.length} ${t("characters")}`)
              )
            ),
            h("div", { className: "dsh-global-prompts__row-actions" },
              confirmDeleteId === prompt.id ? h("div", { className: "dsh-global-prompts__delete-confirm" },
                h("span", null, t("deleteHint")),
                h("button", {
                  type: "button",
                  className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
                  disabled: Boolean(busy) || editing,
                  onClick: () => setConfirmDeleteId(null)
                }, t("cancel")),
                h("button", {
                  type: "button",
                  className: "dsh-global-prompts__button dsh-global-prompts__button--quiet dsh-global-prompts__button--danger",
                  disabled: Boolean(busy) || editing,
                  onClick: () => onDelete(prompt)
                }, h(Glyph, { name: "trash", size: 14 }), t("confirmDelete"))
              ) : h(React.Fragment, null,
                h(PromptSwitch, {
                  checked: prompt.enabled,
                  disabled: controlsDisabled,
                  label: `${prompt.title}: ${prompt.enabled ? t("enabled") : t("disabled")}`,
                  onChange: () => onToggle(prompt)
                }),
                h("button", {
                  type: "button",
                  className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
                  disabled: controlsDisabled,
                  onClick: () => beginEdit(prompt)
                }, h(Glyph, { name: "edit", size: 14 }), t("edit")),
                h("button", {
                  type: "button",
                  className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
                  disabled: controlsDisabled || index === 0,
                  "aria-label": t("moveUp"),
                  title: t("moveUp"),
                  onClick: () => onMove(prompt, "up")
                }, h(Glyph, { name: "up", size: 14 })),
                h("button", {
                  type: "button",
                  className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
                  disabled: controlsDisabled || index === prompts.length - 1,
                  "aria-label": t("moveDown"),
                  title: t("moveDown"),
                  onClick: () => onMove(prompt, "down")
                }, h(Glyph, { name: "down", size: 14 })),
                h("button", {
                  type: "button",
                  className: "dsh-global-prompts__button dsh-global-prompts__button--quiet dsh-global-prompts__button--danger",
                  disabled: controlsDisabled,
                  onClick: () => onDelete(prompt)
                }, h(Glyph, { name: "trash", size: 14 }), t("delete"))
              )
            )
          )) : h("div", { className: "dsh-global-prompts__empty" }, previewWorkspace ? t("noMatchingPrompts") : t("noPrompts"))
        ) : null,
        draft ? h("form", { className: "dsh-global-prompts__editor", onSubmit: saveDraft, "data-dsh-part": "editor" },
          h("h2", { className: "dsh-global-prompts__editor-title" }, draft.id ? t("edit") : t("newPrompt")),
          h("div", { className: "dsh-global-prompts__field" },
            h("label", { className: "dsh-global-prompts__label", htmlFor: `${editorId}-title` }, t("titleLabel")),
            h("input", {
              id: `${editorId}-title`,
              className: "dsh-global-prompts__input",
              value: draft.title,
              maxLength: 120,
              onChange: (event) => setDraft({ ...draft, title: event.target.value }),
              disabled: Boolean(busy),
              autoComplete: "off"
            })
          ),
          h("div", { className: "dsh-global-prompts__field" },
            h("label", { className: "dsh-global-prompts__label", htmlFor: `${editorId}-content` }, t("contentLabel")),
            h("textarea", {
              id: `${editorId}-content`,
              className: "dsh-global-prompts__textarea",
              value: draft.content,
              onChange: (event) => setDraft({ ...draft, content: event.target.value }),
              disabled: Boolean(busy),
              spellCheck: false
            })
          ),
          h("fieldset", { className: "dsh-global-prompts__scope-editor", disabled: Boolean(busy) || !state || !state.writable },
            h("legend", { className: "dsh-global-prompts__label" }, t("workspaceScope")),
            h("div", { className: "dsh-global-prompts__scope-modes" },
              h("label", { className: "dsh-global-prompts__check" },
                h("input", {
                  type: "radio",
                  name: editorId + "-scope",
                  checked: draft.allWorkspaces,
                  onChange: () => setDraft({ ...draft, allWorkspaces: true })
                }),
                t("allWorkspaces")
              ),
              h("label", { className: "dsh-global-prompts__check" },
                h("input", {
                  type: "radio",
                  name: editorId + "-scope",
                  checked: !draft.allWorkspaces,
                  onChange: () => setDraft({ ...draft, allWorkspaces: false })
                }),
                t("selectedWorkspaces")
              )
            ),
            !draft.allWorkspaces ? h("div", { className: "dsh-global-prompts__workspace-list" },
              workspaceChoices.length ? workspaceChoices.map((workspace) => h("label", { className: "dsh-global-prompts__check dsh-global-prompts__workspace", key: workspace.id },
                h("input", {
                  type: "checkbox",
                  checked: draft.workspaces.includes(workspace.id),
                  onChange: (event) => setDraft({
                    ...draft,
                    workspaces: event.target.checked ? [...draft.workspaces, workspace.id] : draft.workspaces.filter((id) => id !== workspace.id)
                  })
                }),
                h("span", { className: "dsh-global-prompts__workspace-copy" },
                  workspace.title,
                  workspace.path ? h("span", { className: "dsh-global-prompts__workspace-path" }, workspace.path) : null,
                  workspace.unavailable ? h("span", { className: "dsh-global-prompts__workspace-path" }, t("workspaceUnavailable")) : null
                )
              )) : h("p", { className: "dsh-global-prompts__muted" }, t("noWorkspaces"))
            ) : null
          ),
          h("label", { className: "dsh-global-prompts__check" },
            h("input", {
              type: "checkbox",
              checked: draft.enabled,
              disabled: Boolean(busy),
              onChange: (event) => setDraft({ ...draft, enabled: event.target.checked })
            }),
            t("enabledForPrompt")
          ),
          h("div", { className: "dsh-global-prompts__editor-actions" },
            h("button", {
              type: "submit",
              className: "dsh-global-prompts__button dsh-global-prompts__button--primary",
              disabled: Boolean(busy) || !state || !state.writable || draft.conflicted
            }, h(Glyph, { name: "save" }), busy === "save" ? t("saving") : draft.id ? t("save") : t("create")),
            h("button", {
              type: "button",
              className: "dsh-global-prompts__button",
              disabled: Boolean(busy),
              onClick: closeEditor
            }, t("close"))
          )
        ) : null,
        h("p", { className: "dsh-global-prompts__footer-note", "data-dsh-part": "note" }, t("appliedNotice")),
        !draft ? h("p", { className: "dsh-global-prompts__muted" }, t("importHint")) : null
      );
    }

    /**
     * The conversation header's Session control: shows this Session's effective
     * prompt switches and saves them as a Session override, without leaving the
     * conversation. The profile page stays the place for the library itself.
     */
    function SessionPromptControl({ context, sessionId }) {
      const ctx = context;
      React.useSyncExternalStore(
        (listener) => ctx.locale.subscribe(listener),
        () => ctx.locale.getSnapshot(),
        () => ctx.locale.getSnapshot()
      );
      const t = ctx.locale.bind(NS);
      const [open, setOpen] = React.useState(false);
      const [view, setView] = React.useState(null);
      const [error, setError] = React.useState("");
      const [busy, setBusy] = React.useState(false);
      const [revision, setRevision] = React.useState(0);
      const [draft, setDraft] = React.useState(null);
      const [confirmReset, setConfirmReset] = React.useState(false);
      const mounted = React.useRef(true);
      const root = React.useRef(null);
      const trigger = React.useRef(null);
      const inFlight = React.useRef(false);

      React.useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
      }, []);

      const load = React.useCallback(async function loadSessionView() {
        if (inFlight.current) return;
        inFlight.current = true;
        try {
          const result = await getSessionView(sessionId);
          if (!mounted.current) return;
          if (!result || result.ok !== true || !result.session || !result.state) {
            setError(errorMessage(result, t("sessionLoadFailed")));
            return;
          }
          setError("");
          setRevision(result.state.revision);
          setView(result.session);
          setDraft({
            enabled: result.session.settings.enabled,
            harness: result.session.settings.harness,
            promptIds: result.session.settings.promptIds === undefined ? null : [...result.session.settings.promptIds]
          });
        } catch (cause) {
          if (mounted.current) setError(cause && cause.message ? cause.message : t("networkError"));
        } finally {
          inFlight.current = false;
        }
      }, [sessionId, t]);

      React.useEffect(() => {
        if (!open) return undefined;
        load();
        const onKeyDown = (event) => { if (event.key === "Escape") setOpen(false); };
        document.addEventListener("keydown", onKeyDown);
        return () => {
          document.removeEventListener("keydown", onKeyDown);
        };
      }, [open, load]);

      async function save(next) {
        if (inFlight.current || !view) return;
        inFlight.current = true;
        setBusy(true);
        setError("");
        try {
          const result = await postAction({
            action: "set_session",
            sessionId,
            override: next,
            expectedRevision: revision
          });
          if (!mounted.current) return;
          if (result && result.ok === true) {
            setRevision(result.state.revision);
            await load();
          } else if (result && result.error && result.error.code === "CONFLICT") {
            setError(t("conflictNotice"));
            await load();
          } else {
            setError(errorMessage(result, t("serverError")));
          }
        } catch (cause) {
          if (mounted.current) setError(cause && cause.message ? cause.message : t("networkError"));
        } finally {
          inFlight.current = false;
          if (mounted.current) setBusy(false);
        }
      }

      function overrideFrom(next) {
        const override = {};
        if (next.enabled !== view.settings.enabled || view.settings.override.enabled !== undefined) override.enabled = next.enabled;
        if (next.harness !== view.settings.harness || view.settings.override.harness !== undefined) override.harness = next.harness;
        if (next.promptIds !== null || view.settings.promptIds !== undefined) override.promptIds = next.promptIds === null ? [] : next.promptIds;
        return override;
      }

      const settings = view === null ? undefined : view.settings;
      const label = t("sessionMenu");

      return h(React.Fragment, null,
        h("style", { key: "styles" }, styles),
        h("div", { className: "dsh-global-prompts__session", ref: root },
          h("button", {
            ref: trigger,
            type: "button",
            className: "dsh-global-prompts__session-trigger",
            "aria-label": label,
            "aria-haspopup": "dialog",
            "aria-expanded": open,
            title: label,
            onClick: () => { setOpen((value) => !value) }
          }, h(SectionIcon, { size: 16, active: open, aria: false }))
        ),
        open ? ReactDOM.createPortal(
          h("div", {
            className: "dsh-global-prompts__session-overlay",
            onMouseDown: (event) => { if (event.target === event.currentTarget) setOpen(false); }
          },
            h("div", {
              className: "dsh-global-prompts__session-panel",
              role: "dialog",
              "aria-modal": "true",
              "aria-label": label,
              onMouseDown: (event) => { event.stopPropagation(); }
            },
          h("div", { className: "dsh-global-prompts__session-head" },
            h("div", { className: "dsh-global-prompts__session-title" },
              h("strong", null, label),
              h("span", { className: "dsh-global-prompts__muted" },
                view && view.workspace ? view.workspace.title : t("noWorkspace"))
            ),
            h("button", {
              type: "button",
              className: "dsh-global-prompts__session-close",
              "aria-label": t("close"),
              title: t("close"),
              onClick: () => { setOpen(false) }
            }, "×")
          ),
          error ? h("p", { className: "dsh-global-prompts__session-error", role: "alert" }, error) : null,
          settings === undefined || draft === null
            ? h("p", { className: "dsh-global-prompts__muted" }, busy || error ? "" : t("loading"))
            : h(React.Fragment, null,
              h("label", { className: "dsh-global-prompts__check" },
                h("input", {
                  type: "checkbox", checked: draft.enabled, disabled: busy,
                  onChange: (event) => {
                    const next = { ...draft, enabled: event.target.checked };
                    setDraft(next);
                    save(overrideFrom(next));
                  }
                }),
                t("sessionEnabled")
              ),
              h("label", { className: "dsh-global-prompts__check" },
                h("input", {
                  type: "checkbox", checked: draft.harness, disabled: busy,
                  onChange: (event) => {
                    const next = { ...draft, harness: event.target.checked };
                    setDraft(next);
                    save(overrideFrom(next));
                  }
                }),
                t("sessionHarness")
              ),
              view.prompts.length ? h("div", { className: "dsh-global-prompts__session-prompts" },
                h("span", { className: "dsh-global-prompts__label" }, t("sessionPrompts")),
                view.prompts.map((prompt) => {
                  const list = draft.promptIds === null
                    ? settings.availablePromptIds
                    : draft.promptIds;
                  const checked = list.includes(prompt.id);
                  return h("label", { className: "dsh-global-prompts__check", key: prompt.id },
                    h("input", {
                      type: "checkbox", checked, disabled: busy,
                      onChange: () => {
                        const base = draft.promptIds === null ? [...settings.availablePromptIds] : [...draft.promptIds];
                        const nextIds = checked ? base.filter((id) => id !== prompt.id) : [...base, prompt.id];
                        const next = { ...draft, promptIds: nextIds };
                        setDraft(next);
                        save(overrideFrom(next));
                      }
                    }),
                    prompt.title
                  );
                })
              ) : h("p", { className: "dsh-global-prompts__muted" }, t("noPrompts")),
              h("div", { className: "dsh-global-prompts__session-actions" },
                h("button", {
                  type: "button",
                  className: "dsh-global-prompts__button dsh-global-prompts__button--quiet",
                  disabled: busy || settings.override === undefined || Object.keys(settings.override).length === 0,
                  onClick: () => {
                    if (confirmReset) save({});
                    else setConfirmReset(true);
                  },
                  onBlur: () => setConfirmReset(false)
                }, confirmReset ? t("confirmReset") : t("resetSession"))
              ),
              h("p", { className: "dsh-global-prompts__session-note" }, t("sessionNotice"))
            )
            )
          ),
          document.body
        ) : null
      );
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-global-prompts: dictionaries");
      const t = ctx.locale.bind(NS);
      const Page = (props) => h(GlobalPromptsSection, { ...props, context: ctx });
      ctx.slots.inject("settings.section", () => ctx.slots.register({
        name: "settings.section",
        id: "local-global-prompts",
        order: 25,
        label: () => t("title"),
        locale: NS
      }, Page));
      ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
        name: "settings.section.icon",
        id: "local-global-prompts",
        order: 25,
        locale: NS
      }, SectionIcon));
      ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
        name: "sidebar.panellist",
        id: "global-prompts",
        order: 7,
        label: () => t("title"),
        locale: NS
      }, SectionIcon));
      ctx.slots.inject("main", () => ctx.slots.register({
        name: "main",
        key: "global-prompts",
        locale: NS
      }, Page));
      // The conversation header's Session utilities seat: one control that edits
      // this Session's own prompt configuration without leaving the conversation.
      ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
        name: "conversation.session.header.utilities",
        id: "global-prompts",
        order: 10,
        label: () => t("sessionMenu"),
        locale: NS
      }, (props) => h(SessionPromptControl, { ...props, context: ctx })));
    }

    return {
      inject: ["slots", "locale"],
      apply
    };
  }
});
