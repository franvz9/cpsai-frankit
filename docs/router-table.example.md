# 属性路由表

> 机器按「##」标题定位下列段落；值用 / 分隔。表格外的文字随意。

## 值域

| 字段 | 类型 | 允许值 |
| --- | --- | --- |
| Status | note | Inbox / Draft / Final |
| Status | task | 未开始 / 进行中 / 已完成 |
| Status | area | active |

## 目录映射

| 目录 | 类型 |
| --- | --- |
| Notes | note |
| Tasks | task |
| Areas | area |

## 字段类型

| 字段 | xdb 类型 |
| --- | --- |
| Status | select |

## 关联映射

| 字段 | 期望类型 |
| --- | --- |
| Projects | project |
| Areas | area |

## 并集库

- db/inbox.xdb

## 例外说明

