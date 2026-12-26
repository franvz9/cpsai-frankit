# cps-ui-tweaks — cpsAI UI tweaks

[中文说明](README.zh.md)

Six independent interface tweaks, each with its own toggle. The settings page is grouped into **Sidebar** and **Main area**.

## Sidebar

### Collapse session list
Click the "Recent" heading in the session list to collapse or expand it; the state is remembered.
Settings: enable toggle · heading text (default "Recent") · collapsed or expanded by default

### Sidebar startup ratio
Restores left / right sidebar widths as a percentage of the window each time Obsidian opens (native Obsidian only sets them once per window change). It goes through Obsidian's own `split.setSize`, so dragging during a session stays free and is never locked in.
Settings: enable · left % · right % · minimum px · maximum % · an "Apply now" button

### Hide running spinner (prevents sidebar flicker)
On a macOS translucent window (vibrancy), a continuously animating spinner over the glass periodically makes the whole sidebar flicker; it always shows up once two sessions run at once. This module hides the spinner in the left sidebar outright; the "Running" label stays. Irrelevant on opaque windows, so feel free to turn it off.

### Workspace file tree in right sidebar
Keeps the workspace file tree in the right sidebar; "Browse files" from the menu lands there directly.
Settings: open on startup (off by default) · open in the right sidebar when invoked from the menu · delay (ms) · an "Open now" button

## Main area

### Tab click guard
Tab headers are draggable, so moving the mouse about 5px after pressing makes Chromium start a drag and swallow the click, which feels like "clicking the tab does nothing". When the total movement on release is below the threshold (default 10px) this module re-dispatches one click; anything above the threshold is a real drag and is left completely alone.

### View tab action buttons
The database view tab strip's "⋯" menu becomes a standalone button that opens a popover, so it no longer takes tab width; the mouse wheel scrolls the strip horizontally.

## Install and settings

Unzip into the Components plugin directory as `cps-ui-tweaks/` and enable it; each tweak has its own toggle on the plugin's settings page.

## Compatibility

- Obsidian 1.16.x · Components 3.1.x
- `desktop` + `mobile`; "Tab click guard" and "Sidebar startup ratio" are desktop-only
- Relies on Components DOM class names (`.xdb--SessionList*`, `.xdb--Spinner`, …) and may need adapting after major updates
- UI in Chinese or English

## License

[MITNC-1.1](../../LICENSE) · Copyright © 2026 franvz9
