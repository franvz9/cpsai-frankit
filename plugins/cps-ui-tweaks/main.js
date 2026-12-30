const { Plugin } = require('@obsidian-components/ai-api');

/* ================================ UI i18n（中文为源语言；非中文环境显示英文） ================================ */
/* 生成自 scripts/i18n_dicts.py（scripts/build_i18n.py 注入），勿手改本段 */
const UI_EXACT = {
  "cpsAI 界面微调合集 —— 各功能独立开关与自定义参数": "cpsAI UI tweaks — each feature has its own toggle and parameters",
  "侧栏": "Sidebar",
  "主区域": "Main area",
  "会话列表折叠": "Collapse session list",
  "在会话列表的「最近」标题上点一下即可收起/展开，状态会记住。": "Click the \"Recent\" heading in the session list to collapse or expand it; the state is remembered.",
  "启用折叠按钮": "Enable collapse button",
  "当前：已收起": "Now: collapsed",
  "当前：展开": "Now: expanded",
  "收起": "Collapse",
  "展开": "Expand",
  "（已停用）": "(disabled)",
  "侧栏启动比例": "Sidebar startup ratio",
  "启动时按窗口宽度比例恢复侧栏（替代固定像素，适配不同尺寸窗口）。之后拖动侧栏仍自由，只在重新打开时套用比例。比例值可自定义。": "Restore sidebar widths as a share of the window on startup (instead of fixed pixels, so it adapts to any window size). Dragging stays free afterwards; the ratio only applies when reopened. Ratios are customizable.",
  "启动时按比例恢复侧栏宽度": "Restore sidebar widths by ratio on startup",
  "左栏宽度占窗口": "Left sidebar width",
  "右栏宽度占窗口": "Right sidebar width",
  "最大宽度占窗口": "Max width",
  "最小宽度": "Min width",
  "立即按当前设置应用": "Apply current settings now",
  "执行动画隐藏（防侧栏闪烁）": "Hide running spinner (prevents sidebar flicker)",
  "隐藏左栏执行转圈动画（防闪烁）": "Hide the running spinner in the left sidebar (prevents flicker)",
  "macOS 透明窗口上，左栏玻璃上方的执行转圈动画会周期性触发整列闪屏（实验：暂停→不闪，降频→变慢，同步→仍闪）。这里直接隐藏转圈动画，「执行中」文字保留，系统模糊不受影响。": "On macOS translucent windows (vibrancy), the running spinner animating over the glass periodically makes the whole sidebar flicker (tested: pause → no flicker; slower → slower flicker; in sync → still flickers). This hides the spinner outright; the \"Running\" label stays and the system blur is untouched.",
  "工作区文件树右侧栏": "Workspace file tree in right sidebar",
  "默认不会自动打开。只有从菜单「浏览文件」打开时，才会直接落到右侧栏，不经过主区域跳转。": "Nothing opens automatically by default. Only when opened from the \"Browse files\" menu does the tree land in the right sidebar instead of detouring through the main area.",
  "启动时自动打开到右侧栏（默认关闭）": "Open in the right sidebar on startup (off by default)",
  "从菜单「浏览文件」打开时放到右侧栏": "Open in the right sidebar when invoked from \"Browse files\"",
  "现在打开到右侧栏": "Open in right sidebar now",
  "打开中…": "Opening…",
  "已创建并打开": "Created and opened",
  "右侧栏已存在": "Right sidebar already exists",
  "obsidianPanelManager 不可用": "obsidianPanelManager unavailable",
  "workspace 不可用": "workspace unavailable",
  "标签点击防误拖": "Tab click guard",
  "启用（点击标签防误拖）": "Enable (tab click guard)",
  "拖拽判定阈值（px，默认 10；Obsidian 原生约 5）": "Drag threshold in px (default 10; Obsidian native is about 5)",
  "点击标签时轻微移动鼠标不再被当成拖拽（切换失败）；拖拽重排完整保留。按住 Alt 仍可拖拽。": "A slight mouse movement while clicking a tab is no longer treated as a drag (which broke tab switching); drag-to-reorder is fully preserved. Alt-drag still works.",
  "视图标签动作按钮": "View tab action buttons",
  "启用视图标签动作按钮": "Enable view tab action buttons",
  "视图操作": "View actions",
  "数据库视图标签条的「⋯」菜单改为按钮打开（浮层），不再挤占标签宽度；滚轮可横向滚动标签条。": "The \"⋯\" menu on the database view tab strip becomes a button-opened popover, so it no longer eats tab width; the mouse wheel scrolls the strip horizontally."
};
const UI_REGEX = [
  [new RegExp("^\u5931\u8d25\uff1a(.*)$"), "Failed: $1"],
];
const UI_FRAGMENTS = {
  "失败：": "Failed: "
};

/**
 * 是否显示英文。优先级：全局 __cpsUiLang = 'en' | 'zh'（强制）→ Obsidian 语言设置
 * （localStorage.language，用户在 Obsidian 里改语言只改这里，系统语言不变）→ moment 语言
 * → 系统语言。中文系一律显示中文。
 */
function uiIsEn() {
  const o = globalThis.__cpsUiLang;
  if (o === 'en' || o === 'zh') return o === 'en';
  try {
    const ls = String(globalThis.localStorage?.getItem('language') ?? '').trim().toLowerCase();
    const ml = String(globalThis.moment?.locale?.() ?? '').trim().toLowerCase();
    const nav = String(globalThis.navigator?.language ?? 'zh').trim().toLowerCase();
    const l = (ls && ls !== 'default' ? ls : '') || (ml || '') || nav || 'zh';
    return !l.startsWith('zh');
  } catch { return false; }
}

/** 翻译一段界面文字。整串精确匹配 → 片段/长键子串 → 正则；没有中文或已是英文时原样返回。 */
function trText(s) {
  if (!uiIsEn() || typeof s !== 'string' || !s || !/[\u4e00-\u9fff]/.test(s)) return s;
  const k = s.trim();
  if (Object.prototype.hasOwnProperty.call(UI_EXACT, k)) return s.replace(k, () => UI_EXACT[k]);
  // ② 片段 / 长键子串（捕获组里的中文也靠它）
  const sub = (t) => {
    for (const [zh, en] of Object.entries(UI_FRAGMENTS)) t = t.split(zh).join(en);
    const keys = Object.keys(UI_EXACT).filter((x) => x.length >= 4 || /[（）：:，,]/.test(x)).sort((a, b) => b.length - a.length);
    for (const zh of keys) if (t.includes(zh)) t = t.split(zh).join(UI_EXACT[zh]);
    return t;
  };
  // ① 整行锚定的正则优先（避免内部的词被片段先替换坏）
  for (const [re, rep] of UI_REGEX) if (re.source.startsWith('^') && re.source.endsWith('$') && re.test(k)) { const r = sub(k.replace(re, rep)); return s.replace(k, () => r); }
  let t = sub(k);
  // ③ 其余（局部锚定）正则
  for (const [re, rep] of UI_REGEX) if (!(re.source.startsWith('^') && re.source.endsWith('$')) && re.test(t)) t = t.replace(re, rep);
  // 已无中文时，全角括号统一为半角（如 “Router table（Global default）” → “Router table (Global default)” ）
  if (!/[\u4e00-\u9fff]/.test(t)) t = t.replace(/（/g, ' (').replace(/）/g, ')').replace(/ {2,}/g, ' ');
  return t === k ? s : s.replace(k, () => t);
}

