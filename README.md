# cpsai-frankit

[![License: MITNC-1.1](https://img.shields.io/badge/License-MIT%20%2B%20No%20Capture%20(MITNC--1.1)-blue.svg)](LICENSE)
![Platform](https://img.shields.io/badge/Obsidian-1.16.x%20%2B%20Components%203.1.x-7c3aed)

[中文说明](README.zh.md)  
*(This README is English; the Chinese version is [README.zh.md](README.zh.md).)*

An **unofficial plugin pack for Obsidian Components (cpsAI / xdb)**. It fills the gaps you notice when moving a Notion workflow over: batch property editing, routed suggestion values, click-to-edit, UI tweaks and Agent rule injection.

> Unofficial community project, not affiliated with Obsidian or Obsidian Components.
> Every plugin is plain JavaScript, no build step, written against the official Components plugin package spec. UI text is Chinese or English, following your interface language.

## Plugins

| Plugin | In one line | Details |
| --- | --- | --- |
| **cps-xdb-tools** | XDB view enhancements: click-to-edit · Notion-style batch property editing · pinned selection bar | [README](plugins/cps-xdb-tools/README.md) |
| **cps-xdb-router** | Decides which values a cell dropdown offers, per field × row type; optionally rejects out-of-domain writes | [README](plugins/cps-xdb-router/README.md) |
| **cps-ui-tweaks** | Five independently toggleable UI tweaks (Sidebar / Main area) | [README](plugins/cps-ui-tweaks/README.md) |
| **agent-rules** | Inject configurable system-level rules into every Agent, per platform / Agent | [README](plugins/agent-rules/README.md) |

## Install

1. Download `<id>-v<version>.zip` for the plugins you want from [Releases](https://github.com/franvz9/cpsai-frankit/releases)
2. Unzip into your vault's Components plugin directory so you end up with `<plugin dir>/<id>/{plugin.json, main.js, styles.css}`
   - Components' documented default is `<VAULT>/.agents/plugins/`
   - If you changed the data directory in the cps settings, use the actual configured location (the author's vault uses `components/legacy-chat/plugins/`)
3. In Obsidian, open cpsAI settings → Plugins → enable the plugin

**Upgrade**: overwrite the folder of the same name with the new zip, then reload the plugin. Your own `data.json` (settings) is kept.

**Uninstall**: disable the plugin in cpsAI settings and remove its folder. Every plugin releases its own listeners, observers, timers and styles on unload.

## Compatibility

- Current release targets **Components 3.1.261230** (Obsidian 1.16.x): package spec `main.js`/`styles.css` at the plugin root, settings via `api.settingsPanel.registerItem`
- `cps-ui-tweaks` and `cps-xdb-tools` rely on DOM class names that Components renders (`.xdb--*`, `.components--Xdb*`) and may need an update after a major Components release
- In `cps-ui-tweaks`, "Hide running spinner" only matters on macOS translucent windows (vibrancy); `Tab click guard` is desktop-only
- The other plugins only use public Components service APIs (`pluginManager`, `messageTransformerManager`, …)

## Package from source

```bash
scripts/pack.sh              # all plugins → dist/<id>-v<version>.zip
scripts/pack.sh cps-xdb-tools
```

## Conventions inside this pack

- One directory per plugin containing only `plugin.json` and ``; **never commit data.json / secrets.json**
- `plugin.json` carries a stable `id`, `version`, `authors`, and both `zh-CN` (default) and `en` texts
- The entry `main.js` is CommonJS; `require('@obsidian-components/ai-api')` is supplied by the loader and must not be bundled
- Style classes are scoped by plugin or module prefix; unload must remove every document-level listener, observer and timer
- UI strings: Chinese is the source language, English lives in `scripts/i18n_dicts.py`; run `scripts/build_i18n.py` after editing

## Feedback

The native Components table issues found while building this (unreliable double-click editing, selection bar not following scroll, no batch editing, …) are written up in [docs/feedback-to-components.md](docs/feedback-to-components.md) (Chinese). Feel free to use it when filing issues upstream.

## License

[MIT + No Capture License (MITNC-1.1)](LICENSE) — source-available, not OSI open source.

Copyright © 2026 franvz9
