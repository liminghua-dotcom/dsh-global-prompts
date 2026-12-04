# dsh-global-prompts

DeepSeek Harness 的全局提示词插件。管理当前 profile 内所有工作区都会收到的提示词，支持逐条开关、按工作区启用、手写编辑和 Markdown 导入。

[English](README.md)

## 功能

- 两个入口共用同一份数据：侧边栏的“全局提示词”图标，以及 **设置 → 全局提示词**。
- 手写、新建、编辑、删除多条提示词。
- 支持总开关和每条提示词的独立开关，关闭时保留内容。
- 按工作区启用：每条提示词默认适用于所有工作区，也可只勾选指定工作区；对话运行在哪个工作区，就只收到该工作区适用的提示词。
- 插件内只读展示当前 profile 组装出的系统提示词（全局部分），并按工作区单独启用或关闭 Harness 内置提示词。默认全部启用，不设全局开关。
- 会话标题栏右侧的提示词图标：不离开对话即可修改当前会话的提示词开关，可选择本会话发送哪些提示词、是否使用 Harness 内置提示词，并可恢复继承工作区/全局设置。
- 关闭某个工作区的内置提示词后，该工作区只发送本插件自己的提示词，其他 section 与运行时上下文一并省略；启用了 `complete` 完整提示模式的代理预设不受影响（DSH 会在瀑布后恢复其完整提示）。
- 导入 UTF-8 编码的 `.md` / `.markdown` 文件，支持多选，也可以把文件直接拖到插件页面上导入；每个文件成为一条提示词，导入后默认关闭。
- 支持上下调整顺序；启用的提示词按列表顺序组合。
- 保存到 DSH 自带配置系统，重启保留，不依赖浏览器本地存储。
- 保存后从下一次模型步骤起使用；已发送的请求不受影响。

顶部“预览工作区”下拉只影响列表展示，方便检查某个工作区会收到哪些提示词，不修改任何配置。

“Harness 系统提示词”卡片只读展示组装后的全局部分：会话级运行时上下文、代理预设差异不会出现在这里；本插件附加的全局提示词位于末尾。是否发送由下方按工作区的“启用 Harness 提示词”开关决定，没有全局开关。开关只影响之后的请求，已在进行的请求不受影响。

## 实现要点

- Host 半区注册一个 profile 级系统提示 section（未绑定工作区的 agent 的兜底），并为每个 agent 注册一个同名的 scoped section；按工作区生效的文本因此跟随会话在 durable workspace registry 中的工作区。
- profile 级兜底 section 永远不包含按工作区限定的提示词。
- 设置接口复用 DSH Connection 的原生鉴权与 owner 校验，不引入插件自己的 token。
- 所有写入都经过 `configEditor.edit`，插件不会自行重写用户的 profile patch。
- 并发修改使用版本号校验；导入和保存失败时不会出现部分写入。

上限：最多 32 条，每条正文不超过 64 KiB（UTF-8），全部正文不超过 256 KiB。提示词会占用模型上下文，建议保持精简。如果自定义代理预设启用了 DSH 的完整系统提示模式，DSH 会按约定忽略附加 section，本插件不会覆盖这个行为。

模型工具 `global_prompts` 与两个页面复用同一个 Host service。`list` 返回版本和工作区范围，`get` 返回正文，修改操作需要 `expectedRevision`。

## 环境要求

- 带 Web GUI 的 DeepSeek Harness（`dsh web`）。
- 开发需要 Node.js 22 或更高版本。

## 安装

```sh
# 在本仓库目录执行
dsh plugin add /absolute/path/to/dsh-global-prompts
```

也可以通过 DSH 插件管理器安装该目录。本包是独立的本地 Cordis bundle：不修改 Harness 实现仓库，也不需要单独的 Web 服务。

## 开发

```sh
npm install --ignore-scripts
npm run check
npm test
```

## 文件结构

| 文件 | 作用 |
|---|---|
| `index.js` | Host 半区：配置 schema、profile section、按 agent 的 section、工具、HTTP 路由 |
| `core.js` | 纯状态、校验、状态迁移、渲染、Host service、模型工具 |
| `http.js` | 带原生鉴权的设置接口 |
| `client.js` | 浏览器半区：侧边栏面板、主面板、设置页 |
| `cordis.patch.yml` | 插入插件行的 bundle patch |
| `locale/` | 插件显示元数据（中英） |
| `tests/` | 单元与集成测试（`node --test`） |

## 许可

MIT。图标由插件作者提供。