/** 翻译一棵子树里的文本节点与 placeholder / title / aria-label（不碰 input/textarea 的 value）。 */
function trTree(root) {
  if (!uiIsEn() || !root) return;
  const doc = root.ownerDocument;
  const attrs = (el) => {
    for (const a of ['placeholder', 'title', 'aria-label']) {
      const v = el.getAttribute?.(a);
      if (v) { const t = trText(v); if (t !== v) el.setAttribute(a, t); }
    }
  };
  if (root.nodeType === 1) attrs(root);
  const w = doc.createTreeWalker(root, 5);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === 3) { const v = trText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    else attrs(n);
  }
}

/** 立即翻译并持续监听新增/变化的节点，返回取消函数。 */
function trObserve(root) {
  if (!uiIsEn() || !root) return () => {};
  trTree(root);
  const View = root.ownerDocument.defaultView;
  const mo = new View.MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === 'characterData') {
        if (r.target.nodeType === 3) { const v = trText(r.target.nodeValue); if (v !== r.target.nodeValue) r.target.nodeValue = v; }
      } else for (const n of r.addedNodes) {
        if (n.nodeType === 1 || n.nodeType === 3) trTree(n);
      }
    }
  });
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  return () => mo.disconnect();
}
/* ================================ /UI i18n ================================ */

/*
 * cps-ui-tweaks —— cpsAI 界面微调合集（B 组三插件合并）
 *
 * 模块（各自独立开关，互不影响；设置页按「侧栏 / 主区域」分组展示）：
 * 侧栏：collapse 会话列表「最近」分组折叠 · sidebarRatio 侧栏启动比例 ·
 *       spinnerGuard 隐藏左栏执行转圈 · treeRight 工作区文件树固定右侧栏
 * 主区域：tabGuard 标签点击防误拖（原 tab-click-guard）· tabActions 视图标签「⋯」按钮化
 *
 * 共享基础设施：
 *   - 一个 MutationObserver 统一调度各模块的 rescan（debounce 150ms）
 *   - 一个设置页分区渲染
 *   - 各模块实现 mount/dispatch/rescan/dispose 四个生命周期接口
 *
 * 保留各原插件的行为细节与修复过的坑（WeakSet 去重、onApplicationReady 二次读设置、
 * fiber 只读探测、openPanel 拦截放行显式 pos 等）。
 */

/* ================================ 模块 1：会话列表折叠 ================================ */

/** 「最近」分组在各语言下的标题 */
const HEADING_ALIASES = Object.freeze(['最近', 'Recent']);

const CollapseModule = {
  id: 'collapse',
  label: '会话列表折叠',
  DEFAULTS: Object.freeze({ enabled: true, label: '最近', collapsed: false }),
  ATTR: 'data-dsh-collapse',
  BLOCK_COLLAPSED: 'dsh-collapsed',
  SCAN_DELAY: 150,

  normalize(raw, fallback) {
    const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
      enabled: typeof d.enabled === 'boolean' ? d.enabled : fallback.enabled,
      label: typeof d.label === 'string' && d.label.trim() ? d.label.trim() : fallback.label,
      collapsed: typeof d.collapsed === 'boolean' ? d.collapsed : fallback.collapsed,
    };
  },

  /** 绑定模块运行时状态 */
  init(mod) {
    mod.timer = undefined;
    mod.clickHandler = undefined;
    mod.keyHandler = undefined;
    mod.handledEvents = new WeakSet();
  },

  scan(mod, plugin) {
    const doc = plugin.doc;
    if (!doc?.body) return;
    const blocks = doc.querySelectorAll('.xdb--SessionListBlock');
    for (const block of blocks) {
      const heading = block.querySelector('.xdb--SessionListHeading');
      if (!heading) continue;
      // 分组标题随应用语言变化（最近 / Recent）；内置别名 + 用户自定义文字任一命中即可
      if (!HEADING_ALIASES.includes(heading.textContent.trim()) && heading.textContent.trim() !== mod.settings.label) continue;
      const active = mod.settings.enabled;
      if (active) {
        if (!heading.hasAttribute(this.ATTR)) heading.setAttribute(this.ATTR, '');
        if (!heading.hasAttribute('role')) heading.setAttribute('role', 'button');
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '0');
      } else if (heading.hasAttribute(this.ATTR)) {
        heading.removeAttribute(this.ATTR);
        heading.removeAttribute('role');
        heading.removeAttribute('tabindex');
      }
      block.classList.toggle(this.BLOCK_COLLAPSED, active && mod.settings.collapsed);
      heading.setAttribute('aria-expanded', String(!(active && mod.settings.collapsed)));
    }
  },

  scheduleScan(mod, plugin) {
    if (mod.timer !== undefined) return;
    const view = plugin.doc?.defaultView ?? globalThis;
    mod.timer = view.setTimeout(() => {
      mod.timer = undefined;
      this.scan(mod, plugin);
    }, this.SCAN_DELAY);
  },

  toggle(mod, plugin) {
    mod.settings.collapsed = !mod.settings.collapsed;
    this.scan(mod, plugin);
    plugin.scheduleSave();
  },

  bindEvents(mod, plugin) {
    const doc = plugin.doc;
    if (!doc?.body) return;
    mod.clickHandler = (ev) => {
      if (mod.handledEvents.has(ev)) return;
      const h = ev.target?.closest?.('.xdb--SessionListHeading[data-dsh-collapse]');
      if (!h) return;
      mod.handledEvents.add(ev);
      ev.preventDefault();
      ev.stopPropagation();
      this.toggle(mod, plugin);
    };
    mod.keyHandler = (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      if (mod.handledEvents.has(ev)) return;
      const h = ev.target?.closest?.('.xdb--SessionListHeading[data-dsh-collapse]');
      if (!h) return;
      mod.handledEvents.add(ev);
      ev.preventDefault();
      ev.stopPropagation();
      this.toggle(mod, plugin);
    };
    doc.addEventListener('click', mod.clickHandler, true);
    doc.addEventListener('keydown', mod.keyHandler, true);
  },

  unbindEvents(mod, plugin) {
    const doc = plugin.doc;
    if (doc && mod.clickHandler) doc.removeEventListener('click', mod.clickHandler, true);
    if (doc && mod.keyHandler) doc.removeEventListener('keydown', mod.keyHandler, true);
    mod.clickHandler = undefined;
    mod.keyHandler = undefined;
    mod.handledEvents = new WeakSet();
  },

  dispose(mod, plugin) {
    const view = plugin.doc?.defaultView ?? globalThis;
    if (mod.timer !== undefined) {
      view.clearTimeout(mod.timer);
      mod.timer = undefined;
    }
    this.unbindEvents(mod, plugin);
  },

  renderSettings(mod, plugin, container, rerenderAll) {
    const doc = container.ownerDocument;
    const hint = doc.createElement('p');
    hint.textContent = '在会话列表的「最近」标题上点一下即可收起/展开，状态会记住。';
    hint.style.cssText = 'font-size:12px;opacity:.65;margin:0;';
    container.appendChild(hint);

    const toggleRow = doc.createElement('label');
    toggleRow.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.checked = mod.settings.enabled;
    box.addEventListener('change', () => {
      mod.settings.enabled = box.checked;
      this.scan(mod, plugin);
      if (box.checked) this.bindEvents(mod, plugin);
      else this.unbindEvents(mod, plugin);
      plugin.scheduleSave();
      rerenderAll();
    });
    const span = doc.createElement('span');
    span.textContent = '启用折叠按钮';
    toggleRow.append(box, span);
    container.appendChild(toggleRow);

    const stateRow = doc.createElement('div');
    stateRow.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:12px;';
    const stateText = doc.createElement('span');
    stateText.textContent = mod.settings.collapsed ? '当前：已收起' : '当前：展开';
    stateText.style.opacity = '0.7';
    const flip = doc.createElement('button');
    flip.type = 'button';
    flip.textContent = mod.settings.collapsed ? '展开' : '收起';
    flip.style.cssText =
      'padding:4px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--interactive-normal);color:var(--text-normal);cursor:pointer;font-size:12px;';
    flip.addEventListener('click', () => {
      this.toggle(mod, plugin);
      rerenderAll();
    });
    stateRow.append(stateText, flip);
    container.appendChild(stateRow);
  },
};

