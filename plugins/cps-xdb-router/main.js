const { Plugin } = require('@obsidian-components/ai-api');

/* ================================ UI i18n（中文为源语言；非中文环境显示英文） ================================ */
/* 生成自 scripts/i18n_dicts.py（scripts/build_i18n.py 注入），勿手改本段 */
const UI_EXACT = {
  "XDB 属性路由": "XDB Property Router",
  "启用": "Enable",
  "全局默认模式": "Default mode (global)",
  "未被下方规则命中的 (库, 视图, 字段) 使用此模式。router=按行类型取路由表值域（拿不到类型时退回视图 / 库级）；declared=仅库内 options.items（同样按类型收窄）；native=Components 原生（声明值∪全库值）。": "Used for any (library, view, field) combination the rules below do not match. router = take the router-table domain for the row type (falls back to view / library level when the type is unknown); declared = only the library's own options.items (also narrowed by type); native = Components default (declared ∪ every value in the vault).",
  "按路由表": "Router table",
  "仅库内声明值": "Declared values only",
  "自定义值": "Custom values",
  "原生（不干预）": "Native (untouched)",
  "无声明值时回退原生": "Fall back to native when nothing is declared",
  "按激活视图收窄": "Narrow by active view",
  "按行类型绑定（读编辑行的 Type）": "Bind to row type (read the edited row's Type)",
  "拒写越界值": "Reject out-of-domain values",
  "记录决策日志": "Log decisions",
  "路由表（router 模式的值域来源）": "Router table (value source for router mode)",
  "Markdown 笔记，按「## 值域 / 目录映射 / 字段类型 / 并集库 / 例外说明」五个标题定位；下面直接编辑表格，保存会写回笔记（frontmatter 与表格外的文字保留）。也可以在 Obsidian 里直接改那篇笔记。": "A Markdown note located by the literal headings “## 值域 / ## 目录映射 / ## 字段类型 / ## 并集库 / ## 例外说明” (keep them as-is). Edit the tables here and save to write them back to the note (frontmatter and text outside the tables are preserved). You can also edit the note directly in Obsidian.",
  "属性路由表.md（留空 = 不使用路由表）": "property-router.md (empty = no router table)",
  "从文件重新加载": "Reload from file",
  "保存到文件": "Save to file",
  "刷新状态": "Refresh status",
  "清空日志": "Clear log",
  "值域（字段 × 类型 → 允许值，用 / 分隔）": "Value domains (field × type → allowed values, separated by /)",
  "目录映射（库 filter 里出现该目录 → scope 类型）": "Folder mapping (folder present in a library filter → scope type)",
  "字段类型（同一属性在所有 xdb 的 type 必须一致）": "Field types (a property must have the same xdb type in every library)",
  "关联映射（关联字段的值应指向哪种类型的页；- 表示只要求存在）": "Link mapping (which page type a link field should point to; - = any existing page)",
  "并集库 / 例外说明（每行一条）": "Union libraries / exceptions (one per line)",
  "并集库：跨类型的库，select 选项只要求 ⊆ 值域并集。例外说明：`键：说明`，仅作记录。": "Union libraries: libraries that span several types; their select options only need to fall within the union of the domains. Exceptions: `key: note`, for reference only.",
  "库级 / 视图层 / 字段级规则": "Library / view / field rules",
  "最具体者优先：库精确 > 库通配（* 任意串）；视图精确 > 视图通配 > *；字段精确 > *。custom 模式在「值」列填候选值，用 | 分隔。": "Most specific wins: exact library > wildcard library (* matches anything); exact view > wildcard view > *; exact field > *. For custom mode, put the candidate values in the Values column, separated by |.",
  "库（vault 相对路径，支持 * ?）": "Library (vault-relative path, * and ? wildcards)",
  "视图（标签名，* 任意）": "View (tab name, * = any)",
  "值（仅 custom）": "Values (custom mode only)",
  "xdb 类型": "xdb type",
  "area 或 -": "area or -",
  "Status|paper：已清理": "Status|paper: cleaned up",
  "已挂载库 @ 激活标签的生效情况": "Effective mode for mounted libraries @ active tab",
  "按当前规则解析出的模式（字段级规则另算）。行级绑定开启时，实际候选按正在编辑那一行的 Type 取域，此处仅展示库/标签级。": "Mode resolved by the current rules (field-level rules not shown). With row binding on, actual candidates follow the edited row's Type; this only shows the library / tab level.",
  "最近决策（最近 15 条）": "Recent decisions (last 15)",
  "每次打开单元格下拉时记录：库 / 字段 / 命中规则 / 返回值数量。": "Logged every time a cell dropdown opens: library / field / matched rule / number of values returned.",
  "全局默认": "Global default",
  "+ 添加规则": "+ Add rule",
  "为已挂载的库 @ 激活标签各生成一条规则": "Add one rule per mounted library @ active tab",
  "未加载": "Not loaded",
  "+ 行": "+ row",
  "删除": "Delete",
  "模式": "Mode",
  "字段": "Field",
  "类型": "Type",
  "允许值": "Allowed values",
  "目录": "Folder",
  "期望类型": "Expected type",
  "并集库": "Union libraries",
  "例外说明": "Exceptions",
  "字段类型": "Field type",
  "目录映射": "Folder mapping",
  "关联映射": "Link mapping",
  "值域": "Value domains",
  "（有未保存的修改）": "(unsaved changes)",
  "状态：等待 XDB 视图挂载（打开任意数据库视图后自动生效）": "Status: waiting for an XDB view to mount (takes effect once any database view is open)",
  "状态：已关闭（原生行为）": "Status: off (native behavior)",
  "未配置路径": "Path not configured",
  "读取失败：": "Read failed: ",
  "写入失败：": "Write failed: ",
  "没有解析到任何值域行（请检查「## 值域」表格）": "No domain rows parsed (check the “## 值域” table)",
  "值域表至少要有一行有效记录（字段、类型非空）": "The domain table needs at least one valid row (field and type are required)"
};
const UI_REGEX = [
  [new RegExp("^\u5df2\u52a0\u8f7d (Markdown|JSON)\uff1a(\\d+) \u4e2a\u503c\u57df\u5b57\u6bb5\uff0c(\\d+) \u4e2a\u76ee\u5f55\u6620\u5c04\uff0c(\\d+) \u4e2a\u5b57\u6bb5\u7c7b\u578b\uff0c(\\d+) \u4e2a\u5173\u8054\u6620\u5c04$"), "Loaded $1: $2 domain fields, $3 folder mappings, $4 field types, $5 link mappings"],
  [new RegExp("^\u72b6\u6001\uff1a\u8fd0\u884c\u4e2d\uff0c\u5df2\u63a5\u7ba1\u539f\u578b (\\d+) \u5904(.*)$"), "Status: running, $1 prototype hooks patched$2"],
  [new RegExp("^\u89c4\u5219\uff1a(.*)$"), "Rule: $1"],
  [new RegExp("^cps-xdb-router: (.*)=\"(.*)\" \u4e0d\u5728 (.*) \u7c7b\u578b\u7684\u503c\u57df\u5185\uff08(.*)\uff09$"), "cps-xdb-router: \"$2\" is outside the \"$3\" domain of \"$1\" ($4)"],
  [new RegExp("^\u300c(.*)\u300d\u4e0d\u63a5\u53d7 \"(.*)\"\uff1a(.*) \u7c7b\u578b\u53ea\u5141\u8bb8 (.*)$"), "\"$1\" rejects \"$2\": only allowed for type $3: $4"],
  [new RegExp("\u2192 (\\d+) \u9879$"), "\u2192 $1 values"],
  [new RegExp("^\\s*(\\d+) \u4e2a\u503c\u57df\u5b57\u6bb5\uff0c.*$"), "$1 domain fields"],
];
const UI_FRAGMENTS = {
  "，首个命中库：": ", first matching library: ",
  "规则：": "Rule: ",
  "（无标签）": "(no tab)",
  "(无标签)": "(no tab)",
  " / 视图 ": " / view ",
  " 行=": " row="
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
 * cps-xdb-router —— XDB 单元格候选值路由引擎（规则与值域全部可配置，代码不写死任何库/字段/值）
 *
 * 背景（Components 3.1.261210）：
 *   基类 getFieldValueSuggestions(name) = 本库 options.items ∪ 全库该属性已有值（写死，无范围参数/开关）
 *   → Notes 库的 Status 下拉会出现 project 的 Planned。
 *
 * 两个可编辑来源：
 *   1) 路由表（Markdown 笔记或 JSON，路径在设置里填写，默认未配置）：字段×类型的值域、目录→类型、字段类型、并集库、例外。
 *      机器按「## 值域 / ## 目录映射 / ## 字段类型 / ## 并集库 / ## 例外说明」定位；表格外的文字随意。
 *      面板里有表格编辑器，保存会重写这五个段落、保留其余内容与 frontmatter。也兼容 .json 路由表。
 *   2) 插件设置（data.json）：全局默认模式、库级/字段级规则表、回退策略、日志。
 *
 * 规则解析（最具体者优先）：库精确+字段精确 > 库精确+* / 库通配+字段精确 > 库通配+* > 全局默认模式。
 * 模式：
 *   router   库内声明值 ∩ 路由表中该字段在本库 scope 类型的值域（滤越界、不追加）；无声明或声明全越界 → 整个域；路由表无此字段 → 退回声明值/原生
 *   declared 仅库内 options.items；无声明时按 fallbackWhenNoItems 决定回退原生或返回空
 *   custom   规则里的 values
 *   native   Components 原生（豁免）
 *
 * 补丁打在原型上 → 所有库实例共享；幂等（PATCH_FLAG）；Components 重载换原型时由 MutationObserver 在下次挂载时重打。
 * 写入强制：updateRow 拦截值域外的值（enforce，可关）；仍不拦的：直接改 frontmatter / 其他插件不经 updateRow 的写入（由 xdb_check / README §6 审计事后抓）。
 */

