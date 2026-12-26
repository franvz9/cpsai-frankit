# cps-xdb-router — XDB Property Router

[中文说明](README.zh.md)

Decides **which values an XDB cell dropdown offers**, per field and row type, and can optionally **reject writes outside the allowed domain**.

## Why

By default Components builds suggestions as the library's `options.items` ∪ **every value that property has anywhere in the vault** (hard-coded, no scope, no switch). So a Notes library's `Status` dropdown shows `Planned`, which only projects use. This plugin takes over suggestion generation at runtime and returns the domain that matches the field and the row's type.

## Where suggestions come from (four modes)

| Mode | Behavior |
| --- | --- |
| `router` | The router table's domain for the field under the current row's type, intersected with the library's declared options (filters out-of-domain values, adds nothing). Field missing from the table → fall back to declared / native |
| `declared` | Only the library's `options.items`, narrowed by row type. If the library declares none, the fallback setting decides between native and empty |
| `custom` | Hand-written values in the rule (`|`-separated) |
| `native` | Components default, untouched |

## Rule matching (most specific wins)

Exact library > wildcard library (`*`) | exact view > wildcard view > `*` | exact field > `*`. Nothing matched → the global default mode.

## The router table (Markdown or JSON)

An ordinary note. Six sections are located by their literal `##` headings; anything outside the tables is yours, frontmatter is preserved. Full example: [docs/router-table.example.md](../../docs/router-table.example.md)

```markdown
## 值域          ← value domains
| 字段 | 类型 | 允许值 |
| Status | note | Inbox / Draft / Final |

## 目录映射      ← folder → default type
## 字段类型      ← field → xdb type
## 关联映射      ← link field → expected page type
## 并集库        ← libraries spanning several types (narrowed by the active tab)
## 例外说明      ← exceptions, for reference
```

The headings are machine keys, so keep them in Chinese even in an English vault. Set the note's path in the plugin settings to activate it; **the path is empty by default**, in which case `router` mode falls back to declared / native. The tables can be edited in the settings panel; **Save to file** rewrites only the six managed sections.

## Row binding and write enforcement

- **Bind to row type** (default on): reads the edited row's `Type`; that type's domain is the complete candidate set
- **Narrow by active view** (default on): in a union library, a type-specific tab only offers that type's values
- **Reject out-of-domain values** (default on): intercepts `updateRow` and refuses values outside the row type's domain, with a notice. Hand-edited frontmatter or writes by other plugins that bypass `updateRow` are not intercepted

## Settings

| Key | Default | Meaning |
| --- | --- | --- |
| `enabled` | `true` | Master switch |
| `defaultMode` | `router` | Used when no rule matches |
| `fallbackWhenNoItems` | `true` | In `declared` mode, fall back to native when a library declares nothing |
| `viewAware` | `true` | Narrow by active view |
| `rowBound` | `true` | Bind to the row's type |
| `enforce` | `true` | Reject out-of-domain writes |
| `routerPath` | empty | Path of the router-table note |
| `rules` | `[]` | Library / view / field rules |
| `log` | `true` | Record the last 15 decisions in the panel (library / field / matched rule / count) |

## How it works

Patches `getFieldValueSuggestions` / `updateRow` on the `Database` prototype, shared by all library instances; idempotent, and re-applied automatically if Components reloads the prototype.

## Install

Unzip into the Components plugin directory as `cps-xdb-router/`, enable it, then set the router-table path in its settings.

## Compatibility

Obsidian 1.16.x · Components 3.1.x (verified on 3.1.261210) · desktop and mobile · UI in Chinese or English

## License

[MITNC-1.1](../../LICENSE) · Copyright © 2026 franvz9
