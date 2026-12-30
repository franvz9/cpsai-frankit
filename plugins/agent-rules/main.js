const { Plugin } = require('@obsidian-components/ai-api');

/* ================================ UI i18n（中文为源语言；非中文环境显示英文） ================================ */
/* 生成自 scripts/i18n_dicts.py（scripts/build_i18n.py 注入），勿手改本段 */
const UI_EXACT = {
  "Agent 全局规则": "Agent global rules",
  "启用规则注入（总开关）": "Enable rule injection (master switch)",
  "在移动端一律不注入（全局）": "Never inject on mobile (global)",
  "全局排除的 Agent（勾选的 Agent 一条规则都不注入）": "Globally excluded Agents (checked Agents receive no rules at all)",
  "每一条都能单独选平台和 Agent：例如只给桌面、只给移动端、或只给某个 Agent。": "Each rule can target its own platforms and Agents: desktop only, mobile only, or one specific Agent.",
  "规则（每条会追加到系统提示）": "Rules (each one is appended to the system prompt)",
  "+ 新增规则": "+ New rule",
  "新规则": "New rule",
  "未命名规则": "Untitled rule",
  "示例规则（可删除）": "Example rule (deletable)",
  "删除": "Delete",
  "启用此规则": "Enable this rule",
  "规则标题": "Rule title",
  "## 规则标题\\n\\n- 规则内容": "## Rule title\\n\\n- Rule content",
  "Markdown 规则内容": "Rule content (Markdown)",
  "注入范围": "Scope",
  "全部平台": "All platforms",
  "仅桌面": "Desktop only",
  "仅移动端": "Mobile only",
  "只给这些 Agent（不勾 = 所有 Agent）": "Only for these Agents (none checked = all Agents)",
  "留空 = 所有 Agent 都注入": "Leave empty = inject for all Agents",
  "没有可选的 Agent": "No Agents available",
  "[agent-rules] 保存失败": "[agent-rules] Failed to save"
};
const UI_REGEX = [
  [new RegExp("^(.*?)\uff08\u4e0d\u5b58\u5728\uff09$"), "$1 (missing)"],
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
 * agent-rules —— 可配置的 Agent 全局规则注入
 *
 * 机制：messageTransformerManager 给「系统消息」追加内容。
 *   内置 Default / Creator 的 systemPrompt 硬编码在 main.js（writable:false），
 *   改不了；Transformer 是唯一能覆盖全部 Agent（含内置）的入口。
 *
 * 配置（本插件 data.json，出厂只带一条示例规则）：
 *   {
 *     "enabled": true,                     // 总开关
 *     "excludeMobile": false,              // 全局：移动端一律不注入
 *     "excludeAgents": [],                 // 全局排除的 Agent id
 *     "rules": [{
 *       "id": "...", "title": "...", "enabled": true,
 *       "scope": "all" | "desktop" | "mobile",   // 该条规则在哪注入
 *       "agents": ["agent-id"],                  // 该条规则只给这些 Agent（空=全部）
 *       "text": "..."
 *     }]
 *   }
 *
 * 判定顺序（任一条不通过就跳过该规则）：
 *   总开关 → 全局移动端开关 → 全局 Agent 排除 → 规则自身开关
 *   → 规则 scope（桌面/移动）→ 规则 agents 白名单
 */

const DEFAULTS = Object.freeze({
  enabled: true,
  excludeMobile: false,
  excludeAgents: [],
  // 出厂只带一条示例规则，可在设置页改写或删除
  rules: [
    {
      id: 'example-rule',
      title: uiIsEn() ? 'Example rule (deletable)' : '示例规则（可删除）',
      enabled: true,
      scope: 'all',
      agents: [],
      text: uiIsEn()
        ? `## Example rule\n\nWrite here what Agents should follow in every conversation. Each rule is a piece of text appended to the system message.\nA rule can be enabled per platform (all / desktop only / mobile only) and per Agent.`
        : `## 示例规则\n\n在这里写希望 Agent 在每次会话都遵守的规则。每条规则 = 系统消息里追加的一段文字。\n可按平台（全部 / 仅桌面 / 仅移动端）和目标 Agent 单独启用。`,

    },
  ],
});

const SCOPES = ['all', 'desktop', 'mobile'];
const SCOPE_LABEL = { all: '全部平台', desktop: '仅桌面', mobile: '仅移动端' };

/** 单条规则归一化：兼容旧数据（没有 scope / agents 字段）。 */
function normalizeRule(rule, index) {
  const r = rule && typeof rule === 'object' ? rule : {};
  return {
    id: typeof r.id === 'string' && r.id ? r.id : `rule-${index}-${Date.now()}`,
    title: typeof r.title === 'string' && r.title.trim() ? r.title : (uiIsEn() ? 'Untitled rule' : '未命名规则'),
    enabled: r.enabled !== false,
    scope: SCOPES.includes(r.scope) ? r.scope : 'all',
    agents: Array.isArray(r.agents) ? r.agents.filter((x) => typeof x === 'string' && x.trim()) : [],
    text: typeof r.text === 'string' ? r.text : '',
  };
}

/** 从插件 API 读配置，与默认值合并。 */
async function loadConfig(api) {
  let stored;
  try {
    stored = await api.readData();
  } catch {
    stored = undefined;
  }
  const c = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  return {
    enabled: typeof c.enabled === 'boolean' ? c.enabled : DEFAULTS.enabled,
    excludeMobile:
      typeof c.excludeMobile === 'boolean' ? c.excludeMobile : DEFAULTS.excludeMobile,
    excludeAgents: Array.isArray(c.excludeAgents)
      ? c.excludeAgents.filter((x) => typeof x === 'string')
      : [...DEFAULTS.excludeAgents],
    rules:
      Array.isArray(c.rules) && c.rules.length > 0
        ? c.rules.map(normalizeRule)
        : JSON.parse(JSON.stringify(DEFAULTS.rules)),
  };
}

/** 从消息内容中提取纯文本，用于幂等判断。 */
function messageText(message) {
  const content = message?.content;
  if (Array.isArray(content)) {
    return content.map((p) => (typeof p === 'string' ? p : p?.text ?? '')).join('\n');
  }
  return String(content ?? '');
}

/** 规则在系统提示里的「指纹」：去掉 # 的一级标题行。 */
function ruleMarker(rule) {
  const first = String(rule?.text ?? '')
    .split('\n')
    .find((line) => line.trim());
  return (first ?? '').replace(/^#+\s*/, '').trim();
}

exports.default = class AgentRulesPlugin extends Plugin {
  constructor(...args) {
    super(...args);
    this.transformer = undefined;
    this.mtm = undefined;
    this.config = undefined;
    this.settingsContainer = undefined;
    this.appRef = undefined;
    this.agents = [];
  }

  /** 借来的 obsidianApp 句柄：用来判断移动端与列出现有 Agent。 */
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

  /**
   * 是否移动端。
   * 用 Obsidian 自己的 isMobile，不要用 UA / process 猜：
   * 移动端 UA 可被改，process 在不同容器里时有时无，都会判错。
   */
  get isMobile() {
    const v = this.app?.isMobile;
    if (typeof v === 'boolean') return v;
    return isMobileFallback();
  }

  async onResolving() {
    const mtm = this.api.getService('messageTransformerManager');
    if (!mtm) return;

    this.config = await loadConfig(this.api);
    this.mtm = mtm;
    await this.refreshAgents();
    this.api.signal?.throwIfAborted?.();
    this.registerTransformer(mtm);
    this.mountSettings();
  }

  /**
   * 当前会话用的是哪个 Agent。
   * 注意：TurnExecutionContext 上没有 agent 字段，别写 context.agent.id
   * （那会永远 undefined，排除名单形同虚设）。正确来源是会话记录：
   * event.sessionId → session.agent（字符串 id 或内联定义对象）。
   */
  async resolveAgentId(event, context) {
    try {
      const sm = context?.sessionManager;
      const sessionId = event?.sessionId;
      if (!sm?.getById || !sessionId) return '';
      const session = await sm.getById(sessionId);
      const agent = session?.agent;
      if (typeof agent === 'string') return agent;
      if (agent && typeof agent === 'object' && typeof agent.id === 'string') return agent.id;
      return '';
    } catch {
      return '';
    }
  }

  /** 该规则在当前平台/Agent 下是否应该注入。 */
  shouldInject(rule, agentId, isMobile) {
    if (!rule || rule.enabled === false) return false;
    if (typeof rule.text !== 'string' || !rule.text.trim()) return false;

    // 规则自身范围：桌面 / 移动
    if (rule.scope === 'desktop' && isMobile) return false;
    if (rule.scope === 'mobile' && !isMobile) return false;

    // 规则自身 Agent 白名单（留空 = 所有 Agent）
    const only = Array.isArray(rule.agents) ? rule.agents : [];
    if (only.length > 0 && !only.includes(agentId)) return false;

    return true;
  }

  registerTransformer(mtm) {
    this.transformer = {
      // id 需全局唯一：reload 时旧实例可能尚未释放，故加随机后缀
      id: `agent-rules-${Math.random().toString(36).slice(2, 10)}`,
      intent: 'Agent 全局规则',
      match: (event) => event?.payload?.message?.role === 'system',
      transform: async (event, context) => {
        const cfg = this.config;
        if (!cfg || !cfg.enabled) return undefined;

        const isMobile = this.isMobile;
        // 全局：移动端一律不注入
        if (cfg.excludeMobile && isMobile) return undefined;

        // 全局：按 Agent 排除
        const agentId = await this.resolveAgentId(event, context);
        if (agentId && cfg.excludeAgents.includes(agentId)) return undefined;

        // 逐条判定（平台 + Agent 白名单 + 启用状态）
        const existing = messageText(event.payload.message);
        const parts = [];
        for (const rule of cfg.rules || []) {
          if (!this.shouldInject(rule, agentId, isMobile)) continue;
          // 幂等：该条规则已经在系统消息里就跳过
          const marker = ruleMarker(rule);
          if (marker && existing.includes(marker)) continue;
          parts.push(rule.text.trim());
        }
        if (parts.length === 0) return undefined;

        return {
          type: 'append',
          content: [{ type: 'text', text: parts.join('\n\n') }],
        };
      },
    };
    mtm.register(this.transformer);
  }

  /** 设置界面。 */
  mountSettings() {
    const plugin = this;
    // Components 新版 API：setSettingsView 已移除，改为注册到设置面板（外部插件分组）。
    // 返回的释放函数由框架在插件卸载时自动调用；这里保存只为重复挂载时先释放旧的。
    this.settingsRelease?.();
    this.settingsRelease = this.api.settingsPanel.registerItem({
      groupId: 'external-plugins',
      renderer: class {
        async mount(container) {
          this.container = container;
          // 拉一次 Agent 列表，给输入框做提示（list() 是异步的）
          await plugin.refreshAgents();
          if (!this.container) return;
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

  /** 可用 Agent（id + 展示名）。list() 是异步的，开机与打开设置时各拉一次。 */
  async refreshAgents() {
    try {
      const mgr = this.api.getService('agentManager');
      const list = await mgr?.list?.();
      this.agents = Array.isArray(list)
        ? list
            .map((a) => {
              const id = typeof a === 'string' ? a : a?.id;
              if (!id) return null;
              const name = (typeof a === 'object' && a?.name) || shortAgentId(id);
              return { id, name };
            })
            .filter(Boolean)
        : [];
    } catch {
      this.agents = [];
    }
    return this.agents;
  }

  /**
   * Agent 选择器：把已知 Agent 列成勾选项，不用手输 id。
   * 已选但已不存在的 Agent（比如换了文件名）也列出来，否则用户无法取消它。
   */
  buildAgentPicker(doc, { label, hint, selected, onChange }) {
    const box = doc.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;gap:6px;';

    const lbl = doc.createElement('div');
    lbl.textContent = label;
    lbl.style.cssText = 'font-size:12px;opacity:.7;';
    box.appendChild(lbl);

    const known = this.agents ?? [];
    const knownIds = new Set(known.map((a) => a.id));
    const options = [
      ...known,
      ...(selected ?? []).filter((id) => !knownIds.has(id)).map((id) => ({ id, name: `${shortAgentId(id)}（不存在）` })),
    ];

    if (options.length === 0) {
      const empty = doc.createElement('div');
      empty.textContent = hint || '没有可选的 Agent';
      empty.style.cssText = 'font-size:11px;opacity:.55;';
      box.appendChild(empty);
      return box;
    }

    const list = doc.createElement('div');
    list.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px 14px;';

    const chosen = new Set(selected ?? []);
    for (const a of options) {
      const row = doc.createElement('label');
      row.style.cssText =
        'display:inline-flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;';
      const cb = doc.createElement('input');
      cb.type = 'checkbox';
      cb.checked = chosen.has(a.id);
      cb.addEventListener('change', () => {
        if (cb.checked) chosen.add(a.id);
        else chosen.delete(a.id);
        onChange([...chosen]);
      });
      const span = doc.createElement('span');
      span.textContent = a.name;
      span.title = a.id;
      row.append(cb, span);
      list.appendChild(row);
    }
    box.appendChild(list);

    if (hint) {
      const tip = doc.createElement('div');
      tip.textContent = hint;
      tip.style.cssText = 'font-size:11px;opacity:.55;';
      box.appendChild(tip);
    }
    return box;
  }

  renderSettings(container) {
    const doc = container.ownerDocument;
    this.settingsContainer = container;
    container.textContent = '';
    const cfg = this.config;

    const wrap = doc.createElement('div');
    wrap.className = 'xdb--AgentRules';
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:16px;padding:4px 0;';

    // ---- 全局 ----
    wrap.appendChild(
      this.buildToggle(doc, '启用规则注入（总开关）', cfg.enabled, async (v) => {
        cfg.enabled = v;
        await this.save();
      })
    );

    wrap.appendChild(
      this.buildToggle(doc, '在移动端一律不注入（全局）', cfg.excludeMobile, async (v) => {
        cfg.excludeMobile = v;
        await this.save();
      })
    );

    wrap.appendChild(
      this.buildAgentPicker(doc, {
        label: '全局排除的 Agent（勾选的 Agent 一条规则都不注入）',
        hint: '留空 = 所有 Agent 都注入',
        selected: cfg.excludeAgents,
        onChange: async (ids) => {
          cfg.excludeAgents = ids;
          await this.save();
        },
      })
    );

    // ---- 规则列表 ----
    const head = doc.createElement('div');
    head.textContent = '规则（每条会追加到系统提示）';
    head.style.cssText = 'font-weight:600;margin-top:8px;';
    wrap.appendChild(head);

    const scopeHint = doc.createElement('div');
    scopeHint.textContent =
      '每一条都能单独选平台和 Agent：例如只给桌面、只给移动端、或只给某个 Agent。';
    scopeHint.style.cssText = 'font-size:12px;opacity:.65;margin-top:-8px;';
    wrap.appendChild(scopeHint);

    (cfg.rules || []).forEach((rule, idx) => {
      wrap.appendChild(this.buildRuleCard(doc, rule, idx));
    });

    // ---- 新增 ----
    const add = doc.createElement('button');
    add.textContent = '+ 新增规则';
    add.style.cssText =
      'align-self:flex-start;padding:6px 12px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--interactive-normal);color:var(--text-normal);cursor:pointer;';
    add.addEventListener('click', async () => {
      cfg.rules.push({
        id: `rule-${Date.now()}`,
        title: '新规则',
        enabled: true,
        scope: 'all',
        agents: [],
        text: '## 规则标题\n\n- 规则内容',
      });
      await this.save();
      this.renderSettings(container);
    });
    wrap.appendChild(add);

    container.appendChild(wrap);
  
    // 界面本地化：渲染后翻译并持续监听变化
    this.trRelease?.();
    this.trRelease = trObserve(container);
}

  buildToggle(doc, label, checked, onChange) {
    const row = doc.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.checked = !!checked;
    box.addEventListener('change', () => onChange(box.checked));
    const span = doc.createElement('span');
    span.textContent = label;
    row.append(box, span);
    return row;
  }

  buildRuleCard(doc, rule, idx) {
    const card = doc.createElement('div');
    card.style.cssText =
      'border:1px solid var(--background-modifier-border);border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px;background:var(--background-secondary);';

    // 第一行：启用 + 标题 + 删除
    const top = doc.createElement('div');
    top.style.cssText = 'display:flex;align-items:center;gap:8px;';

    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.checked = rule.enabled !== false;
    box.title = '启用此规则';
    box.addEventListener('change', async () => {
      rule.enabled = box.checked;
      await this.save();
    });

    const title = doc.createElement('input');
    title.type = 'text';
    title.value = rule.title || '';
    title.placeholder = '规则标题';
    title.style.cssText =
      'flex:1;padding:5px 8px;border-radius:5px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);font-size:13px;font-weight:600;';
    title.addEventListener('change', async () => {
      rule.title = title.value;
      await this.save();
    });

    const del = doc.createElement('button');
    del.textContent = '删除';
    del.style.cssText =
      'padding:4px 10px;border-radius:5px;border:1px solid var(--text-error);color:var(--text-error);background:transparent;cursor:pointer;font-size:12px;';
    del.addEventListener('click', async () => {
      this.config.rules.splice(idx, 1);
      await this.save();
      if (this.settingsContainer) this.renderSettings(this.settingsContainer);
    });

    top.append(box, title, del);

    // 第二行：注入范围 + 该条规则的 Agent 白名单
    const scopeRow = doc.createElement('div');
    scopeRow.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;';

    const scopeLabel = doc.createElement('span');
    scopeLabel.textContent = '注入范围';
    scopeLabel.style.cssText = 'font-size:12px;opacity:.7;';

    const scope = doc.createElement('select');
    scope.style.cssText =
      'padding:4px 8px;border-radius:5px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);font-size:12px;';
    for (const key of SCOPES) {
      const opt = doc.createElement('option');
      opt.value = key;
      opt.textContent = SCOPE_LABEL[key];
      opt.selected = (rule.scope || 'all') === key;
      scope.appendChild(opt);
    }
    scope.addEventListener('change', async () => {
      rule.scope = SCOPES.includes(scope.value) ? scope.value : 'all';
      await this.save();
    });

    scopeRow.append(scopeLabel, scope);

    // 第三行：正文
    const area = doc.createElement('textarea');
    area.value = rule.text || '';
    area.rows = 8;
    area.placeholder = 'Markdown 规则内容';
    area.style.cssText =
      'width:100%;padding:8px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);font-family:var(--font-monospace);font-size:12px;line-height:1.5;resize:vertical;';
    area.addEventListener('change', async () => {
      rule.text = area.value;
      await this.save();
    });

    const picker = this.buildAgentPicker(doc, {
      label: '只给这些 Agent（不勾 = 所有 Agent）',
      selected: rule.agents,
      onChange: async (ids) => {
        rule.agents = ids;
        await this.save();
      },
    });

    card.append(top, scopeRow, picker, area);
    return card;
  }

  async save() {
    try {
      await this.api.writeData(this.config);
    } catch (e) {
      console.warn('[agent-rules] 保存失败', e);
    }
  }

  onDisposing() {
    this.settingsContainer = undefined;
    if (!this.transformer) return;
    // 注意：onDisposing 阶段 api.getService 会抛，必须用注册时缓存的引用
    try {
      this.mtm?.unregister(this.transformer);
    } catch {
      /* ignore */
    }
    this.transformer = undefined;
    this.mtm = undefined;
  }
};

/** isMobile 兜底：仅当拿不到 Obsidian 的 isMobile 时使用。 */
function isMobileFallback() {
  try {
    if (typeof process !== 'undefined' && process?.platform) return false;
  } catch {
    /* ignore */
  }
  const ua = globalThis?.navigator?.userAgent ?? '';
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
}

/** 内置 Agent 的 id 是 xdb-ai://extensions/agents/xxx，展示时只留末段。 */
function shortAgentId(id) {
  return String(id ?? '').replace(/^xdb-ai:\/\/extensions\/agents\//, '');
}