const DEFAULTS = Object.freeze({
  enabled: true,
  defaultMode: 'router', // router | declared | custom | native
  fallbackWhenNoItems: true,
  viewAware: true, // 按当前激活视图的 filter（Type == "..."）收窄类型；并集库在分类型标签里只出该类型的值
  rowBound: true, // 行级绑定：优先读正在编辑的那一行的 Type，该类型的值域就是候选全集（不看库/视图）
  enforce: true, // 写入强制：updateRow 拦截，值不在该行类型的值域内 → 拒绝并通知
  routerPath: '', // 未配置时 router 模式退回库内声明值/原生
  rules: [], // { library, field, mode, values? }
  log: true,
});

const MODES = ['router', 'declared', 'custom', 'native'];
const MODE_LABEL = { router: '按路由表', declared: '仅库内声明值', custom: '自定义值', native: '原生（不干预）' };

const PATCH_FLAG = '__cpsXdbRouterPatched';
const ENFORCE_FLAG = '__cpsXdbRouterEnforce';
const XDB_SELECTOR = '.components--Xdb';
const LOG_LIMIT = 50;

/* ====================== 路由表：Markdown / JSON 解析与渲染 ====================== */

const SECTION_KEYS = { '值域': 'domains', '目录映射': 'folderTypes', '字段类型': 'fieldTypes', '关联映射': 'links', '并集库': 'unionLibraries', '例外说明': 'exceptions' };
const MANAGED_RE = /^##\s+(值域|目录映射|字段类型|关联映射|并集库|例外说明)\s*$/m;

const cleanCell = (s) => String(s ?? '').trim().replace(/^`+|`+$/g, '').trim();
const splitValues = (s) => String(s ?? '').split(/\s*\/\s*/).map(cleanCell).filter(Boolean);

function emptyRouter() {
  return { domains: {}, folderTypes: {}, fieldTypes: {}, links: {}, unionLibraries: [], exceptions: {} };
}

/** 路由表文本 → 对象。path 以 .json 结尾按 JSON，否则按 Markdown。 */
function parseRouterText(text, path) {
  if (/\.json\s*$/i.test(String(path || ''))) {
    const j = JSON.parse(text);
    return {
      domains: j.domains && typeof j.domains === 'object' ? j.domains : {},
      folderTypes: j.folderTypes && typeof j.folderTypes === 'object' ? j.folderTypes : {},
      fieldTypes: j.fieldTypes && typeof j.fieldTypes === 'object' ? j.fieldTypes : {},
      links: j.links && typeof j.links === 'object' ? j.links : {},
      unionLibraries: Array.isArray(j.unionLibraries) ? j.unionLibraries.map(String) : [],
      exceptions: j.exceptions && typeof j.exceptions === 'object' ? j.exceptions : {},
    };
  }
  let body = String(text ?? '');
  if (body.startsWith('---\n')) { const e = body.indexOf('\n---\n', 4); if (e >= 0) body = body.slice(e + 5); }
  const r = emptyRouter();
  let section = null, headerSkipped = false;
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) { section = SECTION_KEYS[h[1]] || null; headerSkipped = false; continue; }
    if (/^#(?!#)/.test(line)) { section = null; continue; } // 其他一级标题结束托管区
    if (!section) continue;
    if (line.startsWith('|')) {
      const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(cleanCell);
      if (!headerSkipped) { headerSkipped = true; continue; }           // 表头
      if (cells.every((c) => /^-*:?-*:?-$/.test(c) || c === '')) continue; // 分隔行
      if (section === 'domains') { const [f, t, v] = cells; if (!f || !t) continue; (r.domains[f] = r.domains[f] || {})[t] = splitValues(v); }
      else if (section === 'folderTypes') { const [d, t] = cells; if (d && t) r.folderTypes[d] = t; }
      else if (section === 'fieldTypes') { const [f, t] = cells; if (f && t) r.fieldTypes[f] = t; }
      else if (section === 'links') { const [f, t] = cells; if (f) r.links[f] = (!t || t === '-' || t === '—') ? null : t; }
      continue;
    }
    const li = line.match(/^[-*]\s+(.+)$/);
    if (!li) continue;
    if (section === 'unionLibraries') { const v = cleanCell(li[1]); if (v) r.unionLibraries.push(v); }
    else if (section === 'exceptions') { const m = li[1].match(/^(.*?)\s*[：:]\s*(.*)$/); if (m && m[1].trim()) r.exceptions[m[1].trim()] = m[2].trim(); }
  }
  return r;
}

/** 对象 → 路由表 Markdown 的五个托管段落（不含 frontmatter 与前言）。 */
function renderRouterText(r) {
  const out = [];
  out.push('## 值域', '', '| 字段 | 类型 | 允许值 |', '| --- | --- | --- |');
  for (const [f, types] of Object.entries(r.domains || {})) for (const [t, vals] of Object.entries(types || {})) out.push(`| ${f} | ${t} | ${(Array.isArray(vals) ? vals : splitValues(vals)).join(' / ')} |`);
  out.push('', '## 目录映射', '', '| 目录 | 类型 |', '| --- | --- |');
  for (const [d, t] of Object.entries(r.folderTypes || {})) out.push(`| ${d} | ${t} |`);
  out.push('', '## 字段类型', '', '| 字段 | xdb 类型 |', '| --- | --- |');
  for (const [f, t] of Object.entries(r.fieldTypes || {})) out.push(`| ${f} | ${t} |`);
  out.push('', '## 关联映射', '', '| 字段 | 期望类型 |', '| --- | --- |');
  for (const [f, t] of Object.entries(r.links || {})) out.push(`| ${f} | ${t || '-'} |`);
  out.push('', '## 并集库', '');
  for (const x of r.unionLibraries || []) out.push(`- ${x}`);
  out.push('', '## 例外说明', '');
  for (const [k, v] of Object.entries(r.exceptions || {})) out.push(`- ${k}：${v}`);
  return out.join('\n') + '\n';
}

