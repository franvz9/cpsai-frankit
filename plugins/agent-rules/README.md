# agent-rules — global rules for Agents

[中文说明](README.zh.md)

Injects configurable system-level rules into **every Agent** in cpsAI, including the built-in Default / Creator. Good for operating conventions, output preferences or safety constraints that should apply to every conversation.

## Why

The built-in Agents' system prompts are hard-coded in Components and cannot be edited; `messageTransformerManager` is the only hook that covers all Agents. This plugin uses it to append rule text to the system message, idempotently (a rule is never injected twice).

## Rule model

Each rule:

| Field | Meaning |
| --- | --- |
| `title` | Name shown in settings |
| `enabled` | Per-rule switch |
| `scope` | `all` / `desktop` / `mobile` — where it is injected |
| `agents` | Only these Agents (picked with checkboxes; empty = all) |
| `text` | Markdown to inject; the first line doubles as the de-duplication fingerprint |

Global:

| Field | Default | Meaning |
| --- | --- | --- |
| `enabled` | `true` | Master switch |
| `excludeMobile` | `false` | Never inject on mobile |
| `excludeAgents` | `[]` | Globally excluded Agents |

Evaluation order: master switch → global mobile switch → global exclusions → rule switch → rule platform → rule Agent allow-list. A rule is skipped as soon as one check fails.

## Usage

1. Unzip into the Components plugin directory as `agent-rules/` and enable it
2. Open the plugin's settings; it ships with one "Example rule (deletable)"
3. Add a rule, write its content, tick platforms and target Agents

The Agent list comes from `agentManager`, so there are no ids to type.

## data.json example

```json
{
  "enabled": true,
  "excludeMobile": false,
  "excludeAgents": [],
  "rules": [
    {
      "id": "my-rule",
      "title": "Plan before acting",
      "enabled": true,
      "scope": "desktop",
      "agents": [],
      "text": "## Plan before acting\n\nFor anything that modifies files, propose a plan first and wait for confirmation."
    }
  ]
}
```

## Compatibility

Obsidian 1.16.x · Components 3.1.261230 · desktop and mobile · UI in Chinese or English

## License

[MITNC-1.1](../../LICENSE) · Copyright © 2026 franvz9