/* ================================ 模块 2：文件树右侧栏 ================================ */

const TreeRightModule = {
  id: 'treeRight',
  label: '工作区文件树右侧栏',
  VIEW_ID: 'workspace-file-tree',
  DEFAULTS: Object.freeze({ autoOpen: false, alwaysRight: true, delayMs: 1500 }),

  normalize(raw, fallback) {
    const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
      autoOpen: typeof d.autoOpen === 'boolean' ? d.autoOpen : fallback.autoOpen,
      alwaysRight: typeof d.alwaysRight === 'boolean' ? d.alwaysRight : fallback.alwaysRight,
      delayMs: typeof d.delayMs === 'number' && d.delayMs >= 0 ? d.delayMs : fallback.delayMs,
    };
  },

  init(mod) {
    mod.timer = undefined;
    mod.panelManagerRef = undefined;
    mod.originalOpenPanel = undefined;
  },

  /**
   * 在源头拦截：Components 的「浏览文件」调用无参数 openPanel()（默认主区域），
   * 之后 openView('workspace-file-tree')。
   * 代理 Panel：若目标视图是文件树，同步关掉主区域空 Leaf 换成右侧栏 Panel
   * —— 同一同步调用栈内完成，浏览器不会画出中间标签。
   */
  installInterceptor(mod, plugin) {
    if (mod.originalOpenPanel || !mod.settings.alwaysRight) return;
    let mgr;
    try {
      mgr = plugin.api.getService('obsidianPanelManager');
    } catch {
      return;
    }
    if (!mgr || typeof mgr.openPanel !== 'function') return;

    const original = mgr.openPanel;
    const self = this;

    function patchedOpenPanel(options) {
      const real = original.call(this, options);
      // 显式指定 pos 的请求（包括本模块自己）原样放行
      if (options && Object.prototype.hasOwnProperty.call(options, 'pos')) return real;
      if (!real || typeof real.openView !== 'function') return real;

      let used = false;
      const redirect = {
        async openView(viewId, props) {
          if (!used && viewId === self.VIEW_ID && mod.settings.alwaysRight) {
            used = true;
            try {
              real.close();
            } catch {
              /* ignore */
            }
            let target = mgr.getPanelsByViewId(self.VIEW_ID, 'right-split')[0];
            if (!target) {
              target = original.call(mgr, { mode: 'tab', pos: 'right-split' });
            }
            plugin.app?.workspace?.rightSplit?.expand?.();
            return target.openView(viewId, props);
          }
          used = true;
          return real.openView(viewId, props);
        },
      };

      return new Proxy(real, {
        get(obj, prop) {
          if (prop === 'openView') return redirect.openView;
          const value = Reflect.get(obj, prop);
          return typeof value === 'function' ? value.bind(obj) : value;
        },
      });
    }

    mgr.openPanel = patchedOpenPanel;
    mod.panelManagerRef = mgr;
    mod.originalOpenPanel = original;
  },

  restoreInterceptor(mod) {
    const mgr = mod.panelManagerRef;
    if (mgr && mod.originalOpenPanel) {
      try {
        mgr.openPanel = mod.originalOpenPanel;
      } catch {
        /* ignore */
      }
    }
    mod.panelManagerRef = undefined;
    mod.originalOpenPanel = undefined;
  },

  scheduleOpen(mod, plugin) {
    const view = globalThis;
    if (mod.timer !== undefined) view.clearTimeout(mod.timer);
    mod.timer = view.setTimeout(() => {
      mod.timer = undefined;
      void this.openInRightSidebar(mod, plugin);
    }, mod.settings.delayMs);
  },

  async openInRightSidebar(mod, plugin) {
    let mgr;
    try {
      mgr = plugin.api.getService('obsidianPanelManager');
    } catch {
      mgr = undefined;
    }
    if (!mgr) return { ok: false, reason: 'obsidianPanelManager 不可用' };
    const app = plugin.app;
    if (!app?.workspace) return { ok: false, reason: 'workspace 不可用' };

    // 右侧栏已有它就什么都不做：用户可能手动收起了右侧栏，别硬拽开
    const existing = mgr.getPanelsByViewId(this.VIEW_ID, 'right-split');
    if (existing.length > 0) return { ok: true, created: false };

    try {
      const panel = mgr.openPanel({ mode: 'tab', pos: 'right-split' });
      await panel.openView(this.VIEW_ID);
      try {
        app.workspace.rightSplit?.expand?.();
      } catch {
        /* ignore */
      }
      return { ok: true, created: true };
    } catch (e) {
      return { ok: false, reason: String(e?.message ?? e) };
    }
  },

  dispose(mod) {
    if (mod.timer !== undefined) {
      globalThis.clearTimeout(mod.timer);
      mod.timer = undefined;
    }
    this.restoreInterceptor(mod);
  },

  renderSettings(mod, plugin, container, rerenderAll) {
    const doc = container.ownerDocument;
    const hint = doc.createElement('p');
    hint.textContent = '默认不会自动打开。只有从菜单「浏览文件」打开时，才会直接落到右侧栏，不经过主区域跳转。';
    hint.style.cssText = 'font-size:12px;opacity:.65;margin:0;';
    container.appendChild(hint);

    const row = doc.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.checked = mod.settings.autoOpen;
    box.addEventListener('change', async () => {
      mod.settings.autoOpen = box.checked;
      await plugin.scheduleSave();
      if (box.checked) this.scheduleOpen(mod, plugin);
    });
    const span = doc.createElement('span');
    span.textContent = '启动时自动打开到右侧栏（默认关闭）';
    row.append(box, span);
    container.appendChild(row);

    const row2 = doc.createElement('label');
    row2.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
    const box2 = doc.createElement('input');
    box2.type = 'checkbox';
    box2.checked = mod.settings.alwaysRight;
    box2.addEventListener('change', async () => {
      mod.settings.alwaysRight = box2.checked;
      await plugin.scheduleSave();
      if (box2.checked) this.installInterceptor(mod, plugin);
      else this.restoreInterceptor(mod);
    });
    const span2 = doc.createElement('span');
    span2.textContent = '从菜单「浏览文件」打开时放到右侧栏';
    row2.append(box2, span2);
    container.appendChild(row2);

    const actions = doc.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px;align-items:center;';
    const openBtn = doc.createElement('button');
    openBtn.type = 'button';
    openBtn.textContent = '现在打开到右侧栏';
    openBtn.style.cssText =
      'padding:5px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--interactive-normal);color:var(--text-normal);cursor:pointer;font-size:12px;';
    const status = doc.createElement('span');
    status.style.cssText = 'font-size:12px;opacity:.7;';
    openBtn.addEventListener('click', async () => {
      openBtn.disabled = true;
      status.textContent = '打开中…';
      const r = await this.openInRightSidebar(mod, plugin);
      status.textContent = r.ok ? (r.created ? '已创建并打开' : '右侧栏已存在') : '失败：' + r.reason;
      openBtn.disabled = false;
    });
    actions.append(openBtn, status);
    container.appendChild(actions);
  },
};