/** 把笔记拆成 { fm, intro }：frontmatter 与托管段落之前的文字原样保留。 */
function splitDoc(text) {
  let fm = '', rest = String(text ?? '');
  if (rest.startsWith('---\n')) { const e = rest.indexOf('\n---\n', 4); if (e >= 0) { fm = rest.slice(0, e + 5); rest = rest.slice(e + 5); } }
  const m = rest.search(MANAGED_RE);
  return { fm, intro: m >= 0 ? rest.slice(0, m) : rest };
}

/** 对象 ↔ 可编辑行模型（面板表格用）。 */
function rowsFromRouter(r) {
  const domains = [];
  for (const [f, types] of Object.entries(r.domains || {})) for (const [t, vals] of Object.entries(types || {})) domains.push({ field: f, type: t, values: (Array.isArray(vals) ? vals : splitValues(vals)).join(' / ') });
  return {
    domains,
    folderTypes: Object.entries(r.folderTypes || {}).map(([dir, type]) => ({ dir, type })),
    fieldTypes: Object.entries(r.fieldTypes || {}).map(([field, type]) => ({ field, type })),
    links: Object.entries(r.links || {}).map(([field, type]) => ({ field, type: type || '-' })),
    unionLibraries: (r.unionLibraries || []).slice(),
    exceptions: Object.entries(r.exceptions || {}).map(([k, v]) => `${k}：${v}`),
  };
}
function routerFromRows(rows) {
  const r = emptyRouter();
  for (const d of rows.domains || []) { const f = cleanCell(d.field), t = cleanCell(d.type); if (!f || !t) continue; (r.domains[f] = r.domains[f] || {})[t] = splitValues(d.values); }
  for (const x of rows.folderTypes || []) { const dir = cleanCell(x.dir), t = cleanCell(x.type); if (dir && t) r.folderTypes[dir] = t; }
  for (const x of rows.fieldTypes || []) { const f = cleanCell(x.field), t = cleanCell(x.type); if (f && t) r.fieldTypes[f] = t; }
  for (const x of rows.links || []) { const f = cleanCell(x.field); if (f) r.links[f] = (!x.type || cleanCell(x.type) === '-') ? null : cleanCell(x.type); }
  r.unionLibraries = (rows.unionLibraries || []).map((s) => cleanCell(s)).filter(Boolean);
  for (const s of rows.exceptions || []) { const m = String(s).match(/^(.*?)\s*[：:]\s*(.*)$/); if (m && m[1].trim()) r.exceptions[m[1].trim()] = m[2].trim(); }
  return r;
}

/* ====================== 设置 ====================== */

function normalizeSettings(raw, fallback) {
  const d = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const bool = (v, def) => (typeof v === 'boolean' ? v : def);
  const rules = Array.isArray(d.rules)
    ? d.rules.filter((r) => r && typeof r === 'object' && typeof r.library === 'string' && typeof r.field === 'string' && MODES.includes(r.mode))
        .map((r) => ({ library: r.library.trim(), view: typeof r.view === 'string' && r.view.trim() ? r.view.trim() : '*', field: r.field.trim() || '*', mode: r.mode, values: r.mode === 'custom' ? (Array.isArray(r.values) ? r.values.map(String).filter(Boolean) : []) : undefined }))
    : [];
  return {
    enabled: bool(d.enabled, fallback.enabled),
    defaultMode: MODES.includes(d.defaultMode) ? d.defaultMode : fallback.defaultMode,
    fallbackWhenNoItems: bool(d.fallbackWhenNoItems, fallback.fallbackWhenNoItems),
    viewAware: bool(d.viewAware, fallback.viewAware),
    rowBound: bool(d.rowBound, fallback.rowBound),
    enforce: bool(d.enforce, fallback.enforce),
    routerPath: typeof d.routerPath === 'string' ? d.routerPath.trim() : fallback.routerPath,
    rules,
    log: bool(d.log, fallback.log),
  };
}

/* ====================== 工具函数 ====================== */

function configuredItems(field) {
  if (!field || typeof field !== 'object') return [];
  const o = field.options;
  const list = Array.isArray(o) ? o : Array.isArray(o && o.items) ? o.items : [];
  const out = [];
  for (const it of list) {
    if (!it || typeof it !== 'object') continue;
    const v = it.value;
    if (v == null || String(v) === '') continue;
    if (!out.some((x) => String(x.value) === String(v))) out.push(it);
  }
  return out.map((i) => String(i.value));
}

/** 极简 glob：* 任意串，? 单字符。返回 [regex, isExact]。 */
function globToRegExp(pattern) {
  let re = '', exact = true;
  for (const ch of pattern) {
    if (ch === '*') { re += '.*'; exact = false; }
    else if (ch === '?') { re += '.'; exact = false; }
    else re += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return [new RegExp('^' + re + '$'), exact];
}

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
        if (v && typeof v === 'object' && typeof v.getDefinitionPath === 'function' && typeof v.updateCell === 'function') return v;
      }
    }
    f = f.return;
    d++;
  }
  return null;
}

function ownerOf(obj, method) {
  let p = Object.getPrototypeOf(obj);
  while (p && !Object.prototype.hasOwnProperty.call(p, method)) p = Object.getPrototypeOf(p);
  return p || null;
}

/** 收集 filter 树里的全部表达式。 */
function filterExprs(filter) {
  const out = [];
  (function walk(o) {
    if (!o || typeof o !== 'object') return;
    if (typeof o.expression === 'string') out.push(o.expression);
    for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v);
  })(filter);
  return out;
}

/** 从表达式推断 scope 类型：① `Type == "x"` 字面量；② folderTypes 里的目录出现在 file.parent == 判断里（整条为否定 !(…) 的不计）。返回 { types, hasNotEquals }。 */
function inferTypes(exprs, folderTypes) {
  const types = new Set();
  let hasNotEquals = false;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const e of exprs) {
    for (const m of e.matchAll(/\bType\s*==\s*"([^"]*)"/g)) if (m[1].trim()) types.add(m[1].trim());
    if (/\bType\s*!=/.test(e)) hasNotEquals = true;
    if (!folderTypes) continue;
    // 纯否定表达式（以 ! 开头且无 && / ||）：形如 !(file.parent == "x") 或 !(file.parent.startsWith("x"))，其中的目录不计入
    const pureNegation = /^\s*!/.test(e) && !/&&|\|\|/.test(e);
    if (pureNegation) continue;
    for (const [folder, t] of Object.entries(folderTypes)) {
      if (!e.includes(folder)) continue;
      types.add(t);
    }
  }
  return { types: [...types], hasNotEquals };
}

/** 正在编辑的单元格所属 xdb 宿主：优先找展开中的触发器，退而求其次用唯一可见宿主。 */
function activeXdbHost(doc) {
  if (!doc) return null;
  for (const sel of ['.components--Xdb [aria-expanded="true"][aria-controls]', '.components--Xdb [data-state="open"][aria-controls]', '.components--Xdb [data-editing="true"]']) {
    const t = doc.querySelector(sel);
    if (t) { const host = t.closest('.components--Xdb'); if (host) return host; }
  }
  const visible = [...doc.querySelectorAll('.components--Xdb')].filter((h) => h.offsetParent !== null);
  return visible.length === 1 ? visible[0] : null;
}

