# cpsai-frankit

[English](README.md)

[![License: MITNC-1.1](https://img.shields.io/badge/License-MIT%20%2B%20No%20Capture%20(MITNC--1.1)-blue.svg)](LICENSE)
![Platform](https://img.shields.io/badge/Obsidian-1.16.x%20%2B%20Components%203.1.x-7c3aed)

非官方的 **Obsidian Components（cpsAI / xdb）插件合集**，把日常用 Notion 时离不开、而 Components 原生还缺的几块补上：批量编辑属性、下拉候选值路由、单击编辑、界面微调、Agent 规则注入。

> 非官方社区项目，与 Obsidian 及 Obsidian Components 无关联。
> 全部插件为纯 JavaScript，无需构建，按 Components 官方插件包规范编写。界面文字随应用语言显示中文或英文。

## 插件一览

| 插件 | 一句话 | 详情 |
| --- | --- | --- |
| **cps-xdb-tools** | XDB 视图增强：单击编辑 · Notion 式批量改属性 · 操作条吸附跟随 | [README](plugins/cps-xdb-tools/README.zh.md) |
| **cps-xdb-router** | 按「字段 × 类型」决定单元格下拉候选值，可拦截越界写入 | [README](plugins/cps-xdb-router/README.zh.md) |
| **cps-ui-tweaks** | 5 个独立开关的界面微调（侧栏 / 主区域两组） | [README](plugins/cps-ui-tweaks/README.zh.md) |
| **agent-rules** | 给所有 Agent 注入可配置的系统级规则（按平台 / Agent 生效） | [README](plugins/agent-rules/README.zh.md) |

## 安装

1. 到 [Releases](https://github.com/franvz9/cpsai-frankit/releases) 下载所需插件的 `<id>-v<version>.zip`
2. 解压到 Obsidian 库的 Components 插件目录，得到 `<插件目录>/<id>/{plugin.json, main.js, styles.css}`
   - Components 文档默认位置：`<VAULT>/.agents/plugins/`
   - 若你在 cps 设置里改过数据目录，以实际配置为准（本项目作者用的是 `components/legacy-chat/plugins/`）
3. 打开 Obsidian → cpsAI 设置 → 插件 → 启用对应插件

**升级**：用新 zip 覆盖同名目录，然后在插件设置里重载。插件自身的 `data.json`（你的设置）不会被覆盖。

**卸载**：在 cpsAI 设置里禁用并移除插件目录即可。所有插件卸载时都会释放自己注册的监听器与样式。

## 兼容性

- 当前版本适配 **Components 3.1.261230**（Obsidian 1.16.x）：包结构 `main.js`/`styles.css` 在插件根目录，设置页走 `api.settingsPanel.registerItem`
- `cps-ui-tweaks` 与 `cps-xdb-tools` 依赖 Components 渲染出来的 DOM 类名（如 `.xdb--*`、`.components--Xdb*`），Components 大版本更新后可能需要适配
- `cps-ui-tweaks` 的「隐藏执行转圈动画」只对 macOS 透明窗口（vibrancy）有意义；`tabGuard` 仅桌面生效
- 其余插件只走 Components 公开的服务 API（`pluginManager` / `messageTransformerManager` 等）

## 从源码打包

```bash
scripts/pack.sh              # 全部插件 → dist/<id>-v<version>.zip
scripts/pack.sh cps-xdb-tools
```

## 开发约定（本合集内部）

- 每个插件一个目录，只含 `plugin.json` 与 ``；**不提交 data.json / secrets.json**
- `plugin.json` 必须有稳定的 `id`、`version`、`authors`，并提供 `zh-CN`（默认）与 `en` 文案
- 入口 `main.js` 为 CommonJS，`require('@obsidian-components/ai-api')` 由加载器提供，不要打包进来
- 界面文字：中文为源语言，英文在 `scripts/i18n_dicts.py`；改完运行 `scripts/build_i18n.py`
- 样式类名以插件或模块前缀作用域化；卸载时必须移除全部 document 级监听、观察器、定时器

## 反馈

Components 原生表格的问题（双击编辑不可靠、操作条不跟随、缺少批量编辑等）已整理在 [docs/feedback-to-components.md](docs/feedback-to-components.md)，欢迎拿去提 issue。

## License

[MIT + No Capture License（MITNC-1.1）](LICENSE) —— source-available，非 OSI 开源。

Copyright © 2026 franvz9
