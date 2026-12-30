const { Plugin } = require('@obsidian-components/ai-api');

/* ================================ UI i18n（中文为源语言；非中文环境显示英文） ================================ */
/* 生成自 scripts/i18n_dicts.py（scripts/build_i18n.py 注入），勿手改本段 */
const UI_EXACT = {
  "XDB 视图工具": "XDB View Tools",
  "启用总开关": "Enable (master switch)",
  "对所有 XDB 数据库表格视图生效（页面版 + 笔记内嵌）。在多选菜单中注入属性批量设置；关闭后恢复原生菜单。": "Applies to all XDB table views (standalone pages and note embeds). Adds batch property actions to the multi-select menu; turn off to restore the native menu.",
  "单击可写单元格直接编辑": "Click to edit writable cells",
  "替代不可靠的双击。标题列（单击=打开笔记）与只读列（公式/按钮/文件字段）不受影响；按住修饰键单击可跳过。": "Replaces the unreliable double-click. The title column (click = open note) and read-only columns (formula / button / file fields) are unaffected; hold a modifier key to skip.",
  "编辑器未弹出时自动重试一次": "Retry once if the editor does not open",
  "对抗全局编辑状态机的偶发阻塞。": "Works around occasional blocking by the global editing state machine.",
  "全部可编辑属性（含未显示）": "All editable properties (including hidden ones)",
  "全部可编辑属性": "All editable properties",
  "清除值": "Clear value",
  "取消": "Cancel",
  "请先选择值": "Pick a value first",
  "将清空该字段": "This will clear the field",
  "输入新值（留空 = 清除）": "New value (leave empty = clear)",
  "设为 ✓": "Set to ✓",
  "设为 ✗": "Set to ✗",
  "应用": "Apply"
};
const UI_REGEX = [
  [new RegExp("^\u5c06\u8bbe\u4e3a: (.*)$"), "Will set to: $1"],
  [new RegExp("^(.*?) \u2192 (\\d+) \u884c$"), "$1 \u2192 $2 rows"],
  [new RegExp("^\u5199\u5165\u4e2d\u2026 (\\d+)/(\\d+)$"), "Writing\u2026 $1/$2"],
  [new RegExp("^\u2713 \u5df2\u5199\u5165 (\\d+) \u884c$"), "\u2713 Written to $1 rows"],
  [new RegExp("^\u2713 (\\d+) \u884c\uff0c\u2717 (\\d+) \u884c\uff1a(.*)$"), "\u2713 $1 ok, \u2717 $2 failed: $3"],
  [new RegExp("^(.*?) \u5df2\u6279\u91cf\u66f4\u65b0 (\\d+) \u884c$"), "$1: $2 rows updated"],
  [new RegExp("^\u5e94\u7528\u5230 (\\d+) \u884c$"), "Apply to $1 rows"],
  [new RegExp("^\u6279\u91cf\u8bbe\u7f6e (.*)$"), "Batch set $1"],
];
const UI_FRAGMENTS = {};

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
 * cps-xdb-tools —— XDB 数据库视图增强（Notion 式批量属性编辑）
 *
 * 原生已有的（直接使用，不重复造）：
 *   · 行首复选框 DatabaseRowSelectionCheckbox（多行选择）
 *   · 表头选择单元格（全选）
 *   · 多选浮动菜单 DatabaseMultiSelectionMenu（已选择 N / 移动 / 删除）
 *
 * 本插件补上的（原生缺的）：
 *   · 多选菜单里的「属性批量设置」：可见可写字段渲染成按钮排（+「⋯」全部可写字段），
 *     点击弹出值编辑器（select 色点 / multi-select chips / boolean / text），
 *     应用 = 逐行官方 updateCell + flush（走与 UI 相同的写入流，frontmatter 正确落盘）。
 *   · 单击即编辑：点击可写单元格直接进入编辑（原生只有双击，且受全局编辑状态机
 *     与 DOM 重建影响不稳定）。派发合成 dblclick 复用原生编辑器 UI，160ms 回检补发。
 *
 * 通用性：Database 实例从多选菜单所在 React fiber 提取（getDefinitionPath 校验），
 *   对所有 .xdb 库 / 所有视图 / 页面版与内嵌版生效；只读源由 updateCell 自行拒绝。
 */

const DEFAULTS = Object.freeze({
  enabled: true,
  clickEdit: true,
  dblclickRetry: true,
  excludeTitleColumn: true,
});