/* ================================ 模块 3：视图标签动作 ================================ */

const TabActionsModule = {
  id: 'tabActions',
  label: '视图标签动作按钮',
  BAR_CLASS: 'view-tab-actions-bar',
  BUTTON_CLASS: 'view-tab-actions-toggle',
  STATE_ATTRIBUTE: 'data-view-tab-actions',
  EMPTY_ATTRIBUTE: 'data-view-tab-actions-empty',
  OPEN: 'open',
  CLOSED: 'closed',
  /** Components 数据库视图 / 组件标签页的标签条 */
  BAR_SELECTOR: '.components--XdbTabHeader, .components--TabLayoutListWrapper',
  /** 标签条上的动作菜单（视图选择器、搜索、过滤、排序等） */
  ACTION_SELECTOR: '.components--XdbTabActions, .components--GlobalTabMenuContainer',
  /** 可横向滚动的标签条 */
  STRIP_SELECTOR: '.components--XdbTabList, .components--TabLayoutList',
  /** 弹层与菜单（在标签条外渲染的）——点击它们不能关闭面板 */
  FLOATING_SELECTOR: [
    '[class*="Popover"]',
    '[class*="popper"]',
    '[data-radix-popper-content-wrapper]',
    '[role="dialog"]',
    '[role="menu"]',
    '[role="listbox"]',
    '.menu',
    '.xdb--SelectContent',
  ].join(', '),

  DEFAULTS: Object.freeze({ enabled: true }),

  normalize(raw, fallback) {
    const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
      enabled: typeof d.enabled === 'boolean' ? d.enabled : fallback.enabled,
    };
  },

  init(mod) {
    mod.timer = undefined;
    mod.observer = undefined;
    mod.bars = new Map();
    mod.onWheel = undefined;
    mod.onPointerDown = undefined;
    mod.onKeyDown = undefined;
    mod.onResize = undefined;
    mod.win = undefined;
  },

  attach(mod, plugin) {
    const doc = plugin.doc;
    if (!doc?.body) return;
    mod.win = doc.defaultView;
    const asElement = (t) => (t && typeof t.closest === 'function' ? t : undefined);

    mod.onWheel = (event) => {
      if (event.defaultPrevented || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
      const strip = asElement(event.target)?.closest(this.STRIP_SELECTOR);
      if (!strip) return;
      if (strip.scrollWidth - strip.clientWidth < 2) return;
      if (!event.deltaY) return;
      strip.scrollLeft += event.deltaY;
      event.preventDefault();
    };
    doc.addEventListener('wheel', mod.onWheel, { capture: true, passive: false });

    mod.onPointerDown = (event) => {
      const target = asElement(event.target);
      if (!target) return;
      if (target.closest(`.${this.BUTTON_CLASS}`)) return;
      const openBar = target.closest(`.${this.BAR_CLASS}[${this.STATE_ATTRIBUTE}="${this.OPEN}"]`);
      if (openBar) {
        if (openBar.querySelector(this.ACTION_SELECTOR)?.contains(target)) return;
        this.closeAllBars(mod);
        return;
      }
      if (target.closest(this.FLOATING_SELECTOR)) return;
      this.closeAllBars(mod);
    };
    doc.addEventListener('pointerdown', mod.onPointerDown, true);

    mod.onKeyDown = (event) => {
      if (event.key === 'Escape') this.closeAllBars(mod);
    };
    doc.addEventListener('keydown', mod.onKeyDown, true);

    mod.onResize = () => this.scheduleSync(mod);
    mod.win?.addEventListener('resize', mod.onResize);

    this.sync(mod);
  },

  detachEvents(mod, plugin) {
    const doc = plugin.doc;
    if (!doc) return;
    doc.removeEventListener('wheel', mod.onWheel, { capture: true });
    doc.removeEventListener('pointerdown', mod.onPointerDown, true);
    doc.removeEventListener('keydown', mod.onKeyDown, true);
    mod.win?.removeEventListener('resize', mod.onResize);
    mod.onWheel = undefined;
    mod.onPointerDown = undefined;
    mod.onKeyDown = undefined;
    mod.onResize = undefined;
    mod.win = undefined;
  },

  scheduleSync(mod) {
    if (mod.timer !== undefined) clearTimeout(mod.timer);
    mod.timer = setTimeout(() => {
      mod.timer = undefined;
      this.sync(mod);
    }, 200);
  },

  sync(mod) {
    const doc = mod.doc ?? undefined;
    const ownerDoc = mod.win?.document;
    if (!ownerDoc?.body) return;
    const found = new Set();
    for (const bar of ownerDoc.querySelectorAll(this.BAR_SELECTOR)) {
      if (!bar.isConnected) continue;
      if (bar.getAttribute('data-orientation') === 'vertical') continue;
      found.add(bar);
    }
    for (const bar of [...mod.bars.keys()]) {
      if (!found.has(bar)) this.releaseBar(mod, bar);
    }
    for (const bar of found) this.ensureBar(mod, bar);
  },

  ensureBar(mod, bar) {
    let state = mod.bars.get(bar);
    if (!state) {
      bar.classList.add(this.BAR_CLASS);
      if (!bar.hasAttribute(this.STATE_ATTRIBUTE)) bar.setAttribute(this.STATE_ATTRIBUTE, this.CLOSED);
      state = { button: this.createButton(mod, bar) };
      mod.bars.set(bar, state);
    } else if (!state.button.isConnected || state.button.parentElement !== bar) {
      if (!state.button.isConnected) state.button = this.createButton(mod, bar);
      else bar.append(state.button);
    }
    const hasActions = bar.querySelector(this.ACTION_SELECTOR) !== null;
    if (!hasActions) {
      if (bar.getAttribute(this.STATE_ATTRIBUTE) === this.OPEN) this.closeBar(mod, bar);
      bar.setAttribute(this.EMPTY_ATTRIBUTE, 'true');
    } else {
      bar.removeAttribute(this.EMPTY_ATTRIBUTE);
    }
    state.button.setAttribute('aria-expanded', bar.getAttribute(this.STATE_ATTRIBUTE) === this.OPEN ? 'true' : 'false');
  },

  createButton(mod, bar) {
    const doc = bar.ownerDocument;
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = this.BUTTON_CLASS;
    button.setAttribute('aria-label', '视图操作');
    button.setAttribute('title', '视图操作');
    button.setAttribute('aria-expanded', 'false');
    button.textContent = '⋯';
    const self = this;
    const onClick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (bar.getAttribute(self.STATE_ATTRIBUTE) === self.OPEN) self.closeBar(mod, bar);
      else self.openBar(mod, bar);
    };
    const onPointerDown = (event) => event.stopPropagation();
    button.addEventListener('click', onClick);
    button.addEventListener('pointerdown', onPointerDown);
    button._cpsTweaksHandlers = { onClick, onPointerDown };
    bar.append(button);
    return button;
  },

  openBar(mod, bar) {
    const state = mod.bars.get(bar);
    if (!state) return;
    if (!bar.querySelector(this.ACTION_SELECTOR)) return;
    for (const other of mod.bars.keys()) {
      if (other !== bar) this.closeBar(mod, other);
    }
    bar.setAttribute(this.STATE_ATTRIBUTE, this.OPEN);
    state.button.setAttribute('aria-expanded', 'true');
    bar.querySelector(this.ACTION_SELECTOR)?.querySelector('button, [tabindex]')?.focus?.({ preventScroll: true });
  },

  closeBar(mod, bar) {
    if (bar.getAttribute(this.STATE_ATTRIBUTE) !== this.OPEN) return;
    bar.setAttribute(this.STATE_ATTRIBUTE, this.CLOSED);
    mod.bars.get(bar)?.button.setAttribute('aria-expanded', 'false');
  },

  closeAllBars(mod) {
    for (const bar of mod.bars.keys()) this.closeBar(mod, bar);
  },

  releaseBar(mod, bar) {
    const state = mod.bars.get(bar);
    if (state) {
      const handlers = state.button._cpsTweaksHandlers;
      if (handlers) {
        state.button.removeEventListener('click', handlers.onClick);
        state.button.removeEventListener('pointerdown', handlers.onPointerDown);
      }
      state.button.remove();
      mod.bars.delete(bar);
    }
    bar.classList.remove(this.BAR_CLASS);
    bar.removeAttribute(this.STATE_ATTRIBUTE);
    bar.removeAttribute(this.EMPTY_ATTRIBUTE);
  },

  dispose(mod) {
    mod.observer?.disconnect?.();
    mod.observer = undefined;
    if (mod.timer !== undefined) {
      clearTimeout(mod.timer);
      mod.timer = undefined;
    }
    for (const bar of [...mod.bars.keys()]) this.releaseBar(mod, bar);
    mod.bars.clear();
  },

  renderSettings(mod, plugin, container, rerenderAll) {
    const doc = container.ownerDocument;
    const hint = doc.createElement('p');
    hint.textContent = '数据库视图标签条的「⋯」菜单改为按钮打开（浮层），不再挤占标签宽度；滚轮可横向滚动标签条。';
    hint.style.cssText = 'font-size:12px;opacity:.65;margin:0;';
    container.appendChild(hint);

    const row = doc.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.checked = mod.settings.enabled;
    box.addEventListener('change', () => {
      mod.settings.enabled = box.checked;
      plugin.scheduleSave();
      if (box.checked) {
        mod.doc = plugin.doc;
        this.attach(mod, plugin);
      } else {
        this.detachEvents(mod, plugin);
        this.dispose(mod);
      }
      rerenderAll();
    });
    const span = doc.createElement('span');
    span.textContent = '启用视图标签动作按钮';
    row.append(box, span);
    container.appendChild(row);
  },
};