/** 宿主里激活的标签文案 → 视图定义。 */
function activeViewDef(host, def) {
  if (!host || !def || !Array.isArray(def.views)) return null;
  const scope = host.closest('.components--XdbEmbedView') || host.closest('.workspace-leaf-content') || host;
  // Radix Tabs：.components--XdbTabTrigger[data-state="active"]；旧版结构退回 .components--XdbTabItems > *
  let items = [...scope.querySelectorAll('.components--XdbTabTrigger')];
  if (!items.length) items = [...scope.querySelectorAll('.components--XdbTabItems > *')];
  if (!items.length) items = [...scope.querySelectorAll('[role="tab"]')];
  let active = null;
  for (const it of items) {
    const cls = String(it.className || '');
    if (/(^|\s)(is-active|active|is-selected)(\s|$)/.test(cls) || it.getAttribute('aria-current') || it.getAttribute('aria-selected') === 'true' || it.getAttribute('data-state') === 'active') { active = it; break; }
  }
  const label = (active?.textContent || '').trim();
  if (!label) return null;
  return def.views.find((v) => v && v.name === label) || def.views.find((v) => v && label && (label.includes(v.name) || v.name.includes(label))) || null;
}

/** 正在编辑的单元格 → 行信息 { id }（row.id = 文件路径）。单元格包装元素带 data-editing；props 里有 row。 */
function activeRowInfo(doc) {
  if (!doc) return null;
  const el = doc.querySelector('.components--DatabaseValue[data-editing="true"]') || doc.querySelector('[data-editing="true"]');
  if (!el) return null;
  const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
  if (!fk) return null;
  let f = el[fk];
  let d = 0;
  while (f && d < 30) {
    const p = f.memoizedProps;
    if (p && typeof p === 'object') {
      const row = p.row || (p.value && typeof p.value === 'object' && p.value.row);
      if (row && typeof row.id === 'string' && row.id) return { id: row.id };
      if (typeof p.rowId === 'string' && p.rowId) return { id: p.rowId };
    }
    f = f.return;
    d++;
  }
  return null;
}

/** 把 domain 按声明的顺序排：声明过的在前，其余按 domain 原序跟后。 */
function orderByDeclared(domain, declared) {
  const out = (declared || []).filter((v) => domain.includes(v));
  for (const v of domain) if (!out.includes(v)) out.push(v);
  return out;
}

/* ====================== 插件主体 ====================== */