function normalizeSettings(raw, fallback) {
  const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const bool = (v, def) => (typeof v === 'boolean' ? v : def);
  return {
    enabled: bool(d.enabled, fallback.enabled),
    clickEdit: bool(d.clickEdit, fallback.clickEdit),
    dblclickRetry: bool(d.dblclickRetry, fallback.dblclickRetry),
    excludeTitleColumn: bool(d.excludeTitleColumn, fallback.excludeTitleColumn),
  };
}

/* ---------------- 工具函数 ---------------- */

const MENU_SELECTOR = '.components--DatabaseMultiSelectionMenu';

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** 字段可写判定（对齐官方 canUpdateCell：排除 file.* / formula / button）。 */
function isFieldWritable(field) {
  if (!field || typeof field.name !== 'string' || !field.name) return false;
  if (field.name.startsWith('file.')) return false;
  if (field.type === 'formula' || field.type === 'button') return false;
  if (field.formula !== undefined) return false;
  return true;
}

/** 可写字段：可见优先（视图顺序），其余跟后。 */
function writableFields(db, viewDef) {
  const fields = (db.getDefinition?.()?.fields || []).filter(isFieldWritable);
  const byName = new Map(fields.map((f) => [f.name, f]));
  const visible = (viewDef?.visibleFields || []).map((n) => byName.get(n)).filter(Boolean);
  const rest = fields.filter((f) => !(viewDef?.visibleFields || []).includes(f.name));
  return { visible: visible, all: visible.concat(rest) };
}

/** 当前激活视图定义：多选菜单所在区域的激活标签文案 → 视图名匹配。 */
function activeViewDef(hostEl, db) {
  const def = db.getDefinition?.() || { views: [] };
  const views = def.views || [];
  const scope = hostEl.closest('.components--Xdb') || hostEl.closest('.workspace-leaf-content') || hostEl;
  const items = [...scope.querySelectorAll('.components--XdbTabItems > *')];
  let activeItem = null;
  for (const it of items) {
    const cls = String(it.className);
    if (/(^|\s)(is-active|active|is-selected)(\s|$)/.test(cls) || it.getAttribute('aria-current')) {
      activeItem = it;
      break;
    }
  }
  const label = (activeItem?.textContent || '').trim();
  return views.find((v) => v.name === label) || views.find((v) => label && (label.includes(v.name) || v.name.includes(label))) || views[0] || null;
}

/**
 * 从元素出发，沿 React fiber 上溯找 ag-grid Api（含 getSelectedRows）。
 * 多选菜单挂在网格组件树内，api 在其祖先组件的 props 上。
 */
/** 所属 XDB 宿主：笔记内嵌（XdbEmbedView）或数据库页面（leaf content）。 */
function closestEmbed(el) {
  const e1 = el && el.closest ? el.closest('.components--XdbEmbedView') : null;
  if (e1) return e1;
  const lc = el && el.closest ? el.closest('.workspace-leaf-content') : null;
  if (lc && lc.querySelector('.components--Xdb')) return lc;
  return (el && el.closest ? el.closest('.components--Xdb') : null) || null;
}

function findGridApi(el) {
  const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
  if (!fk) return null;
  let f = el[fk];
  let d = 0;
  while (f && d < 80) {
    const props = f.memoizedProps;
    if (props && typeof props === 'object') {
      for (const k of Object.keys(props)) {
        const v = props[k];
        if (v && typeof v === 'object' && typeof v.getSelectedRows === 'function' && typeof v.updateCell === 'undefined') {
          return v;
        }
      }
    }
    f = f.return;
    d++;
  }
  return null;
}

/** 从元素出发找 Database 实例（getDefinitionPath 校验）。 */
function findDatabase(el) {
  const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
  if (!fk) return null;
  let f = el[fk];
  let d = 0;
  while (f && d < 80) {
    const props = f.memoizedProps;
    if (props && typeof props === 'object') {
      for (const k of Object.keys(props)) {
        const v = props[k];
        if (v && typeof v === 'object' && typeof v.getDefinitionPath === 'function' && typeof v.updateCell === 'function') {
          return v;
        }
      }
    }
    f = f.return;
    d++;
  }
  return null;
}

/* ---------------- 插件主体 ---------------- */