/* ================================ 模块 4：侧栏启动比例 ================================ */

const SidebarRatioModule = {
  id: 'sidebarRatio',
  label: '侧栏启动比例',
  DEFAULTS: Object.freeze({
    enabled: true,
    leftPct: 14.3,   // 左栏 / 窗口宽（%）
    rightPct: 19.5,  // 右栏 / 窗口宽（%）
    minPx: 160,      // 比例算出的宽度下限
    maxPct: 35,      // 比例算出的宽度上限（占窗口）
  }),

  normalize(raw, fallback) {
    const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const num = (v, def, min, max) =>
      typeof v === 'number' && v >= min && v <= max ? v : def;
    return {
      enabled: typeof d.enabled === 'boolean' ? d.enabled : fallback.enabled,
      leftPct: num(d.leftPct, fallback.leftPct, 5, 45),
      rightPct: num(d.rightPct, fallback.rightPct, 5, 45),
      minPx: num(d.minPx, fallback.minPx, 100, 400),
      maxPct: num(d.maxPct, fallback.maxPct, 15, 60),
    };
  },

  init(mod) {
    mod.applied = false;
    mod.layoutRef = undefined;
    mod.applyTimer = undefined;
    mod.pendingApply = false;
  },

  /**
   * 应用比例（插件启动后 / 用户手动触发时调用一次）。
   * 只在「本次启动还没套用」时介入；之后用户拖动完全自由，不写 workspace.json，
   * 每次新窗口打开时按当前设置的比例重新就位。
   */
  /**
   * 清除旧版本（≤1.1.0）写在侧栏容器上的 inline flex-basis 残留。
   * 原生拖拽只写 width，flex-basis 残留会钉死宽度（详见 apply 内注释）。幂等、开销可忽略。
   */
  clearLegacy(mod, plugin) {
    const ws = plugin.app?.workspace;
    for (const split of [ws?.leftSplit, ws?.rightSplit]) {
      const el = split?.containerEl;
      if (el && el.style.flexBasis) el.style.flexBasis = '';
    }
  },

  apply(mod, plugin, force = false) {
    const ws = plugin.app?.workspace;
    if (!ws) return;
    this.clearLegacy(mod, plugin);
    if (mod.applied && !force) return;
    const winW = ws.containerEl?.ownerDocument?.defaultView?.innerWidth;
    if (!winW || winW < 400) return; // 布局未就绪，等下一轮

    const targetPx = (pct) => {
      const min = mod.settings.minPx;
      const max = winW * (mod.settings.maxPct / 100);
      return Math.round(Math.min(Math.max(winW * (pct / 100), min), max));
    };

    const setIfOpen = (split, pct) => {
      if (!split || split.collapsed) return false;
      const el = split.containerEl;
      if (!el) return false;
      const target = targetPx(pct);
      const cur = el.getBoundingClientRect().width;
      if (Math.abs(cur - target) < 2) return false;
      // 只写 width —— 走 Obsidian 原生拖拽同一条通道（SidedockContainer.setSize 内部
      // 就是 containerEl.style.width）。绝不能写 flex-basis：左栏是 flex 行容器的主轴
      // 子项（.workspace-split.mod-horizontal 方向 column），flex-basis 优先级高于 width，
      // 残留后原生拖拽（只写 width）再也改不动宽度，拖远一点还会误触折叠
      // （2026-12-24 踩坑，实锤于 app.js setSize/setDimension 源码）。
      // 不写 workspace.json —— 拖动后 Obsidian 自己存 px，插件只在启动时套比例。
      try {
        split.setSize(target);
      } catch {
        el.style.width = target + 'px';
      }
      return true;
    };

    let changed = false;
    changed = setIfOpen(ws.leftSplit, mod.settings.leftPct) || changed;
    changed = setIfOpen(ws.rightSplit, mod.settings.rightPct) || changed;

    // 校验：达标才算完成；否则布局可能仍在恢复，由 layout-change 驱动重试
    let ok = true;
    const check = (split, pct) => {
      if (!split || split.collapsed) return;
      const target = targetPx(pct);
      const cur = split.containerEl?.getBoundingClientRect().width ?? 0;
      if (Math.abs(cur - target) > 4) ok = false;
    };
    check(ws.leftSplit, mod.settings.leftPct);
    check(ws.rightSplit, mod.settings.rightPct);

    if (ok) {
      mod.applied = true;
      if (mod.layoutRef) {
        try { mod.layoutRef(); } catch { /* ignore */ }
        mod.layoutRef = undefined;
      }
    } else if (changed) {
      mod.pendingApply = true;
    }
  },

  /** 顶层启动流程调用：安排首次应用 + layout-change 兜底 */
  scheduleApply(mod, plugin, delay = 1200) {
    const view = globalThis;
    if (mod.applyTimer !== undefined) view.clearTimeout(mod.applyTimer);
    mod.applyTimer = view.setTimeout(() => {
      mod.applyTimer = undefined;
      this.apply(mod, plugin);
    }, delay);
    // 兜底：布局恢复时序不定，layout-change 里补试（直到成功）
    const ws = plugin.app?.workspace;
    if (ws?.on && !mod.layoutRef) {
      try {
        mod.layoutRef = ws.on('layout-change', () => {
          if (mod.applied) return;
          this.apply(mod, plugin);
        });
      } catch {
        mod.layoutRef = undefined;
      }
    }
  },

  /** layout-change 时若还有未完成的套用，重试（供插件 rescanAll 调用） */
  rescan(mod, plugin) {
    if (mod.pendingApply && !mod.applied) {
      this.apply(mod, plugin);
    }
  },

  dispose(mod, plugin) {
    const view = globalThis;
    if (mod.applyTimer !== undefined) {
      view.clearTimeout(mod.applyTimer);
      mod.applyTimer = undefined;
    }
    try {
      mod.layoutRef?.();
    } catch { /* ignore */ }
    mod.layoutRef = undefined;
    mod.pendingApply = false;
  },

  renderSettings(mod, plugin, container, rerenderAll) {
    const doc = container.ownerDocument;
    const hint = doc.createElement('p');
    hint.textContent =
      '启动时按窗口宽度比例恢复侧栏（替代固定像素，适配不同尺寸窗口）。之后拖动侧栏仍自由，只在重新打开时套用比例。比例值可自定义。';
    hint.style.cssText = 'font-size:12px;opacity:.65;margin:0;';
    container.appendChild(hint);

    const mkToggle = () => {
      const row = doc.createElement('label');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
      const box = doc.createElement('input');
      box.type = 'checkbox';
      box.checked = mod.settings.enabled;
      box.addEventListener('change', () => {
        mod.settings.enabled = box.checked;
        plugin.scheduleSave();
        rerenderAll();
      });
      const span = doc.createElement('span');
      span.textContent = '启动时按比例恢复侧栏宽度';
      row.append(box, span);
      container.appendChild(row);
    };
    mkToggle();

    const mkNum = (key, label, min, max, step, suffix) => {
      const row = doc.createElement('label');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;';
      const num = doc.createElement('input');
      num.type = 'number';
      num.min = String(min);
      num.max = String(max);
      num.step = String(step);
      num.value = String(mod.settings[key]);
      num.style.cssText = 'width:64px;padding:2px 6px;';
      num.addEventListener('change', () => {
        const v = Number(num.value);
        if (Number.isFinite(v) && v >= min && v <= max) {
          mod.settings[key] = v;
          plugin.scheduleSave();
          // 立即应用新比例（仅当模块启用且已套用过——让用户所见即所得）
          if (mod.settings.enabled) {
            this.apply(mod, plugin, true);
          }
        }
        num.value = String(mod.settings[key]);
      });
      const span = doc.createElement('span');
      span.textContent = label + (suffix ?? '');
      row.append(num, span);
      container.appendChild(row);
    };

    mkNum('leftPct', '左栏宽度占窗口', 5, 45, 0.5, '%');
    mkNum('rightPct', '右栏宽度占窗口', 5, 45, 0.5, '%');
    mkNum('minPx', '最小宽度', 100, 400, 10, 'px');
    mkNum('maxPct', '最大宽度占窗口', 15, 60, 1, '%');

    const applyBtn = doc.createElement('button');
    applyBtn.type = 'button';
    applyBtn.textContent = '立即按当前设置应用';
    applyBtn.style.cssText =
      'padding:5px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--interactive-normal);color:var(--text-normal);cursor:pointer;font-size:12px;width:fit-content;';
    applyBtn.addEventListener('click', () => {
      this.apply(mod, plugin, true);
    });
    container.appendChild(applyBtn);
  },
};