exports.default = class CpsXdbRouterPlugin extends Plugin {
  constructor(...args) {
    super(...args);
    this.settings = normalizeSettings(undefined, DEFAULTS);
    this.abort = null;
    this.observer = null;
    this.observerTimer = undefined;
    this.docRef = undefined;
    this.patches = [];
    this.lastPatchInfo = null;
    this.router = null;
    this.routerStatus = { state: 'idle', message: '' };
    this.routerWatch = null;
    this.routerRows = rowsFromRouter(emptyRouter());
    this.routerDirty = false;
    this.decisions = [];
  }

  get app() {
    try { return this.api.getService('obsidianApp'); } catch { return undefined; }
  }

  ensureDocument() {
    if (this.docRef?.body) return this.docRef;
    const c = this.app?.workspace?.containerEl;
    const d = c?.ownerDocument ?? globalThis.document;
    this.docRef = d?.body ? d : undefined;
    return this.docRef;
  }

  async onResolving() {
    try { this.settings = normalizeSettings(await this.api.readData(), DEFAULTS); } catch { this.settings = normalizeSettings(undefined, DEFAULTS); }
    this.mountSettings();
  }

  async onApplicationReady() {
    await this.loadRouter();
    if (this.settings.enabled) this.wire();
  }

  onDisposing() {
    this.unwire();
    this.unwatchRouter();
  }

  scheduleSave() {
    void this.api.writeData({ ...this.settings }).catch(() => {});
  }

  /* ---------- 路由表 ---------- */

  async loadRouter() {
    const app = this.app;
    const path = this.settings.routerPath;
    if (!app || !path) { this.router = null; this.routerStatus = { state: 'error', message: '未配置路径' }; return null; }
    try {
      const text = await app.vault.adapter.read(path);
      const r = parseRouterText(text, path);
      if (!r || typeof r !== 'object' || !Object.keys(r.domains || {}).length) throw new Error('没有解析到任何值域行（请检查「## 值域」表格）');
      this.router = r;
      this.routerRows = rowsFromRouter(r);
      this.routerDirty = false;
      const n = Object.keys(r.domains).length;
      this.routerStatus = { state: 'ok', message: `已加载 ${path.endsWith('.json') ? 'JSON' : 'Markdown'}：${n} 个值域字段，${Object.keys(r.folderTypes).length} 个目录映射，${Object.keys(r.fieldTypes).length} 个字段类型，${Object.keys(r.links || {}).length} 个关联映射` };
      return r;
    } catch (e) {
      this.router = null;
      this.routerStatus = { state: 'error', message: '读取失败：' + (e && e.message ? e.message : String(e)) };
      return null;
    }
  }

  /** 面板编辑 → 写回路由表文件。Markdown：保留 frontmatter 与前言，只重写五个托管段落。 */
  async saveRouter() {
    const app = this.app;
    const path = this.settings.routerPath;
    if (!app || !path) { this.routerStatus = { state: 'error', message: '未配置路径' }; return false; }
    const r = routerFromRows(this.routerRows);
    if (!Object.keys(r.domains).length) { this.routerStatus = { state: 'error', message: '值域表至少要有一行有效记录（字段、类型非空）' }; return false; }
    try {
      const file = app.vault.getAbstractFileByPath(path);
      let content;
      if (/\.json\s*$/i.test(path)) content = JSON.stringify(r, null, 2) + '\n';
      else {
        const head = file ? splitDoc(await app.vault.read(file)) : { fm: '', intro: '# 属性路由表\n\n> 机器按「##」标题定位下列段落；值用 / 分隔。\n\n' };
        content = head.fm + (head.intro.trimEnd() ? head.intro.trimEnd() + '\n\n' : '') + renderRouterText(r);
      }
      if (file) await app.vault.modify(file, content); else await app.vault.create(path, content);
      const ok = await this.loadRouter();
      return !!ok;
    } catch (e) {
      this.routerStatus = { state: 'error', message: '写入失败：' + (e && e.message ? e.message : String(e)) };
      return false;
    }
  }

  watchRouter() {
    this.unwatchRouter();
    const app = this.app;
    if (!app || !this.settings.routerPath) return;
    try { this.routerWatch = app.vault.on('modify', (f) => { if (f && f.path === this.settings.routerPath && !this.routerDirty) void this.loadRouter(); }); } catch { /* ignore */ }
  }

  unwatchRouter() {
    if (this.routerWatch) {
      try { this.app?.vault?.offref?.(this.routerWatch); } catch { /* ignore */ }
      try { this.app?.vault?.off?.(this.routerWatch); } catch { /* ignore */ }
      this.routerWatch = null;
    }
  }

  /** scope 类型：视图级（filter 里 Type == 字面量且无 Type !=）优先，否则库级（Type == 字面量 + 目录匹配）。 */
  scopeTypesOf(def, viewDef) {
    const r = this.router;
    if (!r || !def) return [];
    const ft = r.folderTypes || {};
    if (viewDef && viewDef.filter) {
      const v = inferTypes(filterExprs(viewDef.filter), null);
      if (v.types.length && !v.hasNotEquals) return v.types;
    }
    return inferTypes(filterExprs(def.filter), ft).types;
  }

  routerDomain(field, def, viewDef) {
    const r = this.router;
    const dom = r && r.domains && r.domains[field];
    if (!dom || typeof dom !== 'object') return null;
    const types = this.scopeTypesOf(def, viewDef);
    if (!types.length) return null;
    const out = [];
    for (const t of types) { const d = dom[t]; if (Array.isArray(d)) for (const v of d) { const s = String(v); if (!out.includes(s)) out.push(s); } }
    return out.length ? out : null;
  }

  /* ---------- 规则解析与计算 ---------- */

  /** 规则解析：库精确 > 库通配；视图精确 > 视图通配 > *；字段精确 > *。最具体者优先。 */
  resolveRule(library, field, viewName = '') {
    const rules = this.settings.rules || [];
    let best = null, bestScore = -1;
    for (const r of rules) {
      if (!r.library) continue;
      const [reLib, libExact] = globToRegExp(r.library);
      if (!reLib.test(library)) continue;
      const fieldExact = r.field !== '*';
      if (fieldExact && r.field !== field) continue;
      const viewPat = r.view || '*';
      let viewScore = 0;
      if (viewPat !== '*') {
        const [reView, viewExact] = globToRegExp(viewPat);
        if (!reView.test(viewName || '')) continue;
        viewScore = viewExact ? 2 : 1;
      }
      const score = (libExact ? 2 : 1) * 12 + viewScore * 3 + (fieldExact ? 1 : 0);
      if (score > bestScore) { best = r; bestScore = score; }
    }
    if (best) return { mode: best.mode, values: best.values || [], source: `规则：${best.library}${best.view && best.view !== '*' ? ' / 视图 ' + best.view : ''} / ${best.field}` };
    return { mode: this.settings.defaultMode, values: [], source: '全局默认' };
  }

  /** 行文件 → Type：先读 metadataCache 的 frontmatter.Type，读不到再按 path 对 folderTypes 前缀匹配。 */
  rowTypeOf(rowId) {
    if (!rowId || typeof rowId !== 'string') return '';
    const app = this.app;
    try {
      const f = app.vault.getAbstractFileByPath(rowId);
      if (f) {
        const fm = app.metadataCache.getFileCache(f)?.frontmatter;
        const t = fm && typeof fm.Type === 'string' ? fm.Type.trim() : '';
        if (t) return t;
      }
    } catch { /* ignore */ }
    try {
      const ft = this.router && this.router.folderTypes || {};
      for (const [folder, t] of Object.entries(ft)) if (rowId.startsWith(folder.replace(/\/$/, '') + '/')) return t;
    } catch { /* ignore */ }
    return '';
  }

  notice(msg) {
    try {
      const mod = require('obsidian');
      if (mod && typeof mod.Notice === 'function') { new mod.Notice(trText(msg), 5000); return; }
    } catch { /* ignore */ }
    try { console.warn('[cps-xdb-router] ' + msg); } catch { /* ignore */ }
  }

  /** 字段在该 (库, 视图, 行类型) 下的类型值域分类：rowType 优先 → 视图 → 库。 */
  classifyDomain(field, def, viewDef, rowType) {
    const dom = this.router && this.router.domains && this.router.domains[field];
    if (!dom) return { kind: 'absent', values: [] };
    const types = rowType ? [rowType] : this.scopeTypesOf(def, viewDef);
    if (!types.length) return { kind: 'noscope', values: [] };
    const out = [];
    for (const t of types) { const d = dom[t]; if (Array.isArray(d)) for (const v of d) { const s = String(v); if (!out.includes(s)) out.push(s); } }
    if (!out.length) return { kind: 'empty', values: [] };
    return { kind: 'domain', values: out };
  }

  async computeSuggestions(library, field, declared, native, def, viewDef, rowType) {
    const viewName = viewDef && viewDef.name ? String(viewDef.name) : '';
    const rule = this.resolveRule(library, field, viewName);
    const s = this.settings;
    const fb = async () => (declared.length ? declared : (s.fallbackWhenNoItems ? await native() : []));
    let out;
    switch (rule.mode) {
      case 'native': out = await native(); break;
      case 'custom': out = rule.values.slice(); break;
      case 'declared': {
        if (!declared.length) { out = await fb(); break; }
        out = declared.slice();
        if (s.viewAware || (s.rowBound && rowType)) { // 同样按类型收窄：字段不属于该类型 → 空；属于 → 声明值 ∩ 域
          const c = this.classifyDomain(field, def, viewDef, s.rowBound ? rowType : '');
          if (c.kind === 'empty') out = [];
          else if (c.kind === 'domain') out = out.filter((v) => c.values.includes(v));
        }
        break;
      }
      case 'router': {
        const c = this.classifyDomain(field, def, viewDef, s.rowBound ? rowType : '');
        if (c.kind === 'absent' || c.kind === 'noscope') { out = await fb(); break; } // 非值域字段 / 推不出类型 → 声明值或原生
        if (c.kind === 'empty') { out = []; break; }                                 // 该类型不该填这个字段
        if (s.rowBound && rowType) {
          // 行级绑定：该类型的完整值域（声明过的排前），不受库/视图声明限制
          out = orderByDeclared(c.values, declared);
        } else {
          out = declared.length ? declared.filter((v) => c.values.includes(v)) : [];
          if (!out.length) out = c.values.slice();
        }
        break;
      }
      default: out = await native();
    }
    if (s.log) this.logDecision(library, field, rule, out.length, viewDef, rowType);
    return out;
  }

  logDecision(library, field, rule, n, viewDef, rowType) {
    this.decisions.unshift({ at: Date.now(), library, field, mode: rule.mode, source: rule.source, n, view: viewDef ? viewDef.name : '', rowType: rowType || '' });
    if (this.decisions.length > LOG_LIMIT) this.decisions.length = LOG_LIMIT;
  }

  /* ---------- 生命周期 ---------- */

  wire() {
    const doc = this.ensureDocument();
    if (!doc || this.abort) return;
    this.abort = new AbortController();
    this.watchRouter();
    this.applyToAll();
    this.observer = new (doc.defaultView?.MutationObserver ?? globalThis.MutationObserver)(() => {
      if (this.observerTimer !== undefined) return;
      this.observerTimer = (doc.defaultView ?? globalThis).setTimeout(() => { this.observerTimer = undefined; this.applyToAll(); }, 150);
    });
    this.observer.observe(doc.body, { childList: true, subtree: true });
  }

  unwire() {
    try { this.abort?.abort(); } catch { /* ignore */ }
    this.abort = null;
    try { this.observer?.disconnect(); } catch { /* ignore */ }
    this.observer = null;
    if (this.observerTimer !== undefined) { try { (this.docRef?.defaultView ?? globalThis).clearTimeout(this.observerTimer); } catch { /* ignore */ } this.observerTimer = undefined; }
    this.unwatchRouter();
    this.restore();
  }

  setEnabled(v) {
    this.settings.enabled = !!v;
    this.scheduleSave();
    if (this.settings.enabled) { void this.loadRouter().then(() => this.wire()); } else this.unwire();
  }

  /* ---------- 补丁 ---------- */

  applyToAll() {
    const doc = this.ensureDocument();
    if (!doc) return 0;
    let hit = 0;
    for (const el of doc.querySelectorAll(XDB_SELECTOR)) { const db = findDatabase(el); if (db && this.ensurePatched(db)) hit++; }
    return hit;
  }

  mountedLibraries() {
    const doc = this.ensureDocument();
    const out = [];
    if (!doc) return out;
    const seen = new Set();
    for (const el of doc.querySelectorAll(XDB_SELECTOR)) {
      const db = findDatabase(el);
      if (!db) continue;
      let path = '?';
      try { path = db.getDefinitionPath(); } catch { /* ignore */ }
      if (seen.has(path)) continue;
      seen.add(path);
      out.push({ path, db, el });
    }
    return out;
  }

  /** 宿主当前激活的视图名（无标签 / 未识别返回 ''）。 */
  activeViewOf(host, db) {
    try {
      const def = db && typeof db.getDefinition === 'function' ? db.getDefinition() : null;
      const v = activeViewDef(host, def);
      return v && v.name ? String(v.name) : '';
    } catch { return ''; }
  }

  ensurePatched(db) {
    let proto;
    try { proto = ownerOf(db, 'getFieldValueSuggestions'); } catch { return false; }
    if (!proto) return false;
    const current = proto.getFieldValueSuggestions;
    if (typeof current !== 'function') return false;
    if (current[PATCH_FLAG]) return true;

    const original = current;
    const plugin = this;
    const patched = async function getFieldValueSuggestions(name) {
      if (!plugin.settings.enabled) return original.call(this, name);
      let def = null, library = '';
      try {
        def = this._definition || (typeof this.getDefinition === 'function' ? this.getDefinition() : null) || this.definition || null;
        library = typeof this.getDefinitionPath === 'function' ? String(this.getDefinitionPath()) : '';
      } catch { /* ignore */ }
      const field = (def && Array.isArray(def.fields) ? def.fields : []).find((f) => f && f.name === name) || null;
      const declared = configuredItems(field);
      // 行级绑定：正在编辑的那一行的文件 → Type（最准）；拿不到再退回视图级/库级
      let rowType = '';
      if (plugin.settings.rowBound) {
        try { const info = activeRowInfo(plugin.ensureDocument()); if (info) rowType = plugin.rowTypeOf(info.id); } catch { rowType = ''; }
      }
      let viewDef = null;
      if (plugin.settings.viewAware && def) {
        try { viewDef = activeViewDef(activeXdbHost(plugin.ensureDocument()), def); } catch { viewDef = null; }
      }
      return plugin.computeSuggestions(library, name, declared, () => original.call(this, name), def, viewDef, rowType);
    };
    patched[PATCH_FLAG] = true;
    try { proto.getFieldValueSuggestions = patched; } catch { return false; }
    this.patches.push({ proto, original });
    // 写入强制：同一原型上的 updateRow 包一层——值不在该行类型的值域内 → 拒绝并通知
    try {
      if (typeof proto.updateRow === 'function' && !proto.updateRow[ENFORCE_FLAG]) {
        const origUpdateRow = proto.updateRow;
        const patchedUpdateRow = async function updateRow(rowId, values) {
          if (plugin.settings.enforce && values && typeof values === 'object') {
            const t = plugin.rowTypeOf(typeof rowId === 'string' ? rowId : '');
            if (t) {
              for (const [k, v] of Object.entries(values)) {
                const dom = plugin.router && plugin.router.domains && plugin.router.domains[k];
                const allowed = dom && dom[t];
                if (!Array.isArray(allowed)) continue;
                if (v == null || v === '') continue;
                const sv = String(v);
                if (!allowed.includes(sv)) {
                  plugin.notice(`「${k}」不接受 "${sv}"：${t} 类型只允许 ${allowed.join(' / ')}`);
                  throw new Error(`cps-xdb-router: ${k}="${sv}" 不在 ${t} 类型的值域内（${allowed.join(' / ')}）`);
                }
              }
            }
          }
          return origUpdateRow.call(this, rowId, values);
        };
        patchedUpdateRow[ENFORCE_FLAG] = true;
        proto.updateRow = patchedUpdateRow;
        this.enforcePatch = { proto, original: origUpdateRow };
      }
    } catch { /* ignore */ }
    let lib = '?';
    try { lib = db.getDefinitionPath?.() || '?'; } catch { /* ignore */ }
    this.lastPatchInfo = { lib, at: Date.now() };
    try { console.info('[cps-xdb-router] patched getFieldValueSuggestions on prototype (first seen in ' + lib + ')'); } catch { /* ignore */ }
    return true;
  }

  restore() {
    for (const { proto, original } of this.patches) {
      try { if (proto.getFieldValueSuggestions && proto.getFieldValueSuggestions[PATCH_FLAG]) proto.getFieldValueSuggestions = original; } catch { /* ignore */ }
    }
    this.patches = [];
    if (this.enforcePatch) {
      try { if (this.enforcePatch.proto.updateRow && this.enforcePatch.proto.updateRow[ENFORCE_FLAG]) this.enforcePatch.proto.updateRow = this.enforcePatch.original; } catch { /* ignore */ }
      this.enforcePatch = null;
    }
  }

  /* ---------- 设置面板 ---------- */

  mountSettings() {
    const plugin = this;
    // Components 新版 API：setSettingsView 已移除，改为注册到设置面板（外部插件分组）。
    // 返回的释放函数由框架在插件卸载时自动调用；这里保存只为重复挂载时先释放旧的。
    this.settingsRelease?.();
    this.settingsRelease = this.api.settingsPanel.registerItem({
      groupId: 'external-plugins',
      renderer: class {
        mount(container) { this.container = container; plugin.renderSettings(container); }
        unmount() { try { if (this.container) this.container.textContent = ''; } catch { /* ignore */ } }
      },
    });;
  }

  renderSettings(container) {
    const doc = container.ownerDocument;
    const s = this.settings;
    container.textContent = '';

    const el = (tag, css, text) => { const e = doc.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
    const section = (title, hint) => {
      container.appendChild(el('p', 'font-weight:600;margin:14px 0 4px;font-size:13px;', title));
      if (hint) container.appendChild(el('p', 'margin:0 0 6px;font-size:11px;opacity:.65;line-height:1.5;', hint));
    };
    const row = () => { const r = el('div', 'display:flex;align-items:center;gap:8px;margin:4px 0;font-size:12px;'); container.appendChild(r); return r; };
    const inputCss = 'flex:1;min-width:160px;font-size:12px;padding:3px 6px;';
    const cellInputCss = 'width:100%;font-size:12px;padding:2px 4px;box-sizing:border-box;';
    const selectCss = 'font-size:12px;padding:3px 6px;';
    const btnCss = 'font-size:12px;padding:3px 8px;cursor:pointer;';
    const rerender = () => this.renderSettings(container);
    const table = (headers, widths) => {
      const t = el('table', 'border-collapse:collapse;font-size:12px;width:100%;');
      const tr = el('tr');
      headers.forEach((h, i) => tr.appendChild(el('th', `text-align:left;padding:2px 6px;opacity:.7;font-weight:500;white-space:nowrap;${widths && widths[i] ? 'width:' + widths[i] + ';' : ''}`, h)));
      tr.appendChild(el('th', 'padding:2px 6px;', ''));
      t.appendChild(tr);
      container.appendChild(t);
      return t;
    };
    const trRow = (t, widths) => {
      const tr = el('tr');
      const tds = widths.map((w) => { const td = el('td', `padding:2px 6px;vertical-align:middle;${w ? 'width:' + w + ';' : ''}`); tr.appendChild(td); return td; });
      const tdDel = el('td', 'padding:2px 6px;vertical-align:middle;'); tr.appendChild(tdDel);
      t.appendChild(tr);
      return { tr, tds, tdDel };
    };
    const delBtn = (td, fn) => { const b = el('button', btnCss, '删除'); b.addEventListener('click', fn); td.appendChild(b); };

    container.appendChild(el('p', 'font-weight:600;margin:0 0 6px;font-size:14px;', 'XDB 属性路由'));

    /* ---- 总开关 + 状态 ---- */
    {
      const r = row();
      const box = el('input'); box.type = 'checkbox'; box.checked = s.enabled;
      box.addEventListener('change', () => { this.setEnabled(box.checked); rerender(); });
      r.append(box, el('span', '', '启用'), el('button', btnCss, '刷新状态'));
      r.lastChild.addEventListener('click', rerender);
    }
    const status = el('p', 'margin:2px 0 4px;font-size:11px;opacity:.65;line-height:1.5;');
    const n = this.patches.length;
    const where = this.lastPatchInfo ? '，首个命中库：' + this.lastPatchInfo.lib : '';
    status.textContent = !s.enabled ? '状态：已关闭（原生行为）' : n > 0 ? `状态：运行中，已接管原型 ${n} 处${where}` : '状态：等待 XDB 视图挂载（打开任意数据库视图后自动生效）';
    container.appendChild(status);

    /* ---- 全局默认模式 ---- */
    section('全局默认模式', '未被下方规则命中的 (库, 视图, 字段) 使用此模式。router=按行类型取路由表值域（拿不到类型时退回视图 / 库级）；declared=仅库内 options.items（同样按类型收窄）；native=Components 原生（声明值∪全库值）。');
    {
      const r = row();
      const sel = el('select', selectCss);
      for (const m of MODES) { const o = el('option', '', MODE_LABEL[m]); o.value = m; if (s.defaultMode === m) o.selected = true; sel.appendChild(o); }
      sel.addEventListener('change', () => { s.defaultMode = sel.value; this.scheduleSave(); });
      const box = el('input'); box.type = 'checkbox'; box.checked = s.fallbackWhenNoItems;
      box.addEventListener('change', () => { s.fallbackWhenNoItems = box.checked; this.scheduleSave(); });
      const box2 = el('input'); box2.type = 'checkbox'; box2.checked = s.log;
      box2.addEventListener('change', () => { s.log = box2.checked; this.scheduleSave(); });
      r.append(sel, el('span', '', '｜'), box, el('span', '', '无声明值时回退原生'), el('span', '', '｜'), box2, el('span', '', '记录决策日志'));
      const box3 = el('input'); box3.type = 'checkbox'; box3.checked = s.viewAware;
      box3.addEventListener('change', () => { s.viewAware = box3.checked; this.scheduleSave(); });
      const box4 = el('input'); box4.type = 'checkbox'; box4.checked = s.rowBound;
      box4.addEventListener('change', () => { s.rowBound = box4.checked; this.scheduleSave(); });
      const box5 = el('input'); box5.type = 'checkbox'; box5.checked = s.enforce;
      box5.addEventListener('change', () => { s.enforce = box5.checked; this.scheduleSave(); });
      r.append(el('span', '', '｜'), box3, el('span', '', '按激活视图收窄'), el('span', '', '｜'), box4, el('span', '', '按行类型绑定（读编辑行的 Type）'), el('span', '', '｜'), box5, el('span', '', '拒写越界值'));
    }

    /* ---- 路由表：路径 + 可视化编辑 ---- */
    section('路由表（router 模式的值域来源）', 'Markdown 笔记，按「## 值域 / 目录映射 / 字段类型 / 并集库 / 例外说明」五个标题定位；下面直接编辑表格，保存会写回笔记（frontmatter 与表格外的文字保留）。也可以在 Obsidian 里直接改那篇笔记。');
    {
      const r = row();
      const inp = el('input', inputCss); inp.value = s.routerPath; inp.placeholder = '属性路由表.md（留空 = 不使用路由表）';
      inp.addEventListener('change', () => { s.routerPath = inp.value.trim() || DEFAULTS.routerPath; this.scheduleSave(); void this.loadRouter().then(() => this.watchRouter()).then(rerender); });
      const b = el('button', btnCss, '从文件重新加载');
      b.addEventListener('click', () => void this.loadRouter().then(rerender));
      const b2 = el('button', btnCss + (this.routerDirty ? 'font-weight:700;' : ''), '保存到文件');
      b2.addEventListener('click', () => void this.saveRouter().then(rerender));
      r.append(inp, b, b2);
      const st = el('p', 'margin:2px 0 0;font-size:11px;' + (this.routerStatus.state === 'error' ? 'color:var(--text-error,#c9372c);' : 'opacity:.65;'), (this.routerStatus.message || '未加载') + (this.routerDirty ? '　（有未保存的修改）' : ''));
      container.appendChild(st);
    }
    const rows = this.routerRows;
    const markDirty = () => { this.routerDirty = true; };
    const bind = (input, fn) => { input.addEventListener('change', () => { fn(input.value); markDirty(); }); };
    {
      const r = row();
      r.appendChild(el('span', 'font-weight:600;font-size:12px;', '值域（字段 × 类型 → 允许值，用 / 分隔）'));
      const add = el('button', btnCss, '+ 行');
      add.addEventListener('click', () => { rows.domains.push({ field: '', type: '', values: '' }); markDirty(); rerender(); });
      r.appendChild(add);
      const t = table(['字段', '类型', '允许值'], ['22%', '14%', '52%']);
      rows.domains.forEach((d, i) => {
        const { tds, tdDel } = trRow(t, ['22%', '14%', '52%']);
        const a = el('input', cellInputCss); a.value = d.field; a.placeholder = 'Status'; bind(a, (v) => { d.field = v; });
        const b = el('input', cellInputCss); b.value = d.type; b.placeholder = 'note'; bind(b, (v) => { d.type = v; });
        const c = el('input', cellInputCss); c.value = d.values; c.placeholder = 'Inbox / Draft / Final'; bind(c, (v) => { d.values = v; });
        tds[0].appendChild(a); tds[1].appendChild(b); tds[2].appendChild(c);
        delBtn(tdDel, () => { rows.domains.splice(i, 1); markDirty(); rerender(); });
      });
    }
    {
      const r = row();
      r.appendChild(el('span', 'font-weight:600;font-size:12px;', '目录映射（库 filter 里出现该目录 → scope 类型）'));
      const add = el('button', btnCss, '+ 行');
      add.addEventListener('click', () => { rows.folderTypes.push({ dir: '', type: '' }); markDirty(); rerender(); });
      r.appendChild(add);
      const t = table(['目录', '类型'], ['60%', '24%']);
      rows.folderTypes.forEach((d, i) => {
        const { tds, tdDel } = trRow(t, ['60%', '24%']);
        const a = el('input', cellInputCss); a.value = d.dir; a.placeholder = 'Notes'; bind(a, (v) => { d.dir = v; });
        const b = el('input', cellInputCss); b.value = d.type; b.placeholder = 'note'; bind(b, (v) => { d.type = v; });
        tds[0].appendChild(a); tds[1].appendChild(b);
        delBtn(tdDel, () => { rows.folderTypes.splice(i, 1); markDirty(); rerender(); });
      });
    }
    {
      const r = row();
      r.appendChild(el('span', 'font-weight:600;font-size:12px;', '字段类型（同一属性在所有 xdb 的 type 必须一致）'));
      const add = el('button', btnCss, '+ 行');
      add.addEventListener('click', () => { rows.fieldTypes.push({ field: '', type: '' }); markDirty(); rerender(); });
      r.appendChild(add);
      const t = table(['字段', 'xdb 类型'], ['40%', '24%']);
      rows.fieldTypes.forEach((d, i) => {
        const { tds, tdDel } = trRow(t, ['40%', '24%']);
        const a = el('input', cellInputCss); a.value = d.field; a.placeholder = 'Url'; bind(a, (v) => { d.field = v; });
        const sel = el('select', cellInputCss);
        for (const ty of ['text', 'select', 'multi-select', 'formula', 'link', 'boolean', 'date', 'number']) { const o = el('option', '', ty); o.value = ty; if (d.type === ty) o.selected = true; sel.appendChild(o); }
        if (!['text', 'select', 'multi-select', 'formula', 'link', 'boolean', 'date', 'number'].includes(d.type) && d.type) { const o = el('option', '', d.type); o.value = d.type; o.selected = true; sel.appendChild(o); }
        bind(sel, (v) => { d.type = v; });
        tds[0].appendChild(a); tds[1].appendChild(sel);
        delBtn(tdDel, () => { rows.fieldTypes.splice(i, 1); markDirty(); rerender(); });
      });
    }
    {
      const r = row();
      r.appendChild(el('span', 'font-weight:600;font-size:12px;', '关联映射（关联字段的值应指向哪种类型的页；- 表示只要求存在）'));
      const add = el('button', btnCss, '+ 行');
      add.addEventListener('click', () => { rows.links.push({ field: '', type: '' }); markDirty(); rerender(); });
      r.appendChild(add);
      const t = table(['字段', '期望类型'], ['40%', '24%']);
      rows.links.forEach((d, i) => {
        const { tds, tdDel } = trRow(t, ['40%', '24%']);
        const a = el('input', cellInputCss); a.value = d.field; a.placeholder = 'Areas'; bind(a, (v) => { d.field = v; });
        const b = el('input', cellInputCss); b.value = d.type; b.placeholder = 'area 或 -'; bind(b, (v) => { d.type = v; });
        tds[0].appendChild(a); tds[1].appendChild(b);
        delBtn(tdDel, () => { rows.links.splice(i, 1); markDirty(); rerender(); });
      });
    }
    {
      const r = row();
      r.appendChild(el('span', 'font-weight:600;font-size:12px;', '并集库 / 例外说明（每行一条）'));
      container.appendChild(el('p', 'margin:0 0 2px;font-size:11px;opacity:.6;', '并集库：跨类型的库，select 选项只要求 ⊆ 值域并集。例外说明：`键：说明`，仅作记录。'));
      const ta = el('textarea', 'width:100%;height:56px;font-size:12px;padding:4px;box-sizing:border-box;font-family:var(--font-monospace);');
      ta.value = rows.unionLibraries.join('\n'); ta.placeholder = 'db/01-inbox.xdb';
      bind(ta, (v) => { rows.unionLibraries = v.split('\n').map((x) => x.trim()).filter(Boolean); });
      container.appendChild(ta);
      const ta2 = el('textarea', 'width:100%;height:56px;font-size:12px;padding:4px;box-sizing:border-box;font-family:var(--font-monospace);margin-top:4px;');
      ta2.value = rows.exceptions.join('\n'); ta2.placeholder = 'Status|paper：已清理';
      bind(ta2, (v) => { rows.exceptions = v.split('\n').map((x) => x.trim()).filter(Boolean); });
      container.appendChild(ta2);
    }

    /* ---- 规则表 ---- */
    section('库级 / 视图层 / 字段级规则', '最具体者优先：库精确 > 库通配（* 任意串）；视图精确 > 视图通配 > *；字段精确 > *。custom 模式在「值」列填候选值，用 | 分隔。');
    const rt = table(['库（vault 相对路径，支持 * ?）', '视图（标签名，* 任意）', '字段', '模式', '值（仅 custom）'], ['34%', '16%', null, null, '22%']);
    s.rules.forEach((rule, idx) => {
      const { tds, tdDel } = trRow(rt, ['34%', '16%', null, null, '22%']);
      const lib = el('input', cellInputCss); lib.value = rule.library; lib.placeholder = 'db/20-notes.xdb 或 db/sub/*';
      lib.addEventListener('change', () => { rule.library = lib.value.trim(); this.scheduleSave(); });
      const vw = el('input', cellInputCss); vw.value = rule.view || '*'; vw.placeholder = '*';
      vw.addEventListener('change', () => { rule.view = vw.value.trim() || '*'; this.scheduleSave(); });
      const fld = el('input', cellInputCss.replace('width:100%', 'width:80px')); fld.value = rule.field; fld.placeholder = '*';
      fld.addEventListener('change', () => { rule.field = fld.value.trim() || '*'; this.scheduleSave(); });
      const mode = el('select', cellInputCss.replace('width:100%', ''));
      for (const m of MODES) { const o = el('option', '', MODE_LABEL[m]); o.value = m; if (rule.mode === m) o.selected = true; mode.appendChild(o); }
      const vals = el('input', cellInputCss); vals.value = (rule.values || []).join(' | '); vals.disabled = rule.mode !== 'custom'; vals.placeholder = 'Inbox | Final';
      mode.addEventListener('change', () => { rule.mode = mode.value; if (rule.mode !== 'custom') rule.values = []; vals.disabled = rule.mode !== 'custom'; this.scheduleSave(); });
      vals.addEventListener('change', () => { rule.values = vals.value.split('|').map((x) => x.trim()).filter(Boolean); this.scheduleSave(); });
      tds[0].appendChild(lib); tds[1].appendChild(vw); tds[2].appendChild(fld); tds[3].appendChild(mode); tds[4].appendChild(vals);
      delBtn(tdDel, () => { s.rules.splice(idx, 1); this.scheduleSave(); rerender(); });
    });
    {
      const r = row();
      const add = el('button', btnCss, '+ 添加规则');
      add.addEventListener('click', () => { s.rules.push({ library: '', view: '*', field: '*', mode: 'router', values: [] }); this.scheduleSave(); rerender(); });
      const scan = el('button', btnCss, '为已挂载的库 @ 激活标签各生成一条规则');
      scan.addEventListener('click', () => {
        for (const { path, db, el: host } of this.mountedLibraries()) {
          if (path === '?') continue;
          const view = this.activeViewOf(host, db);
          if (!s.rules.some((x) => x.library === path && (x.view || '*') === (view || '*'))) s.rules.push({ library: path, view: view || '*', field: '*', mode: s.defaultMode, values: [] });
        }
        this.scheduleSave(); rerender();
      });
      r.append(add, scan);
    }

    /* ---- 当前库 @ 激活标签的生效情况 ---- */
    const mounted = this.mountedLibraries();
    if (mounted.length) {
      section('已挂载库 @ 激活标签的生效情况', '按当前规则解析出的模式（字段级规则另算）。行级绑定开启时，实际候选按正在编辑那一行的 Type 取域，此处仅展示库/标签级。');
      const ul = el('ul', 'margin:0;padding-left:18px;font-size:11px;opacity:.8;line-height:1.6;');
      for (const { path, db, el: host } of mounted) {
        const view = this.activeViewOf(host, db);
        const rule = this.resolveRule(path, '*', view || '');
        ul.appendChild(el('li', '', `${path} @ ${view || '(无标签)'} → ${MODE_LABEL[rule.mode]}（${rule.source}）`));
      }
      container.appendChild(ul);
    }

    /* ---- 决策日志 ---- */
    if (s.log && this.decisions.length) {
      section('最近决策（最近 15 条）', '每次打开单元格下拉时记录：库 / 字段 / 命中规则 / 返回值数量。');
      const ul = el('ul', 'margin:0;padding-left:18px;font-size:11px;opacity:.8;line-height:1.6;');
      for (const d of this.decisions.slice(0, 15)) { const t = new Date(d.at).toTimeString().slice(0, 8); ul.appendChild(el('li', '', `${t}  ${d.library} › ${d.field}${d.rowType ? ' 行=' + d.rowType : d.view ? ' @' + d.view : ''}  ${MODE_LABEL[d.mode]}（${d.source}）→ ${d.n} 项`)); }
      container.appendChild(ul);
      const r = row();
      r.appendChild(el('button', btnCss, '清空日志')).addEventListener('click', () => { this.decisions = []; rerender(); });
    }
  
    // 界面本地化：渲染后翻译并持续监听变化
    this.trRelease?.();
    this.trRelease = trObserve(container);
}
};

// 便于在 execute_js 里单测解析/渲染
exports.parseRouterText = parseRouterText;
exports.renderRouterText = renderRouterText;
exports.splitDoc = splitDoc;
