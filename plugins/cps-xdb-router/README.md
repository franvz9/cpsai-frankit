# cps-xdb-router — XDB 属性路由

[English](README.en.md)

按规则决定 **XDB 单元格下拉里能选到哪些值**，并可选地**拒绝值域外的写入**。

## 为什么需要它

Components 原生的候选值 = 本库 `options.items` ∪ **全库该属性的所有已有值**（写死，无范围参数、无开关）。结果是 Notes 库的 `Status` 下拉里会混进 project 才用的 `Planned`。本插件在运行时接管候选值生成，按「字段 × 行类型」给出正确的值域。

## 候选值从哪来（四种模式）

| 模式 | 行为 |
| --- | --- |
| `router` | 取路由表里「该字段在当前行类型」的值域；与库内声明值取交集（滤越界、不追加）。路由表没这个字段 → 退回库内声明值 / 原生 |
| `declared` | 仅库内 `options.items`；按行类型收窄。库没声明时按「回退策略」决定给原生值还是空 |
| `custom` | 规则里手写的值（`|` 分隔） |
| `native` | Components 原生，不干预 |

## 规则怎么匹配（最具体者优先）

库精确 > 库通配（`*`）｜视图精确 > 视图通配 > `*`｜字段精确 > `*`。都没命中 → 用「全局默认模式」。

## 路由表（Markdown 或 JSON）

一篇普通笔记，机器按二级标题定位六个段落；表格外的文字随便写，frontmatter 原样保留。完整示例见 [docs/router-table.example.md](../../docs/router-table.example.md)：

```markdown
## 值域
| 字段 | 类型 | 允许值 |
| --- | --- | --- |
| Status | note | Inbox / Draft / Final |

## 目录映射
| 目录 | 类型 |
| Notes | note |

## 字段类型        ← 字段 → xdb 类型
## 关联映射        ← 链接字段 → 期望的实体类型
## 并集库          ← 跨类型的库（如收件箱），按激活标签收窄
## 例外说明
```

- **值域**：字段 × 类型 → 允许值（`/` 分隔）
- **目录映射**：目录 → 默认类型（行上没有 `Type` 时用）
- 设置里给出路径即可启用；**出厂不配置路径**，此时 `router` 模式退回声明值 / 原生
- 面板里可以直接编辑这些表格，「保存到文件」只重写六个托管段落

## 行级绑定与写入拦截

- **按行类型绑定**（默认开）：读正在编辑那一行的 `Type`，该类型的值域就是候选全集
- **按激活视图收窄**（默认开）：并集库切到某个分类型标签时，只出该类型的值
- **拒绝越界写入**（默认开）：拦截 `updateRow`，值不在该行类型值域内时拒绝并通知。直接手改 frontmatter 或其他插件绕过 `updateRow` 的写入不在拦截范围

## 设置项

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 总开关 |
| `defaultMode` | `router` | 未命中规则时用 |
| `fallbackWhenNoItems` | `true` | `declared` 模式下库无声明时回退原生 |
| `viewAware` | `true` | 按激活视图收窄 |
| `rowBound` | `true` | 按行类型绑定 |
| `enforce` | `true` | 拒绝越界写入 |
| `routerPath` | 空 | 路由表笔记路径 |
| `rules` | `[]` | 库级 / 视图层 / 字段级规则 |
| `log` | `true` | 面板里记录最近 15 条决策（库 / 字段 / 命中规则 / 返回数量） |

## 实现要点

补丁打在 `Database` 原型的 `getFieldValueSuggestions` / `updateRow` 上，所有库实例共享；幂等，Components 重载换原型后自动重打。

## 安装

解压到 Components 插件目录得到 `cps-xdb-router/`，启用后在设置面板填写路由表路径即可。

## 兼容性

Obsidian 1.16.x · Components 3.1.x（在 3.1.261210 上验证）· 桌面与移动端

## License

[MITNC-1.1](../../LICENSE) · Copyright © 2026 franvz9