/* ============================ 模块 5：执行动画隐藏 ============================ */

const SpinnerGuardModule = {
  id: 'spinnerGuard',
  label: '执行动画隐藏（防侧栏闪烁）',
  DEFAULTS: Object.freeze({
    enabled: true,
  }),

  normalize(raw, fallback) {
    const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
      enabled: typeof d.enabled === 'boolean' ? d.enabled : fallback.enabled,
    };
  },

  init(mod) {},

  /**
   * 背景：macOS 原生 vibrancy 透明窗口上，玻璃上方的持续动画会周期性触发整列
   * 闪屏。2026-12-25 实验矩阵：暂停→不闪；步进降频→闪但变慢；相位同步→仍闪；
   * ≤1 个动画→从不闪（701 帧监测零异常）。结论：玻璃上方只要持续动画就有风险，
   * 唯一彻底解是取消动画本身。经用户决定：隐藏左栏全部执行 spinner（「执行中」
   * 文字保留，状态可辨），系统模糊保持不动。
   * 实现：body 开关类 + CSS 隐藏，对后续新渲染的 spinner 天然生效，无需逐个标记。
   */
  scan(mod, plugin) {
    const doc = plugin.ensureDocument();
    // 清理 v1.2.0 看门狗可能残留的逐元素标记
    doc?.querySelectorAll?.('.xdb--Spinner.dsh-spinner-held').forEach((sp) =>
      sp.classList.remove('dsh-spinner-held')
    );
    if (mod.settings.enabled) doc?.body?.classList.add('dsh-spinner-hide');
  },

  /** 停用/卸载时移除开关类，动画恢复 */
  releaseAll(mod, plugin) {
    const doc = plugin.ensureDocument();
    doc?.body?.classList.remove('dsh-spinner-hide');
  },

  dispose(mod, plugin) {
    this.releaseAll(mod, plugin);
  },

  renderSettings(mod, plugin, container, rerenderAll) {
    const doc = container.ownerDocument;
    const hint = doc.createElement('p');
    hint.textContent =
      'macOS 透明窗口上，左栏玻璃上方的执行转圈动画会周期性触发整列闪屏（实验：暂停→不闪，降频→变慢，同步→仍闪）。这里直接隐藏转圈动画，「执行中」文字保留，系统模糊不受影响。';
    hint.style.cssText = 'font-size:12px;opacity:.65;margin:0;';
    container.appendChild(hint);

    const row = doc.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.checked = mod.settings.enabled;
    box.addEventListener('change', () => {
      mod.settings.enabled = box.checked;
      plugin.scheduleSave();
      if (box.checked) this.scan(mod, plugin);
      else this.releaseAll(mod, plugin);
      rerenderAll();
    });
    const span = doc.createElement('span');
    span.textContent = '隐藏左栏执行转圈动画（防闪烁）';
    row.append(box, span);
    container.appendChild(row);
  },
};

/* ================================ 模块 6：标签点击防误拖（原 tab-click-guard） ================================ */

/*
 * 修复「点标签被识别成拖拽」，拖拽能力 100% 保留。
 *
 * 根源：标签头 draggable=true，Chromium 从按下起移动 ~5px 就启动拖拽会话，
 * 会话启动后 click 被抑制 → 切换失败。阈值是浏览器内置的，改不了。
 *
 * 方案：什么都不拦，只补 click。
 * - pointerdown/pointermove 只记录按压轨迹
 * - pointerup 时总位移 < 阈值 → 这是"点击"：浏览器多半吞掉了 click，手动补发一次
 * - 位移 ≥ 阈值 → 真拖拽，完全不干预
 *
 * 否定过的方案（教训）：
 * - preventDefault 小位移 dragstart：Chromium 对一次按压只做一次拖拽评估，取消后无法再拖
 * - stopPropagation：掐断到标签元素的事件路径 → 彻底拖不动
 */

