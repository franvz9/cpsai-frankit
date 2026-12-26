# agent-rules — Agent 全局规则注入

[English](README.en.md)

给 cpsAI 里的**所有 Agent**（包括内置的 Default / Creator）注入可配置的系统级规则。适合放「操作规约」「输出偏好」「安全约束」这类希望每次会话都生效的内容。

## 为什么需要它

内置 Agent 的 systemPrompt 写死在 Components 里改不了；`messageTransformerManager` 是唯一能覆盖全部 Agent 的入口。本插件用它给系统消息追加规则文本，并做了幂等处理（同一条规则不会注入两遍）。

## 规则模型

每条规则：

| 字段 | 说明 |
| --- | --- |
| `title` | 设置页里显示的名字 |
| `enabled` | 单条开关 |
| `scope` | `all` / `desktop` / `mobile` —— 在哪个平台注入 |
| `agents` | 只给这些 Agent（勾选，空 = 全部） |
| `text` | 注入的 Markdown 文本；第一行会作为「指纹」用于去重 |

全局：

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 总开关 |
| `excludeMobile` | `false` | 移动端一律不注入 |
| `excludeAgents` | `[]` | 全局排除的 Agent |

判定顺序：总开关 → 全局移动端 → 全局排除 → 规则开关 → 规则平台 → 规则 Agent 白名单。任一不通过即跳过。

## 使用

1. 解压到 Components 插件目录得到 `agent-rules/`，启用
2. 打开插件设置页，出厂带一条「示例规则（可删除）」
3. 新建规则 → 写内容 → 勾选平台与目标 Agent

Agent 列表来自 `agentManager`，不需要手填 id。

## data.json 示例

```json
{
  "enabled": true,
  "excludeMobile": false,
  "excludeAgents": [],
  "rules": [
    {
      "id": "my-rule",
      "title": "回答前先给方案",
      "enabled": true,
      "scope": "desktop",
      "agents": [],
      "text": "## 回答前先给方案\n\n涉及修改文件的操作，先给方案，确认后再执行。"
    }
  ]
}
```

## 兼容性

Obsidian 1.16.x · Components 3.1.x · 桌面与移动端

## License

[MITNC-1.1](../../LICENSE) · Copyright © 2026 franvz9
