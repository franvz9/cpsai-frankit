# cps-xdb-tools — XDB 视图工具

[English](README.en.md)

XDB 数据库视图的交互增强，补齐 Components 表格相对 Notion 缺的三件事：**单击就能编辑、勾选多行后批量改属性、操作条不随页面滚走**。

## 功能

### ① 单击即编辑
可写单元格（text / select / multi-select / boolean / number / date 等）**单击直接进入编辑**，不再依赖双击。

- 只对可写单元格生效：formula、button、`file.*` 列（`file.basename` 除外）保持原生行为
- 带修饰键（Ctrl / Shift / Alt / Meta）的点击、双击、右键不处理

### ② Notion 式批量编辑
勾选多行后，原生多选菜单（「已选择 N」那条）里会多出一排**属性按钮**：

- 可见且可写的字段各一个按钮，放不下的收进「⋯」
- 点击后弹出按字段类型的编辑器：
  - `select`：带色点的选项 + 清除值
  - `multi-select`：多选 chips
  - `boolean`：开 / 关 / 清除
  - `text` / `number` / `date`：输入框
- 「应用」后逐行写入 frontmatter，显示成功 / 失败清单
- 菜单因 Components 重渲染被重建时，按钮排会自动补回，不会重复注入

### ③ 操作条吸附跟随
Components 原生的多选操作条在**笔记内嵌**的表格里会随页面滚走而不可见（原生用 `position: sticky`，约束父容器跟着内容滚动）。本插件在滚动 / 缩放时把它钳制在**所属视图可见区域的顶部**，视图滚出视野时自动隐藏。

- 钳制范围按所属面板（leaf）的可见区计算，不会钻进标签栏
- 视图在多元素笔记页、整页 xdb 两种场景下行为一致

### ④ 点击别处退出选择
有勾选时，点击**复选框、多选菜单、弹层以外**的区域会清空选择并关闭弹层（Notion 行为）；点击复选框仍视为连续勾选。

## 不做的事

- 不改 xdb 定义、不写 `data.json` 以外的文件
- 不替换原生复选框、菜单、编辑器，只在原生流程上增强

## 安装

解压到 Components 插件目录得到 `cps-xdb-tools/`，在 cpsAI 设置里启用。设置里只有总开关和两个行为开关，默认全开。

## 已知限制

- 批量设置的候选字段取自当前激活视图的字段定义；分组用的公式字段不在其中
- 依赖 Components 的 DOM 结构（`.components--DatabaseMultiSelectionMenu` 等），大版本更新后可能需要适配

## 兼容性

Obsidian 1.16.x · Components 3.1.x · 桌面与移动端

## License

[MITNC-1.1](../../LICENSE) · Copyright © 2026 franvz9