const TAB_HEADER_SELECTOR = '.workspace .mod-root .workspace-tab-header';

const TabGuardModule = {
  id: 'tabGuard',
  label: '标签点击防误拖',
  DEFAULTS: Object.freeze({ enabled: true, thresholdPx: 10 }),

  normalize(raw, fallback) {
    const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const t = typeof d.thresholdPx === 'number' ? d.thresholdPx : fallback.thresholdPx;
    return {
      enabled: typeof d.enabled === 'boolean' ? d.enabled : fallback.enabled,
      thresholdPx: Math.min(50, Math.max(1, Math.round(t))),
    };
  },

  init(mod) {
    mod.doc = undefined;
    mod.lastPress = undefined;
    mod.onDown = undefined;
    mod.onMove = undefined;
    mod.onUp = undefined;
  },

  attach(mod, plugin) {
    if (mod.doc) return;
    const doc = plugin.ensureDocument();
    if (!doc?.body) return;
    mod.doc = doc;

    mod.onDown = (event) => {
      if (event.button !== 0) return;
      const target = event.target;
      if (!target || typeof target.closest !== 'function') return;
      const header = target.closest(TAB_HEADER_SELECTOR);
      if (!header || !header.isConnected) return;
      mod.lastPress = {
        header,
        downX: event.clientX,
        downY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
      };
    };

    mod.onMove = (event) => {
      if (mod.lastPress) {
        mod.lastPress.lastX = event.clientX;
        mod.lastPress.lastY = event.clientY;
      }
    };

    mod.onUp = (event) => {
      const press = mod.lastPress;
      mod.lastPress = undefined;
      if (!press || !press.header.isConnected) return;
      const dx = press.lastX - press.downX;
      const dy = press.lastY - press.downY;
      const th = mod.settings.thresholdPx;
      if (dx * dx + dy * dy >= th * th) return; // 真拖拽，不干预

      const target = event.target;
      const stillOnHeader =
        target && typeof target.closest === 'function' && target.closest(TAB_HEADER_SELECTOR) === press.header;
      if (!stillOnHeader) return;

      // click 通常在 pointerup 之后派发；等浏览器先走，没来再补
      const doc2 = press.header.ownerDocument;
      let clickSeen = false;
      const spy = () => { clickSeen = true; };
      doc2.addEventListener('click', spy, { capture: true, once: true });
      queueMicrotask(() => {
        doc2.removeEventListener('click', spy, { capture: true });
        if (clickSeen || !press.header.isConnected) return;
        try {
          press.header.dispatchEvent(new MouseEvent('click', {
            bubbles: true, cancelable: true, view: doc2.defaultView, button: 0, detail: 1,
          }));
        } catch { /* ignore */ }
      });
    };

    doc.addEventListener('pointerdown', mod.onDown, true);
    doc.addEventListener('pointermove', mod.onMove, true);
    doc.addEventListener('pointerup', mod.onUp, true);
    doc.addEventListener('pointercancel', mod.onUp, true);
  },

  detach(mod) {
    const doc = mod.doc;
    mod.doc = undefined;
    mod.lastPress = undefined;
    if (!doc) return;
    doc.removeEventListener('pointerdown', mod.onDown, true);
    doc.removeEventListener('pointermove', mod.onMove, true);
    doc.removeEventListener('pointerup', mod.onUp, true);
    doc.removeEventListener('pointercancel', mod.onUp, true);
    mod.onDown = mod.onMove = mod.onUp = undefined;
  },

  dispose(mod) {
    this.detach(mod);
  },

  renderSettings(mod, plugin, container, rerenderAll) {
    const doc = container.ownerDocument;
    const hint = doc.createElement('p');
    hint.textContent =
      '点击标签时轻微移动鼠标不再被当成拖拽（切换失败）；拖拽重排完整保留。按住 Alt 仍可拖拽。';
    hint.style.cssText = 'font-size:12px;opacity:.65;margin:0;';
    container.appendChild(hint);

    const row = doc.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.checked = mod.settings.enabled;
    box.addEventListener('change', () => {
      mod.settings.enabled = box.checked;
      plugin.scheduleSave();
      if (box.checked) this.attach(mod, plugin);
      else this.detach(mod);
      rerenderAll();
    });
    const span = doc.createElement('span');
    span.textContent = '启用（点击标签防误拖）';
    row.append(box, span);
    container.appendChild(row);

    const row2 = doc.createElement('label');
    row2.style.cssText = 'display:flex;align-items:center;gap:8px;';
    const num = doc.createElement('input');
    num.type = 'number';
    num.min = '1';
    num.max = '50';
    num.step = '1';
    num.value = String(mod.settings.thresholdPx);
    num.style.cssText = 'width:64px;padding:2px 6px;';
    num.addEventListener('change', () => {
      const v = this.normalize({ ...mod.settings, thresholdPx: Number(num.value) }, this.DEFAULTS);
      mod.settings.thresholdPx = v.thresholdPx;
      num.value = String(v.thresholdPx);
      plugin.scheduleSave();
    });
    const span2 = doc.createElement('span');
    span2.textContent = '拖拽判定阈值（px，默认 10；Obsidian 原生约 5）';
    row2.append(num, span2);
    container.appendChild(row2);
  },
};

/* ================================ 插件主体 ================================ */

const DEFAULTS = Object.freeze({
  collapse: CollapseModule.DEFAULTS,
  treeRight: TreeRightModule.DEFAULTS,
  tabActions: TabActionsModule.DEFAULTS,
  sidebarRatio: SidebarRatioModule.DEFAULTS,
  spinnerGuard: SpinnerGuardModule.DEFAULTS,
  tabGuard: TabGuardModule.DEFAULTS,
});

function normalizeAll(raw) {
  const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    collapse: CollapseModule.normalize(d.collapse, DEFAULTS.collapse),
    treeRight: TreeRightModule.normalize(d.treeRight, DEFAULTS.treeRight),
    tabActions: TabActionsModule.normalize(d.tabActions, DEFAULTS.tabActions),
    sidebarRatio: SidebarRatioModule.normalize(d.sidebarRatio, DEFAULTS.sidebarRatio),
    spinnerGuard: SpinnerGuardModule.normalize(d.spinnerGuard, DEFAULTS.spinnerGuard),
    tabGuard: TabGuardModule.normalize(d.tabGuard, DEFAULTS.tabGuard),
  };
}

// 顺序只决定设置页的展示顺序（各处遍历都与顺序无关）。
// 按界面区域分组：侧栏（左栏 → 左右栏 → 右栏）→ 主区域（标签页 → 标签页内内容）
const MODULE_DEFS = [
  { key: 'collapse', def: CollapseModule, hasRescan: true, group: '侧栏' },
  { key: 'sidebarRatio', def: SidebarRatioModule, hasRescan: true, group: '侧栏' },
  { key: 'spinnerGuard', def: SpinnerGuardModule, hasRescan: true, group: '侧栏' },
  { key: 'treeRight', def: TreeRightModule, hasRescan: false, group: '侧栏' },
  { key: 'tabGuard', def: TabGuardModule, hasRescan: false, group: '主区域' },
  { key: 'tabActions', def: TabActionsModule, hasRescan: true, group: '主区域' },
];

