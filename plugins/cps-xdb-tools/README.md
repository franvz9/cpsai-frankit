# cps-xdb-tools — XDB View Tools

[中文说明](README.zh.md)

Interaction enhancements for XDB database views, adding the three things a Components table lacks compared to Notion: **click to edit, batch-edit properties of selected rows, and a selection bar that does not scroll away**.

## Features

### ① Click to edit
A single click on a writable cell (text / select / multi-select / boolean / number / date, …) opens the editor. No more double-click.

- Writable cells only: formula, button and `file.*` columns (`file.basename` excepted) keep native behavior
- Clicks with modifier keys (Ctrl / Shift / Alt / Meta), double-clicks and right-clicks are ignored

### ② Notion-style batch editing
With several rows checked, the native multi-select menu (the "N selected" bar) gets an extra row of **property buttons**:

- One button per visible, writable field; the rest go under "⋯"
- Clicking opens an editor matching the field type:
  - `select`: colored option chips + Clear value
  - `multi-select`: toggle chips
  - `boolean`: on / off / clear
  - `text` / `number` / `date`: input box
- **Apply** writes each row's frontmatter and reports successes / failures
- If Components re-renders and rebuilds the menu, the button row is re-attached automatically, never duplicated

### ③ Selection bar pinned to the visible area
In a **note-embedded** table, Components' native selection bar scrolls away with the page and becomes unreachable (it uses `position: sticky` inside a container that scrolls with the content). This plugin clamps it to the **top of the visible part of its own view** on scroll / resize, and hides it when the view leaves the viewport.

- The clamp is computed against the owning pane (leaf), so the bar never slips under the tab bar
- Same behavior for note-embedded tables and full-page xdb views

### ④ Click elsewhere to clear selection
While rows are selected, clicking anywhere **outside the checkboxes, the selection menu and the popover** clears the selection and closes the popover (as in Notion). Clicking checkboxes still counts as continuous selecting.

## What it does not do

- It never touches xdb definitions or any file other than the frontmatter you apply values to
- It does not replace the native checkboxes, menu or editors; it only augments the native flow

## Install

Unzip into the Components plugin directory as `cps-xdb-tools/` and enable it in cpsAI settings. There are no settings beyond a master switch and two toggles.

## Known limitations

- Batch-editable fields come from the active view's field definition; formula fields used for grouping are not included
- Depends on Components DOM structure (`.components--DatabaseMultiSelectionMenu`, …); may need adapting after major updates

## Compatibility

Obsidian 1.16.x · Components 3.1.261230 · desktop and mobile · UI in Chinese or English

## License

[MITNC-1.1](../../LICENSE) · Copyright © 2026 franvz9