exports.default = class CpsXdbToolsPlugin extends Plugin {
  constructor(...args) {
    super(...args);
    this.settings = normalizeSettings(undefined, DEFAULTS);
    this.abort = null;
    this.observer = null;
    this.observerTimer = undefined;
    this.editTimer = undefined;
    this.menuLoopTimer = undefined;
    this.docRef = undefined;
    this.popover = undefined;
  }

  get app() {
    try {
      return this.api.getService('obsidianApp');
    } catch {
      return undefined;
    }
  }

  ensureDocument() {
    if (this.docRef?.body) return this.docRef;
    const c = this.app?.workspace?.containerEl;
    const d = c?.ownerDocument ?? globalThis.document;
    this.docRef = d?.body ? d : undefined;
    return this.docRef;
  }

  async onResolving() {
    try {
      this.settings = normalizeSettings(await this.api.readData(), DEFAULTS);
    } catch {
      this.settings = normalizeSettings(undefined, DEFAULTS);
    }
    this.mountSettings();
  }

  async onApplicationReady() {
    if (this.settings.enabled) this.wire();
  }

  onDisposing() {
    this.unwire();
  }

  scheduleSave() {
    void this.api.writeData({ ...this.settings }).catch(() => {});
  }

  wire() {
    const doc = this.ensureDocument();
    if (!doc || this.abort) return;
    this.abort = new AbortController();
    const signal = this.abort.signal;

    // 模块 A：单击编辑（capture）
    doc.addEventListener('click', (ev) => this.onClickCapture(ev), { capture: true, signal });
    // 模块 B 核心：属性 chip 的 pointerdown 拦截（捕获阶段，注册于插件加载 →
    // 先于原生菜单打开时注册的任何监听器 → 在菜单被外点卸载之前完成拦截）。
    doc.addEventListener('pointerdown', (ev) => this.onPointerDownCapture(ev), { capture: true, signal });
    // 原生多选菜单的 Notion 式吸附：滚动/缩放时钳制在视图可见区间顶部
    doc.addEventListener('scroll', () => this.positionNativeMenu(), { capture: true, passive: true, signal });
    doc.defaultView?.addEventListener('resize', () => this.positionNativeMenu(), { signal });
    // 兜底轮询：应用会在滚动后重建菜单元素（React 重渲染剥掉我们的内联定位），
    // 200ms 轮询持续强制钳制，保证条始终吸附在视图可见区顶部。卸载时清除。
    this.menuLoopTimer = setInterval(() => this.positionNativeMenu(), 200);

    // 模块 B：多选菜单增强（菜单出现/重渲染时补挂按钮）
    this.observer = new (doc.defaultView?.MutationObserver ?? globalThis.MutationObserver)(() => {
      if (this.observerTimer !== undefined) return;
      this.observerTimer = (doc.defaultView ?? globalThis).setTimeout(() => {
        this.observerTimer = undefined;
        this.enhanceMenus();
      }, 120);
    });
    this.observer.observe(doc.body, { childList: true, subtree: true });
  }

  unwire() {
    try {
      this.abort?.abort();
    } catch { /* ignore */ }
    this.abort = null;
    // 还原原生菜单定位（选中期间本插件曾将其转为 fixed 吸附）
    try {
      this.docRef?.querySelectorAll('.components--DatabaseMultiSelectionMenu').forEach((m) => {
        m.style.position = '';
        m.style.top = '';
        m.style.left = '';
        m.style.zIndex = '';
        m.style.visibility = '';
      });
    } catch { /* ignore */ }
    try {
      this.observer?.disconnect();
    } catch { /* ignore */ }
    this.observer = null;
    const g = this.docRef?.defaultView ?? globalThis;
    if (this.observerTimer !== undefined) { g.clearTimeout(this.observerTimer); this.observerTimer = undefined; }
    if (this.menuLoopTimer !== undefined) { g.clearInterval(this.menuLoopTimer); this.menuLoopTimer = undefined; }
    if (this.editTimer !== undefined) { g.clearTimeout(this.editTimer); this.editTimer = undefined; }
    this.closePopover();
    // 移除已注入的按钮排（菜单本体由应用管理）
    this.docRef?.querySelectorAll('.cps-xdb-props').forEach((el) => el.remove());
  }

  setEnabled(on) {
    if (on) this.wire();
    else this.unwire();
  }

  /* ---------- 模块 A：单击编辑 ---------- */

  onClickCapture(ev) {
    const cell = ev.target?.closest?.('[data-table-cell="true"]');
    if (!cell) return;
    if (ev.target.closest('.cps-xdb-props, .cps-xdb-popover')) return;
    if (!this.settings.clickEdit) return;
    this.maybeEdit(ev, cell);
  }

  /** 属性 chip 的 pointerdown 拦截：菜单卸载前打开值编辑器，并阻止菜单关闭 */
  onPointerDownCapture(ev) {
    if (ev.button !== 0) return;
    const t = ev.target;
    // ① 退出复选状态：有勾选时，点击「复选框/多选菜单/弹层」之外的区域 → 清空选择
    //    （点击复选框 = 连续勾选，不退出）
    // 以下区域内的点击不算“点别处”：复选框、多选菜单、我们的弹层，以及任何浮层/对话框——
    // 原生「删除」会先弹确认框（Portal 到 body，不在菜单内），在确认按钮上按下时若清空选择，
    // 确认框会随菜单一起被关掉，随后的 click 就无物可删。
    const inSelUI = t?.closest?.(this.KEEP_SELECTION_SELECTOR);
    if (!inSelUI && t?.ownerDocument?.querySelector('.components--DatabaseTableViewSelectionCell input[type=checkbox]:checked')) {
      this.clearSelection();
      this.closePopover();
      return;
    }
    // ② 点击弹层外部（非弹层、非属性 chip）→ 关闭弹层（通用 UX + 防孤儿弹层）
    if (this.popover && !t?.closest?.('.cps-xdb-popover') && !t?.closest?.('.cps-xdb-chip')) {
      this.closePopover();
    }
    const chip = t?.closest?.('.cps-xdb-props .cps-xdb-chip');
    if (!chip) return;
    const menu = chip.closest('.components--DatabaseMultiSelectionMenu');
    if (!menu) return;
    const db = findDatabase(menu);
    if (!db) return;
    const ids = this.selectedFilePaths(menu, null); // 此刻选择尚未被清除
    if (!ids.length) return;
    // 阻断：①原生菜单的外点关闭（stopImmediatePropagation 拦掉后注册的监听器）
    //      ②默认行为（防焦点转移）
    ev.preventDefault();
    ev.stopImmediatePropagation();
    if (chip.dataset.menuAll) {
      const viewDef = activeViewDef(menu, db);
      const { all } = writableFields(db, viewDef);
      this.openAllFieldsMenu(chip, db, all, ids);
      return;
    }
    const fieldName = chip.dataset.field;
    const field = (db.getDefinition?.()?.fields || []).find((f) => f.name === fieldName);
    if (!field) return;
    this.openPropEditor(chip, db, field, ids);
  }

  maybeEdit(ev, cell) {
    if (ev.detail && ev.detail !== 1) return;
    if (ev.shiftKey || ev.altKey || ev.metaKey || ev.ctrlKey) return;
    if (ev.target.closest('a, button, input, textarea, select, [contenteditable="true"]')) return;
    const colId = cell.getAttribute('data-table-column-id') || '';
    if (this.settings.excludeTitleColumn && colId === 'file.basename') return;
    if (colId.startsWith('file.')) return;
    const db = findDatabase(cell);
    if (!db) return;
    if (!this.isFieldEditableNow(db, colId)) return;

    ev.preventDefault();
    cell.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: cell.ownerDocument.defaultView }));
    if (this.settings.dblclickRetry) {
      const g = cell.ownerDocument.defaultView ?? globalThis;
      if (this.editTimer !== undefined) g.clearTimeout(this.editTimer);
      this.editTimer = g.setTimeout(() => {
        this.editTimer = undefined;
        if (!cell.isConnected || cell.classList.contains('is-editing')) return;
        cell.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: cell.ownerDocument.defaultView }));
      }, 160);
    }
  }

  isFieldEditableNow(db, colId) {
    if (!colId || colId.startsWith('file.')) return false;
    const fields = db.getDefinition?.()?.fields || [];
    const f = fields.find((x) => x.name === colId);
    return f ? isFieldWritable(f) : false;
  }

  /* ---------- 模块 B：多选菜单增强 ---------- */

  /**
   * 原生多选菜单的 Notion 式吸附：
   * 菜单原生是 position:sticky，但其父容器随内容滚动，粘性约束被父盒拖走 →
   * 滚动后菜单跑到文档顶部看不见。这里在滚动/缩放时把它转为 fixed，
   * 钳制在「嵌入与视口交集」的可见区间顶部（视图滚到哪里吸附到哪里；
   * 视图滚出视野时自动隐藏，不遮挡其他内容）。
   * 菜单被应用移除（清空选择）时样式随元素一起消失。
   */
  positionNativeMenu() {
    const doc = this.docRef;
    if (!doc) return;

    // 页面上可能同时存在多个菜单元素（每个嵌入实例一个，失焦标签页的也在 DOM 里），
    // 必须遍历处理，而不是只处理第一个。
    const menus = doc.querySelectorAll('.components--DatabaseMultiSelectionMenu');
    const winH = doc.defaultView?.innerHeight;
    if (!winH) return;
    // 选择已清空（原生菜单消失）→ 关闭我们的弹层，避免孤儿弹层残留
    if (this.popover && menus.length === 0) this.closePopover();
    const dbg = [];
    for (const menu of menus) {
      const embed = closestEmbed(menu);
      if (!embed) continue;
      const r = embed.getBoundingClientRect();
      // 钳制范围 = 所属内容区（leaf）的可见区间，而不是整个窗口——
      // 否则条会被推到标签栏后面（内容区顶边以上会被裁剪，看起来就是“没跟随”）。
      const leaf = menu.closest('.workspace-leaf-content') || menu.closest('.workspace-leaf');
      const lr = leaf ? leaf.getBoundingClientRect() : null;
      const clipTop = lr ? Math.max(lr.top, 0) : 0;
      const clipBottom = lr ? Math.min(lr.bottom, winH) : winH;
      const visTop = Math.max(r.top, clipTop);
      const visBottom = Math.min(r.bottom, clipBottom);
      if (visBottom - visTop < 60) {
        // 该视图几乎不在视野内 → 隐藏（不遮挡其他内容）
        menu.style.visibility = 'hidden';
        continue;
      }
      menu.style.visibility = '';
      menu.style.position = 'fixed';
      menu.style.zIndex = 300;
      menu.style.transform = 'none';
      // 纵向锚点优先级：列头行可见 → 贴在列头行上（像粘性表头，语义正确）；
      // 列头被滚走 → 钉在视图可见区间的顶部兜底。
      let targetTop = Math.min(visTop + 6, clipBottom - 60);
      let targetLeft = Math.max(8, r.left + 10);
      const headRow = embed.querySelector('.components--DatabaseTableHeaderRow');
      if (headRow) {
        const hr = headRow.getBoundingClientRect();
        if (hr.top >= 0 && hr.bottom > 0 && hr.bottom <= winH + 4) {
          targetTop = Math.min(Math.max(hr.top + 1, clipTop + 6), clipBottom - 60);
          targetLeft = Math.max(8, hr.left + 2);
        }
      }
      // 关键：表格容器带 transform（dnd 需要），position:fixed 在其内退化为
      // 相对该祖先定位 → 坐标全部偏移（右偏的根因）。用 offsetParent 的视口
      // 矩形把目标坐标换算回真实视口位置。
      const op = menu.offsetParent;
      if (op && op !== doc.body) {
        const or = op.getBoundingClientRect();
        targetTop -= or.top;
        targetLeft -= or.left;
      }
      menu.style.top = `${Math.round(targetTop)}px`;
      menu.style.left = `${Math.round(targetLeft)}px`;
    }
  }

  enhanceMenus() {
    const doc = this.docRef;
    if (!doc) return;
    // 去重用「子元素存在」判定（React 重渲染会剥掉 data-* 标记，但不会移除我们追加的子节点）
    const menus = doc.querySelectorAll(MENU_SELECTOR);
    for (const menu of menus) {
      if (menu.querySelector('.cps-xdb-props')) continue;
      const db = findDatabase(menu);
      if (!db) continue;
      const api = findGridApi(menu);
      const selHost = this.embedFromSelection(doc);
      const viewDef = activeViewDef(selHost || menu, db);
      const { visible, all } = writableFields(db, viewDef);

      const wrap = doc.createElement('div');
      wrap.className = 'cps-xdb-props';

      const mkChip = (label, onClickWithIds, title, cls, dataset) => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.className = `cps-xdb-chip ${cls || ''}`.trim();
        b.textContent = label;
        if (title) b.title = trText(title);
        // 交互监听统一提升到 document 捕获阶段（见 wire 里的 onPointerDownCapture）：
        // 原生菜单的外点关闭发生在菜单打开时注册的监听器里，插件加载时注册的
        // document 捕获监听先于它执行 → 在菜单被卸载前完成拦截与弹层打开。
        if (dataset) for (const [k, v] of Object.entries(dataset)) b.dataset[k] = v;
        wrap.appendChild(b);
        return b;
      };

      const idsOfSelection = () => [...set];
      for (const f of visible) {
        mkChip(f.name, (ids) => {
          const host = this.embedFromSelection(doc) || this.embedOfMenu(menu);
          if (!ids.length || !host) return;
          this.openPropEditor(host, db, f, ids);
        }, '批量设置 ' + f.name, 'cps-xdb-prop', { field: f.name });
      }
      if (all.length > visible.length) {
        mkChip('⋯', (ids) => {
          const host = this.embedFromSelection(doc) || this.embedOfMenu(menu);
          if (!ids.length || !host) return;
          this.openAllFieldsMenu(host, db, all, ids);
        }, '全部可编辑属性（含未显示）', 'cps-xdb-more', { menuAll: '1' });
      }
      menu.appendChild(wrap);
    }
    // 新菜单出现（勾选激活）时立即钳制到可见区顶部，不等滚动
    this.positionNativeMenu();
  }

  /** 菜单所在的宿主（页面版 leaf content / 笔记内嵌 embed 根） */
  embedOfMenu(menu) {
    return menu.closest('.components--XdbEmbedView') || menu.closest('.workspace-leaf-content') || menu.parentElement;
  }

  /** 选中行的写入 ID：全文档读勾选框（菜单是 Portal 渲染的，closest 会落空）；优先 ag-grid api。 */
  selectedFilePaths(menu, api) {
    if (api && typeof api.getSelectedRows === 'function') {
      try {
        const paths = api
          .getSelectedRows()
          .map((r) => r?.data?.__$page?.filePath || r?.id)
          .filter((x) => typeof x === 'string' && x);
        if (paths.length) return paths;
      } catch { /* api 失效走 DOM 回退 */ }
    }
    const doc = this.docRef;
    if (!doc) return [];
    return [...doc.querySelectorAll('.components--DatabaseTableViewSelectionCell input[type=checkbox]:checked')]
      .map((cb) => cb.closest('.components--DatabaseTableViewRow')?.querySelector('[data-table-row-id]')?.getAttribute('data-table-row-id'))
      .filter(Boolean);
  }

  /** 从选中行反推宿主（菜单是 Portal 渲染时 closest 落空用） */
  embedFromSelection(doc) {
    const anyChecked = doc.querySelector('.components--DatabaseTableViewSelectionCell input[type=checkbox]:checked');
    const row = anyChecked?.closest('[data-table-row-id], .components--DatabaseTableViewRow');
    return (row && (row.closest('.components--XdbEmbedView') || row.closest('.workspace-leaf-content'))) || null;
  }

  /* ---------- 属性编辑弹层 ---------- */

  /** 点击这些区域不退出选择（复选框 / 菜单 / 本插件弹层 / 任何浮层与对话框） */
  KEEP_SELECTION_SELECTOR = [
    '.components--DatabaseTableViewSelectionCell',
    '.components--DatabaseMultiSelectionMenu',
    '.components--DatabaseMultiSelectionDialog',
    '.components--DialogOverlay',
    '.components--Dialog',
    '.cps-xdb-popover',
    '.modal-container',
    '[role="dialog"]',
    '[role="menu"]',
    '[role="listbox"]',
    '[data-radix-popper-content-wrapper]',
    '[class*="Popover"]',
    '[class*="popper"]',
    '.menu',
    '.xdb--SelectContent',
    '[class*="components--Select"]',
  ].join(', '); // 类字段：赋值符号是 =，结尾分号不能省（类体内不自动补分号）

  /** 清空当前视图的多选状态（优先原生取消按钮，回退逐个反选） */
  clearSelection() {
    const doc = this.docRef;
    if (!doc) return;
    const fire = (el) => {
      for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
        const Ctor = t.startsWith('pointer') ? PointerEvent : MouseEvent;
        el.dispatchEvent(new Ctor(t, { bubbles: true, cancelable: true, detail: t === 'click' ? 1 : 0, pointerId: 1, isPrimary: true, pointerType: 'mouse', button: 0, view: doc.defaultView }));
      }
    };
    const menu = doc.querySelector('.components--DatabaseMultiSelectionMenu');
    // 原生「取消选择」按钮的文案随应用语言变化，按多语言别名匹配
    const CANCEL_RE = /^(取消|清除选择|取消选择|cancel|clear|clear selection|deselect( all)?)$/i;
    const cancel = menu && [...menu.querySelectorAll('button')].find((b) => {
      const label = (b.getAttribute('aria-label') || '').trim();
      const text = b.textContent.trim();
      return CANCEL_RE.test(label) || CANCEL_RE.test(text) || label.includes('取消');
    });
    if (cancel) {
      try { fire(cancel); } catch { /* ignore */ }
    }
    // 回退：若仍有勾选残留，逐个反选
    setTimeout(() => {
      try {
        const still = [...doc.querySelectorAll('.components--DatabaseTableViewSelectionCell input[type=checkbox]')].filter((i) => i.checked);
        for (const inp of still) inp.click();
      } catch { /* ignore */ }
    }, 60);
  }

  closePopover() {
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popTr?.();
    this.popTr = undefined;
    this.popover?.remove();
    this.popover = undefined;
  }

  openPropEditor(anchorEl, db, field, rowIds) {
    const doc = this.ensureDocument();
    if (!doc) return;
    this.closePopover();
    const pop = doc.createElement('div');
    pop.className = 'cps-xdb-popover';
    const anchorR = (anchorEl || this.popover)?.getBoundingClientRect?.();
    const refR = anchorR || (anchorEl?.getBoundingClientRect?.() ?? { left: 100, bottom: 200 });
    pop.style.top = `${Math.max(8, refR.bottom + 6)}px`;
    pop.style.left = `${Math.round(Math.max(8, refR.left))}px`;
    for (const t of ['click', 'pointerdown', 'mousedown', 'mouseup', 'pointerup']) {
      pop.addEventListener(t, (ev) => ev.stopPropagation());
    }

    const title = doc.createElement('div');
    title.className = 'cps-xdb-pop-title';
    title.textContent = `${field.name} → ${rowIds.length} 行`;
    pop.appendChild(title);

    const body = doc.createElement('div');
    body.className = 'cps-xdb-pop-body';
    const status = doc.createElement('div');
    status.className = 'cps-xdb-pop-status';
    let pendingValue;

    const type = field.type;
    const options = field.options || {};

    if (type === 'select') {
      for (const it of options.items || []) {
        const chip = doc.createElement('button');
        chip.type = 'button';
        chip.className = 'cps-xdb-opt';
        chip.innerHTML = `<span class="cps-xdb-dot ${it.color || ''}"></span>${escapeHtml(it.value)}`;
        chip.addEventListener('click', () => {
          pendingValue = it.value;
          [...body.querySelectorAll('.cps-xdb-opt')].forEach((el) => el.classList.remove('cps-xdb-opt-on'));
          chip.classList.add('cps-xdb-opt-on');
        });
        body.appendChild(chip);
      }
      const clear = doc.createElement('button');
      clear.type = 'button';
      clear.className = 'cps-xdb-opt';
      clear.textContent = '清除值';
      clear.addEventListener('click', () => {
        pendingValue = null;
        [...body.querySelectorAll('.cps-xdb-opt')].forEach((el) => el.classList.remove('cps-xdb-opt-on'));
        clear.classList.add('cps-xdb-opt-on');
      });
      body.appendChild(clear);
    } else if (type === 'multi-select') {
      pendingValue = null;
      const chosen = new Set();
      const renderChosen = () => {
        status.textContent = chosen.size ? `将设为: ${[...chosen].join(', ')}` : '将清空该字段';
      };
      for (const it of options.items || []) {
        const chip = doc.createElement('button');
        chip.type = 'button';
        chip.className = 'cps-xdb-opt';
        chip.textContent = it.value;
        chip.addEventListener('click', () => {
          if (chosen.has(it.value)) {
            chosen.delete(it.value);
            chip.classList.remove('cps-xdb-opt-on');
          } else {
            chosen.add(it.value);
            chip.classList.add('cps-xdb-opt-on');
          }
          pendingValue = chosen.size ? [...chosen] : null;
          renderChosen();
        });
        body.appendChild(chip);
      }
    } else if (type === 'boolean') {
      const mkB = (label, v) => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.className = 'cps-xdb-opt';
        b.textContent = label;
        b.addEventListener('click', () => {
          pendingValue = v;
          [...body.querySelectorAll('.cps-xdb-opt')].forEach((el) => el.classList.remove('cps-xdb-opt-on'));
          b.classList.add('cps-xdb-opt-on');
        });
        body.appendChild(b);
      };
      mkB('设为 ✓', true);
      mkB('设为 ✗', false);
      const clear = doc.createElement('button');
      clear.type = 'button';
      clear.className = 'cps-xdb-opt';
      clear.textContent = '清除值';
      clear.addEventListener('click', () => {
        pendingValue = null;
      });
      body.appendChild(clear);
    } else {
      const input = doc.createElement('input');
      input.type = 'text';
      input.className = 'cps-xdb-input';
      input.placeholder = '输入新值（留空 = 清除）';
      input.addEventListener('input', () => {
        pendingValue = input.value === '' ? null : input.value;
      });
      body.appendChild(input);
    }

    const applyBtn = doc.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'cps-xdb-apply';
    applyBtn.textContent = `应用到 ${rowIds.length} 行`;
    applyBtn.addEventListener('click', async () => {
      if (pendingValue === undefined) {
        status.textContent = '请先选择值';
        return;
      }
      applyBtn.disabled = true;
      let done = 0;
      const failures = [];
      for (const id of rowIds) {
        try {
          await db.updateCell(id, field.name, pendingValue);
          done++;
        } catch (e) {
          failures.push(`${id}: ${String(e?.message || e).slice(0, 60)}`);
        }
        status.textContent = `写入中… ${done}/${rowIds.length}`;
      }
      try {
        await db.flush?.();
      } catch { /* 保存重试由应用处理 */ }
      if (failures.length === 0) {
        status.textContent = `✓ 已写入 ${done} 行`;
        try { new (doc.defaultView.Notice)(trText(`${field.name} 已批量更新 ${done} 行`)); } catch { /* ignore */ }
        setTimeout(() => this.closePopover(), 900);
      } else {
        status.textContent = `✓ ${done} 行，✗ ${failures.length} 行：${failures.slice(0, 2).join('；')}`;
        applyBtn.disabled = false;
      }
    });

    const cancelBtn = doc.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'cps-xdb-cancel';
    cancelBtn.textContent = '取消';
    cancelBtn.addEventListener('click', () => this.closePopover());

    const foot = doc.createElement('div');
    foot.className = 'cps-xdb-pop-foot';
    foot.append(applyBtn, cancelBtn);

    pop.append(body, status, foot);
    doc.body.appendChild(pop);
    this.popover = pop;
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
  }

  openAllFieldsMenu(anchorEl, db, allFields, rowIds) {
    const doc = this.ensureDocument();
    if (!doc) return;
    this.closePopover();
    const pop = doc.createElement('div');
    pop.className = 'cps-xdb-popover cps-xdb-menu';
    const refR = anchorEl?.getBoundingClientRect?.();
    if (refR) {
      pop.style.top = `${Math.max(8, refR.bottom + 6)}px`;
      pop.style.left = `${Math.round(Math.max(8, refR.left))}px`;
    }
    for (const t of ['click', 'pointerdown', 'mousedown', 'mouseup', 'pointerup']) {
      pop.addEventListener(t, (ev) => ev.stopPropagation());
    }
    const head = doc.createElement('div');
    head.className = 'cps-xdb-pop-title';
    head.textContent = `全部可编辑属性 → ${rowIds.length} 行`;
    pop.appendChild(head);
    for (const f of allFields) {
      const b = doc.createElement('button');
      b.type = 'button';
      b.className = 'cps-xdb-menuitem';
      b.textContent = f.name;
      b.addEventListener('click', () => this.openPropEditor(anchorEl, db, f, rowIds));
      pop.appendChild(b);
    }
    doc.body.appendChild(pop);
    this.popover = pop;
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
    this.popTr?.();
    this.popTr = trObserve(pop);
  }

  /* ---------- 设置页 ---------- */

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
          } catch { /* ignore */ }
        }
      },
    });;
  }

  renderSettings(container) {
    const doc = container.ownerDocument;
    container.textContent = '';

    const title = doc.createElement('p');
    title.textContent = 'XDB 视图工具';
    title.style.cssText = 'font-weight:600;margin:0 0 6px;';
    container.appendChild(title);

    const mkToggle = (key, label, hint) => {
      const p = doc.createElement('p');
      p.style.cssText = 'margin:6px 0 2px;font-size:13px;';
      const row = doc.createElement('label');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
      const box = doc.createElement('input');
      box.type = 'checkbox';
      box.checked = this.settings[key];
      box.addEventListener('change', () => {
        this.settings[key] = box.checked;
        this.scheduleSave();
        if (key === 'enabled') this.setEnabled(box.checked);
      });
      const span = doc.createElement('span');
      span.textContent = label;
      row.append(box, span);
      p.appendChild(row);
      container.appendChild(p);
      if (hint) {
        const h = doc.createElement('p');
        h.style.cssText = 'margin:0 0 4px;font-size:11px;opacity:.6;';
        h.textContent = hint;
        container.appendChild(h);
      }
    };

    mkToggle('enabled', '启用总开关', '对所有 XDB 数据库表格视图生效（页面版 + 笔记内嵌）。在多选菜单中注入属性批量设置；关闭后恢复原生菜单。');
    mkToggle('clickEdit', '单击可写单元格直接编辑', '替代不可靠的双击。标题列（单击=打开笔记）与只读列（公式/按钮/文件字段）不受影响；按住修饰键单击可跳过。');
    mkToggle('dblclickRetry', '编辑器未弹出时自动重试一次', '对抗全局编辑状态机的偶发阻塞。');
  
    // 界面本地化：渲染后翻译并持续监听变化
    this.trRelease?.();
    this.trRelease = trObserve(container);
}
};