exports.default = class CpsUiTweaksPlugin extends Plugin {
  constructor(...args) {
    super(...args);
    this.settings = normalizeAll(undefined);
    this.appRef = undefined;
    this.doc = undefined;
    this.observer = undefined;
    this.observerTimer = undefined;
    this.settingsContainer = undefined;
    // 模块运行时状态
    this.mods = {};
    for (const { key, def } of MODULE_DEFS) {
      const mod = { settings: { ...def.DEFAULTS }, def, key };
      def.init(mod);
      mod.settings = { ...this.settings[key] };
      this.mods[key] = mod;
    }
  }

  get app() {
    if (!this.appRef) {
      try {
        this.appRef = this.api.getService('obsidianApp');
      } catch {
        this.appRef = undefined;
      }
    }
    return this.appRef;
  }

  ensureDocument() {
    if (this.doc?.body) return this.doc;
    const container = this.app?.workspace?.containerEl;
    const doc = container?.ownerDocument ?? globalThis.document;
    this.doc = doc?.body ? doc : undefined;
    return this.doc;
  }

  async onResolving() {
    await this.reloadSettings();
    this.mountSettings();
  }

  async onApplicationReady() {
    // onResolving 阶段可能读到旧数据，这里再读一次兜底（原 session-list-collapse 的坑）
    await this.reloadSettings();
    this.syncModuleSettings();
    this.ensureDocument();

    for (const { key, def } of MODULE_DEFS) {
      const mod = this.mods[key];
      if (key === 'tabActions') {
        if (mod.settings.enabled) {
          mod.doc = this.doc;
          def.attach.call(def, mod, this);
        }
      } else if (key === 'treeRight') {
        def.installInterceptor(mod, this);
        if (mod.settings.autoOpen) def.scheduleOpen(mod, this);
      } else if (key === 'collapse') {
        if (mod.settings.enabled) def.bindEvents.call(def, mod, this);
      } else if (key === 'sidebarRatio') {
        if (mod.settings.enabled) def.scheduleApply(mod, this);
      } else if (key === 'tabGuard') {
        if (mod.settings.enabled) def.attach(mod, this);
      }
    }

    this.observe();
    this.rescanAll();
  }

  /** 把顶层 settings 分发到各模块（reloadSettings 后调用） */
  syncModuleSettings() {
    for (const { key } of MODULE_DEFS) {
      this.mods[key].settings = { ...this.settings[key] };
    }
  }

  async reloadSettings() {
    try {
      this.settings = normalizeAll(await this.api.readData());
    } catch {
      /* 读取失败保持当前值 */
    }
    this.syncModuleSettings();
  }

  scheduleSave() {
    // 从模块 settings 收敛回顶层再写盘
    for (const { key } of MODULE_DEFS) {
      this.settings[key] = { ...this.mods[key].settings };
    }
    void this.api.writeData(this.settings).catch(() => {});
  }

  /* ---- 统一 observer：一次监听服务所有 DOM 模块 ---- */

  observe() {
    const doc = this.ensureDocument();
    if (!doc?.body) return;
    if (this.observer) return;
    this.observer = new (doc.defaultView?.MutationObserver ?? globalThis.MutationObserver)(() => {
      if (this.observerTimer !== undefined) return;
      const view = doc.defaultView ?? globalThis;
      this.observerTimer = view.setTimeout(() => {
        this.observerTimer = undefined;
        this.rescanAll();
      }, CollapseModule.SCAN_DELAY);
    });
    this.observer.observe(doc.body, { childList: true, subtree: true });
  }

  disconnectObserver() {
    if (this.observerTimer !== undefined) {
      (this.doc?.defaultView ?? globalThis).clearTimeout(this.observerTimer);
      this.observerTimer = undefined;
    }
    this.observer?.disconnect();
    this.observer = undefined;
  }

  rescanAll() {
    for (const { key, def, hasRescan } of MODULE_DEFS) {
      const mod = this.mods[key];
      if (!hasRescan || !mod.settings.enabled) continue;
      try {
        if (key === 'collapse') def.scan.call(def, mod, this);
        else if (key === 'tabActions') def.sync.call(def, mod);
        else if (key === 'sidebarRatio') def.rescan.call(def, mod, this);
        else if (key === 'spinnerGuard') def.scan.call(def, mod, this);
      } catch {
        /* 单模块失败不影响其它 */
      }
    }
  }

  /* ---- 设置页 ---- */

  mountSettings() {
    const plugin = this;
    // Components 新版 API：setSettingsView 已移除，改为注册到设置面板（外部插件分组）。
    // 返回的释放函数由框架在插件卸载时自动调用；这里保存只为重复挂载时先释放旧的。
    this.settingsRelease?.();
    this.settingsRelease = this.api.settingsPanel.registerItem({
      groupId: 'external-plugins',
      renderer: class {
        mount(container) {
          this.container = container;
          plugin.renderSettings(container);
        }
        unmount() {
          try {
            if (this.container) this.container.textContent = '';
          } catch {
            /* ignore */
          }
          plugin.settingsContainer = undefined;
        }
      },
    });;
  }

  renderSettings(container) {
    const doc = container.ownerDocument;
    this.settingsContainer = container;
    container.textContent = '';

    const title = doc.createElement('p');
    title.textContent = 'cpsAI 界面微调合集 —— 各功能独立开关与自定义参数';
    title.style.cssText = 'font-size:12px;opacity:.65;margin:0 0 4px;';
    container.appendChild(title);

    const sectionStyle = 'border-top:1px solid var(--background-modifier-border);padding-top:10px;margin-top:10px;';
    let first = true;
    let lastGroup = undefined;

    for (const { key, def, hasRescan, group } of MODULE_DEFS) {
      const mod = this.mods[key];
      if (group !== lastGroup) {
        const gh = doc.createElement('p');
        gh.textContent = group;
        gh.style.cssText = first
          ? 'font-size:15px;font-weight:700;letter-spacing:.04em;opacity:.9;margin:8px 0 2px;'
          : 'font-size:15px;font-weight:700;letter-spacing:.04em;opacity:.9;margin:16px 0 2px;border-top:1px solid var(--background-modifier-border);padding-top:14px;';
        lastGroup = group;
        container.appendChild(gh);
        first = false;
      }
      const section = doc.createElement('div');
      section.style.cssText = 'padding:4px 0;';

      const head = doc.createElement('p');
      head.textContent = def.label;
      head.style.cssText = 'font-size:13px;font-weight:600;margin:0 0 6px;';
      section.appendChild(head);

      const body = doc.createElement('div');
      body.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
      section.appendChild(body);

      def.renderSettings.call(
        def,
        mod,
        this,
        body,
        () => this.renderSettings(container)
      );

      // 禁用模块时给出视觉提示并停止其 DOM 活动
      if (!mod.settings.enabled && hasRescan) {
        const note = doc.createElement('p');
        note.textContent = '（已停用）';
        note.style.cssText = 'font-size:11px;opacity:.5;margin:4px 0 0;';
        section.appendChild(note);
      }

      container.appendChild(section);
    }
  
    // 界面本地化：渲染后翻译并持续监听变化
    this.trRelease?.();
    this.trRelease = trObserve(container);
}

  onDisposing() {
    this.disconnectObserver();
    for (const { key, def } of MODULE_DEFS) {
      try {
        if (key === 'tabActions') {
          def.detachEvents(this.mods[key], this);
          def.dispose(this.mods[key]);
        } else {
          def.dispose(this.mods[key], this);
        }
      } catch {
        /* 单模块清理失败不影响其它 */
      }
    }
    this.settingsContainer = undefined;
    this.doc = undefined;
    this.appRef = undefined;
  }
};
