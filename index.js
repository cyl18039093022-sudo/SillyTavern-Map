import { MapCore } from './map-core.mjs';
import { JAPAN_BUREAU_PRESET } from './presets/japan-bureau.mjs';
import { fetchAuxModels, callAuxMapExtractor, testAuxConnection } from './aux-api.mjs';

const MODULE_ID = 'tw_universal_map';
const PROMPT_KEY = 'tw_universal_map_prompt';
const META_KEY = 'tw_universal_map_v1';
const LOCAL_KEY_PREFIX = 'tw_ext_map_chat_v1_';
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;
const MAX_FLOORS_PER_BATCH = 16;
const MAX_UNDO_STEPS = 20;

const TAG_GLOBAL_REGEX = /<(?:map_pos|map_add|map_prop|map_npc|map_note)>[\s\S]*?<\/(?:map_pos|map_add|map_prop|map_npc|map_note)>/gi;

const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  updateMode: 'main',
  autoInject: true,
  injectDepth: 1,
  hideMessageTags: true,
  showFab: true,
  defaultStarter: 'blank',
  auxApiFormat: 'openai',
  auxApiUrl: '',
  auxApiKey: '',
  auxModel: '',
  auxCachedModels: [],
  auxAutoTrigger: true,
  auxAutoEveryTurns: 1,
  auxContextTurns: 2
});

const STARTER_OPTIONS = [
  { value: 'blank', label: '空白随剧情生长（通用推荐）' },
  { value: 'japan_bureau', label: '日本全域 · 纯世界图（AI 随剧情生长）' },
  { value: 'modern', label: '现代都市（随机骨架）' },
  { value: 'fantasy', label: '西幻冒险（随机骨架）' },
  { value: 'xianxia', label: '修仙九州（随机骨架）' },
  { value: 'cyber', label: '赛博废土（随机骨架）' }
];

let isBootstrapped = false;
let mapData = null;
let undoStack = [];
let lastProcessedSig = '';
let lastAuxProcessedSig = '';
let scanTimer = null;
let chatObserver = null;
let activeAuxController = null;
let auxInFlight = false;
const eventCleanups = [];
const domCleanups = [];
const refs = {};

const uiState = {
  open: false,
  viewLayer: 'region',
  activeRegionKey: '',
  activeDistrictKey: '',
  activeLocationKey: '',
  selectedKey: '',
  fogOfWar: true,
  showDataDrawer: false,
  showRedrawDrawer: false,
  showSearchDrawer: false,
  editMode: false,
  searchQuery: '',
  searchScope: 'all',
  pendingDeleteKey: '',
  mobileSheetExpanded: false,
  cameras: {
    world: { cx: 500, cy: 310, zoom: 1 },
    region: { cx: 500, cy: 310, zoom: 1 },
    building: { cx: 500, cy: 310, zoom: 1 },
    scene: { cx: 400, cy: 260, zoom: 1 }
  }
};

// --- 宿主上下文与设置管理 ---

function getContextSafe() {
  try {
    return globalThis.SillyTavern?.getContext?.() || null;
  } catch {
    return null;
  }
}

function getUserPersonaName() {
  const ctx = getContextSafe();
  const fromCtx = (ctx && typeof ctx.name1 === 'string') ? ctx.name1.trim() : '';
  if (fromCtx && fromCtx !== '主角') return fromCtx;
  try {
    if (typeof document !== 'undefined') {
      const domName = document.querySelector('#your_name')?.value?.trim() || '';
      if (domName && domName !== '主角') return domName;
    }
  } catch {}
  return '我';
}

function syncPlayerPersonaName(data) {
  if (!data || !data.atlas || !Array.isArray(data.atlas.actors)) return;
  const realName = getUserPersonaName();
  for (const act of data.atlas.actors) {
    if (act && act.actorKey === 'player') {
      act.displayName = realName;
    }
  }
}

function getSettings() {
  let lsFallback = null;
  try {
    const cached = localStorage.getItem(MODULE_ID + '_settings');
    if (cached) lsFallback = JSON.parse(cached);
  } catch {}

  const ctx = getContextSafe();
  if (ctx && ctx.extensionSettings && typeof ctx.extensionSettings === 'object') {
    const existing = ctx.extensionSettings[MODULE_ID];
    if (!existing || typeof existing !== 'object') {
      ctx.extensionSettings[MODULE_ID] = { ...DEFAULT_SETTINGS, ...(lsFallback && typeof lsFallback === 'object' ? lsFallback : {}) };
    } else {
      ctx.extensionSettings[MODULE_ID] = { ...DEFAULT_SETTINGS, ...existing };
    }
    return ctx.extensionSettings[MODULE_ID];
  }
  return { ...DEFAULT_SETTINGS, ...(lsFallback && typeof lsFallback === 'object' ? lsFallback : {}) };
}

function persistSettings(patch) {
  const settings = getSettings();
  if (patch && typeof patch === 'object') {
    Object.assign(settings, patch);
  }
  const ctx = getContextSafe();
  if (ctx && ctx.extensionSettings && typeof ctx.extensionSettings === 'object') {
    ctx.extensionSettings[MODULE_ID] = settings;
    try {
      ctx.saveSettingsDebounced?.();
    } catch {}
  }
  try {
    localStorage.setItem(MODULE_ID + '_settings', JSON.stringify(settings));
  } catch {}
  return settings;
}

let modalToastTimer = null;

function showModalToast(message, type = 'info', sticky = false) {
  if (!refs.toastBox) return;
  if (modalToastTimer) {
    clearTimeout(modalToastTimer);
    modalToastTimer = null;
  }
  const safeType = /^(info|success|warning|error)$/.test(type) ? type : 'info';
  refs.toastBox.textContent = String(message || '');
  refs.toastBox.className = `tw-ext-map-toast is-${safeType} is-visible`;
  if (!sticky) {
    modalToastTimer = setTimeout(() => {
      modalToastTimer = null;
      if (refs.toastBox) refs.toastBox.classList.remove('is-visible');
    }, safeType === 'error' || safeType === 'warning' ? 5000 : 3200);
  }
}

function notifyHost(message, type = 'info', sticky = false) {
  try {
    const t = globalThis.toastr;
    if (t && typeof t[type] === 'function') {
      t[type](message, '地图');
    }
  } catch {}
  if (refs.statusText) {
    refs.statusText.textContent = message;
  }
  showModalToast(message, type, sticky);
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'checked') node.checked = Boolean(v);
      else if (k === 'value') node.value = String(v);
      else if (k === 'hidden') node.hidden = Boolean(v);
      else if (k.startsWith('on') && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else {
        node.setAttribute(k, String(v));
      }
    }
  }
  if (Array.isArray(children)) {
    for (const child of children) {
      if (child === null || child === undefined) continue;
      if (typeof child === 'string') node.appendChild(document.createTextNode(child));
      else node.appendChild(child);
    }
  }
  return node;
}

// --- 通用起步地图与预设工厂 ---

function createBlankGrowingMap(chatTitle) {
  const title = chatTitle ? `${chatTitle} · 2D 舆图` : '当前旅程 · 2D 舆图';
  const loc = {
    key: 'loc_start',
    name: '初始地点',
    scale: 'room',
    status: 'visited',
    parent: 'reg_start',
    sceneKey: 'scene_loc_start',
    brief: '旅程起点。随着剧情推进，AI 输出新地点后会自动在此生长连通。',
    position: [500, 310],
    terrain: 'urban'
  };
  const data = {
    schemaVersion: MapCore.SCHEMA_VERSION,
    revision: 1,
    meta: {
      title,
      theme: 'modern',
      size: 'compact',
      seed: 'blank-grow',
      updatedAt: new Date().toISOString()
    },
    atlas: {
      locations: [
        {
          key: 'world_root',
          name: title,
          scale: 'world',
          status: 'visited',
          parent: null,
          brief: '随剧情自动生长的通用 2D 舆图。',
          position: [500, 310],
          terrain: 'plains'
        },
        {
          key: 'reg_start',
          name: '当前区域',
          scale: 'region',
          status: 'visited',
          parent: 'world_root',
          brief: '默认起步区域，后续新探索的地区与地点会自动挂接进来。',
          position: [500, 310],
          terrain: 'urban'
        },
        loc
      ],
      links: [],
      actors: [
        { actorKey: 'player', displayName: getUserPersonaName(), locationKey: 'loc_start' }
      ]
    },
    scenes: {}
  };
  const sc = MapCore.generateSceneForLocation(loc, data, 'init');
  data.scenes[sc.key] = sc;
  loc.sceneKey = sc.key;
  MapCore.syncHierarchyVisited(data);
  return data;
}

function buildStarterMap(starterKey, seedOverride) {
  const ctx = getContextSafe();
  const charName = ctx?.name2 ? String(ctx.name2).trim() : '';

  if (starterKey === 'japan_bureau') {
    const ck = MapCore.validateMapData(JSON.parse(JSON.stringify(JAPAN_BUREAU_PRESET)));
    if (ck.ok) {
      syncPlayerPersonaName(ck.data);
      return ck.data;
    }
  }
  if (starterKey === 'modern' || starterKey === 'fantasy' || starterKey === 'xianxia' || starterKey === 'cyber') {
    const seed = seedOverride || `${starterKey}-${Date.now().toString().slice(-4)}`;
    const gen = MapCore.generateMap({ theme: starterKey, size: 'standard', seed });
    syncPlayerPersonaName(gen);
    return gen;
  }
  return createBlankGrowingMap(charName);
}

function getCurrentChatId() {
  const ctx = getContextSafe();
  if (ctx) {
    if (ctx.chatId) return String(ctx.chatId);
    if (ctx.groupId) return 'group_' + String(ctx.groupId);
    if (ctx.characterId !== undefined && ctx.characterId !== null) {
      return 'char_' + String(ctx.characterId);
    }
  }
  return 'default_chat';
}

// --- 聊天独立存档读写（chatMetadata 优先 + localStorage 兜底） ---

function loadMapStateForChat() {
  const ctx = getContextSafe();
  const settings = getSettings();
  let loaded = null;

  // 1. 优先从 SillyTavern 当前聊天的 chatMetadata 读取（绝不跨聊天缓存引用）
  try {
    const meta = ctx?.chatMetadata;
    if (meta && meta[META_KEY]) {
      const raw = typeof meta[META_KEY] === 'string' ? JSON.parse(meta[META_KEY]) : meta[META_KEY];
      const ck = MapCore.validateMapData(raw);
      if (ck.ok) loaded = ck.data;
    }
  } catch {}

  // 2. 本地按 chatId 隔离兜底
  if (!loaded) {
    try {
      const lsRaw = localStorage.getItem(LOCAL_KEY_PREFIX + getCurrentChatId());
      if (lsRaw) {
        const ckLs = MapCore.validateMapData(JSON.parse(lsRaw));
        if (ckLs.ok) loaded = ckLs.data;
      }
    } catch {}
  }

  // 3. 新聊天按用户默认起步预设生成
  if (!loaded) {
    loaded = buildStarterMap(settings.defaultStarter || 'blank');
  }

  mapData = loaded;
  undoStack = [];
  syncPlayerPersonaName(mapData);
  alignPointersToPlayer();
  if (!uiState.activeDistrictKey) {
    uiState.viewLayer = 'world';
  }
  fitCameraToContent('world');
  fitCameraToContent('region');
  fitCameraToContent('building');
  fitCameraToContent('scene');
  syncExtensionPrompt();
}

function saveMapStateForChat() {
  if (!mapData) return;
  mapData.meta = mapData.meta || {};
  mapData.meta.updatedAt = new Date().toISOString();

  let serialized = '';
  try {
    serialized = JSON.stringify(mapData);
  } catch {
    return;
  }

  const ctx = getContextSafe();
  try {
    if (ctx && ctx.chatMetadata && typeof ctx.chatMetadata === 'object') {
      ctx.chatMetadata[META_KEY] = JSON.parse(serialized);
      ctx.saveMetadata?.();
    }
  } catch {}

  try {
    localStorage.setItem(LOCAL_KEY_PREFIX + getCurrentChatId(), serialized);
  } catch {}

  syncExtensionPrompt();
}

// --- 自动提示词注入（适配 Gemini 4 全系模型，支持一键开关与卸载清理） ---

function buildAutoInjectPrompt(data) {
  if (!data) return '';
  const pLoc = MapCore.findLocation(data, MapCore.getPlayerLocationKey(data));
  const pReg = pLoc ? MapCore.findLocation(data, pLoc.parent) : null;
  const regions = MapCore.getRegions(data);

  const lines = [];
  lines.push('[2D 实时舆图联动指令 · 自动注入]');
  lines.push(`世界图名：${(data.meta && data.meta.title) || '当前旅程舆图'}`);
  if (pLoc) {
    lines.push(`当前位置：${pReg ? `${pReg.name} / ` : ''}${pLoc.name}`);
    if (pLoc.brief) lines.push(`当前场景概况：${pLoc.brief}`);
    const nbs = MapCore.getConnectedNeighbors(data, pLoc.key);
    if (nbs.length) {
      lines.push('直接相连去处：' + nbs.map(n => `${n.target.name}(${n.link.label || '相连'})`).join('、'));
    }
  }

  if (regions.length) {
    lines.push('已知地理骨架（引用已有地点请优先复用原名）：');
    for (const reg of regions.slice(0, 10)) {
      const subs = MapCore.getLocationsInRegion(data, reg.key);
      const subNames = subs.slice(0, 12).map(s => s.name).join('、') || '暂无细化地点';
      lines.push(`- ${reg.name}：${subNames}`);
    }
  }

  lines.push('');
  lines.push('【输出规范（适配含思维链模型）】');
  lines.push('1. 请勿在 <thought>/<thinking> 思考过程内输出任何地图标记，仅在正式回复最末尾附带。');
  lines.push(`2. 每轮正式回复末尾，用一行标注 ${getUserPersonaName()} 当前所在位置：`);
  lines.push('   <map_pos>地点: 当前地点名</map_pos>');
  lines.push('3. 当剧情首次踏入地图里尚未出现的新地点时，在 <map_pos> 之前先附带一行新增声明（直接写自然中文名称与环境说明即可，本地素材库会自动精准匹配 60 套建筑与街区平面图，无需输出坐标）：');
  lines.push('   <map_add>名称: 新地点名 | 所属: 地区名 | 片区: 所属片区名(具体建筑选填) | 相连: 相邻已有地点名 | 简介: 一句话环境说明</map_add>');
  lines.push('4. 若在当前场景中出现重要新物件、机关、线索或异常点，可按需附带一行：');
  lines.push('   <map_prop>名称: 物件名 | 样式: 自然中文物件类型(如深渊裂隙/警戒线/魔法阵/沙发/贩卖机/遮阳伞) | 位置: 中央/左上/右上/左下/右下</map_prop>');
  lines.push('5. 如本轮未发生位置变动，保持输出当前所在位置的 <map_pos> 即可，无需重复 <map_add>。');

  return lines.join('\n');
}

function clearExtensionPrompt() {
  const ctx = getContextSafe();
  if (!ctx || typeof ctx.setExtensionPrompt !== 'function') return;
  const pos = ctx.extension_prompt_types?.IN_CHAT ?? 1;
  const role = ctx.extension_prompt_roles?.SYSTEM ?? 0;
  try {
    ctx.setExtensionPrompt(PROMPT_KEY, '', pos, 0, false, role);
  } catch {}
}

function syncExtensionPrompt() {
  const ctx = getContextSafe();
  const settings = getSettings();
  if (!ctx || typeof ctx.setExtensionPrompt !== 'function') {
    updateInjectBadge();
    return;
  }

  // 切换到独立副 API 模式时，强制清空对主模型的提示词注入，确保零占用主模型额度
  if (!settings.enabled || settings.updateMode === 'aux_api' || !settings.autoInject || !mapData) {
    clearExtensionPrompt();
    updateInjectBadge();
    return;
  }

  const pos = ctx.extension_prompt_types?.IN_CHAT ?? 1;
  const role = ctx.extension_prompt_roles?.SYSTEM ?? 0;
  const depth = Math.max(0, Math.min(20, Number.isFinite(Number(settings.injectDepth)) ? Number(settings.injectDepth) : 1));
  const promptText = buildAutoInjectPrompt(mapData);

  try {
    // 严格遵守 SillyTavern 签名：setExtensionPrompt(key, value, position, depth, scan, role)
    ctx.setExtensionPrompt(PROMPT_KEY, promptText, pos, depth, false, role);
  } catch {}
  updateInjectBadge();
}

function updateInjectBadge() {
  if (!refs.injectBadge) return;
  const settings = getSettings();
  if (!settings.enabled) {
    refs.injectBadge.textContent = '扩展已暂停';
    refs.injectBadge.classList.add('is-off');
    return;
  }
  if (settings.updateMode === 'aux_api') {
    if (auxInFlight) {
      refs.injectBadge.textContent = '副API解析中…';
      refs.injectBadge.classList.remove('is-off');
    } else if (settings.auxModel) {
      const shortModel = settings.auxModel.length > 16 ? settings.auxModel.slice(0, 15) + '…' : settings.auxModel;
      refs.injectBadge.textContent = `副API：${shortModel}`;
      refs.injectBadge.classList.remove('is-off');
    } else {
      refs.injectBadge.textContent = '副API：未选模型';
      refs.injectBadge.classList.add('is-off');
    }
    return;
  }
  const active = Boolean(settings.autoInject);
  refs.injectBadge.textContent = active ? '自动注入：开' : '自动注入：关';
  refs.injectBadge.classList.toggle('is-off', !active);
}

// --- 聊天画面隐藏地图标记（不改动聊天原始数据，可一键恢复显示） ---

function syncBodyHideClass() {
  const settings = getSettings();
  const shouldHide = Boolean(settings.enabled && settings.hideMessageTags);
  document.body?.classList.toggle('tw-ext-map-hide-tags', shouldHide);
}

function wrapEscapedMapTagsInElement(rootEl) {
  if (!rootEl) return;
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  const targets = [];
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue) continue;
    if (node.parentElement && node.parentElement.closest('.tw-ext-map-hidden-tag, code, pre')) continue;
    TAG_GLOBAL_REGEX.lastIndex = 0;
    if (TAG_GLOBAL_REGEX.test(node.nodeValue)) {
      targets.push(node);
    }
  }

  for (const textNode of targets) {
    const text = textNode.nodeValue || '';
    TAG_GLOBAL_REGEX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    let match;
    while ((match = TAG_GLOBAL_REGEX.exec(text)) !== null) {
      if (match.index > lastIndex) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const hiddenSpan = document.createElement('span');
      hiddenSpan.className = 'tw-ext-map-hidden-tag';
      hiddenSpan.textContent = match[0];
      frag.appendChild(hiddenSpan);
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
    textNode.parentNode?.replaceChild(frag, textNode);
  }
}

function hideTagsInChatDom() {
  syncBodyHideClass();
  const settings = getSettings();
  if (!settings.enabled || !settings.hideMessageTags) return;
  const mesTexts = document.querySelectorAll('#chat .mes .mes_text');
  for (const elNode of mesTexts) {
    wrapEscapedMapTagsInElement(elNode);
  }
}

// --- 楼层游标与增量批量更新（支持主模型与独立副 API 双模式，类似小白X「更新地图」） ---

function abortActiveAuxRequest() {
  if (activeAuxController) {
    try { activeAuxController.abort(); } catch {}
    activeAuxController = null;
  }
  auxInFlight = false;
  updateInjectBadge();
  updateSyncButtonLabel();
}

function getLastSyncedFloor() {
  const v = mapData && mapData.meta ? mapData.meta.lastSyncedFloor : undefined;
  return Number.isInteger(v) ? v : -1;
}

function setLastSyncedFloor(floor) {
  if (!mapData) return;
  mapData.meta = mapData.meta || {};
  mapData.meta.lastSyncedFloor = Number.isInteger(floor) ? floor : -1;
}

function getChatNonSystemMessages() {
  const ctx = getContextSafe();
  const list = [];
  if (!ctx || !Array.isArray(ctx.chat)) return list;
  for (let i = 0; i < ctx.chat.length; i++) {
    const m = ctx.chat[i];
    if (!m || m.is_system || typeof m.mes !== 'string' || !m.mes.trim()) continue;
    list.push({ floor: i, isUser: Boolean(m.is_user), text: m.mes });
  }
  return list;
}

function getUnreadMapFloors() {
  const all = getChatNonSystemMessages();
  const lastSynced = getLastSyncedFloor();
  const latestFloor = all.length ? all[all.length - 1].floor : -1;
  // 若聊天被回删/切短导致游标大于当前最大楼层，自动回退
  const safeCursor = lastSynced > latestFloor ? -1 : lastSynced;
  const unreadMessages = all.filter(m => m.floor > safeCursor);
  const unreadAiCount = unreadMessages.filter(m => !m.isUser).length;
  return {
    allMessages: all,
    totalCount: all.length,
    latestFloor,
    lastSyncedFloor: safeCursor,
    unreadMessages,
    unreadCount: unreadMessages.length,
    unreadAiCount
  };
}

function updateSyncButtonLabel() {
  const unread = getUnreadMapFloors();
  if (refs.btnScan) {
    refs.btnScan.disabled = auxInFlight;
    if (auxInFlight) {
      refs.btnScan.textContent = '更新中…';
    } else if (unread.unreadCount > MAX_FLOORS_PER_BATCH) {
      refs.btnScan.textContent = '更新(追最新)';
      refs.btnScan.title = `共有 ${unread.unreadCount} 楼未同步，点击直接同步最新 ${MAX_FLOORS_PER_BATCH} 楼并推进到最新进度`;
    } else if (unread.unreadCount > 0) {
      refs.btnScan.textContent = `更新(+${unread.unreadCount})`;
      refs.btnScan.title = `一键批量同步未读的 ${unread.unreadCount} 条剧情楼层`;
    } else {
      refs.btnScan.textContent = '更新地图';
      refs.btnScan.title = '重新解析最新剧情并更新地图';
    }
  }
  if (refs.settingsUpdateBtn) {
    refs.settingsUpdateBtn.disabled = auxInFlight;
    refs.settingsUpdateBtn.textContent = auxInFlight
      ? '更新中…'
      : (unread.unreadCount > MAX_FLOORS_PER_BATCH
        ? `同步最新 ${MAX_FLOORS_PER_BATCH} 楼`
        : (unread.unreadCount > 0 ? `更新地图 (+${unread.unreadCount})` : '更新地图'));
  }
  if (refs.fab && mapData) {
    const pLoc = MapCore.findLocation(mapData, MapCore.getPlayerLocationKey(mapData));
    const tip = '地图 · ' + (pLoc ? pLoc.name : '未定位') + (unread.unreadCount > 0 ? `（待同步 ${unread.unreadCount} 楼）` : '');
    refs.fab.title = tip;
    refs.fab.setAttribute('aria-label', tip);
  }
}

function readLatestAiMessage() {
  const ctx = getContextSafe();
  if (ctx && Array.isArray(ctx.chat)) {
    for (let i = ctx.chat.length - 1; i >= 0; i--) {
      const m = ctx.chat[i];
      if (m && !m.is_user && !m.is_system && typeof m.mes === 'string') {
        return { floor: i, id: String(i), text: m.mes };
      }
    }
  }
  return null;
}

function readRecentChatMessages(limit = 2) {
  const all = getChatNonSystemMessages();
  return all.slice(-Math.max(1, limit));
}

function applyTagTextToMap(rawTagText, sourceLabel, force, syncNote = '') {
  if (!mapData) loadMapStateForChat();
  const report = MapCore.applyAiReplyToMap(rawTagText, mapData);

  if (report.changed) {
    if (report.movedTo) {
      const h = MapCore.resolveHierarchyForKey(mapData, report.movedTo.key);
      uiState.activeRegionKey = h.regionKey || uiState.activeRegionKey;
      uiState.activeDistrictKey = h.districtKey || uiState.activeDistrictKey;
      uiState.activeLocationKey = report.movedTo.key;
      uiState.selectedKey = report.movedTo.key;
    } else if (report.addedLocations.length > 0) {
      const newest = report.addedLocations[report.addedLocations.length - 1];
      const h = MapCore.resolveHierarchyForKey(mapData, newest.key);
      uiState.activeRegionKey = h.regionKey || uiState.activeRegionKey;
      uiState.activeDistrictKey = h.districtKey || uiState.activeDistrictKey;
      uiState.activeLocationKey = newest.key;
      uiState.selectedKey = newest.key;
    }
    fitCameraToContent('region');
    fitCameraToContent('building');
    saveMapStateForChat();
    renderAll();

    const notes = [];
    if (syncNote) notes.push(syncNote);
    if (report.addedLocations.length > 0) {
      notes.push('新地点：' + report.addedLocations.map(l => l.name).join('、'));
    }
    if (report.movedTo) {
      notes.push('当前：' + report.movedTo.name);
    }
    if (report.updatedNpcs && report.updatedNpcs.length > 0) {
      notes.push('NPC：' + report.updatedNpcs.map(n => `${n.name}→${n.locationName}`).join('、'));
    }
    if (report.addedProps.length > 0) {
      notes.push('物件：' + report.addedProps.map(p => p.propName).join('、'));
    }
    if (report.updatedNotes && report.updatedNotes.length > 0) {
      notes.push('状态更新：' + report.updatedNotes.map(n => n.locationName).join('、'));
    }
    const prefix = sourceLabel ? `[${sourceLabel}] ` : '';
    notifyHost(prefix + notes.join(' · '), 'success');
    return true;
  }

  if (force) {
    if (report.warnings.length > 0) {
      notifyHost(report.warnings[0], 'warning');
    } else {
      const strippedDiag = MapCore.stripThinkingBlocks(rawTagText || '');
      const cleanBody = String((strippedDiag && strippedDiag.cleaned) || '').trim();
      const hasAnyTag = /<map_(?:pos|add|prop|npc|note)>/i.test(cleanBody);
      const prefix = sourceLabel ? `[${sourceLabel}] ` : '';
      if (!cleanBody) {
        notifyHost(`${prefix}副模型返回为空（或仅含思考草稿），未改动地图；可重试或检查模型额度。`, 'warning');
      } else if (!hasAnyTag) {
        const preview = cleanBody.replace(/\s+/g, ' ').slice(0, 42);
        notifyHost(`${prefix}未检测到地图标签，回复开头：「${preview}」`, 'warning');
      } else {
        const curLoc = MapCore.findLocation(mapData, MapCore.getPlayerLocationKey(mapData));
        notifyHost(`${prefix}${syncNote ? syncNote + ' · ' : ''}${getUserPersonaName()} 仍在「${curLoc ? curLoc.name : '当前位置'}」，地图已是最新。`, 'success');
      }
    }
  }
  return false;
}

async function runAuxApiMapUpdate(force = false) {
  const settings = getSettings();
  if (!mapData) loadMapStateForChat();
  const unread = getUnreadMapFloors();

  if (unread.totalCount === 0) {
    if (force) notifyHost('当前聊天还没有剧情楼层，先聊几句再更新地图吧。', 'warning');
    return;
  }

  if (!force && unread.unreadCount === 0) return;

  if (!settings.auxModel || (settings.auxApiFormat !== 'gemini' && !String(settings.auxApiUrl || '').trim())) {
    if (force) {
      notifyHost('请先在「扩展 → 地图」设置中填写副 API 地址并拉取选择模型。', 'warning');
    }
    return;
  }

  if (auxInFlight) {
    if (force) notifyHost('副 API 正在更新地图，请稍候片刻…', 'info', true);
    return;
  }

  // 智能批次：老聊天积压超过 16 楼时直接读取最新 16 楼一步追齐，告别从第 1 楼点十几次
  let batch = [];
  let skippedOlderCount = 0;
  if (unread.unreadCount > MAX_FLOORS_PER_BATCH) {
    batch = unread.unreadMessages.slice(-MAX_FLOORS_PER_BATCH);
    skippedOlderCount = unread.unreadCount - batch.length;
  } else if (unread.unreadCount > 0) {
    batch = unread.unreadMessages.slice();
  } else {
    const turns = Math.max(1, Math.min(6, Number(settings.auxContextTurns) || 2));
    batch = readRecentChatMessages(turns);
  }

  const batchFirstFloor = batch[0].floor;
  const batchLastFloor = batch[batch.length - 1].floor;
  const sig = `${getCurrentChatId()}:${batchFirstFloor}-${batchLastFloor}:${batch.map(b => b.text.length).join(',')}`;
  if (!force && sig === lastAuxProcessedSig) return;

  lastAuxProcessedSig = sig;
  auxInFlight = true;
  activeAuxController = new AbortController();
  updateInjectBadge();
  updateSyncButtonLabel();
  if (force) {
    const rangeTip = `第 ${batchFirstFloor + 1}～${batchLastFloor + 1} 楼`;
    const skipTip = skippedOlderCount > 0 ? `（直追最新，跳过更早 ${skippedOlderCount} 楼）` : '';
    notifyHost(`正在用「${settings.auxModel}」分析 ${rangeTip}${skipTip}…`, 'info', true);
  }

  try {
    const res = await callAuxMapExtractor({
      MapCore,
      mapData,
      recentMessages: batch,
      apiUrl: settings.auxApiUrl,
      apiKey: settings.auxApiKey,
      format: settings.auxApiFormat || 'openai',
      model: settings.auxModel,
      signal: activeAuxController.signal
    });
    setLastSyncedFloor(batchLastFloor);
    const lenWarn = (res.finishReason && /length|max_tokens/i.test(res.finishReason)) ? '（输出触及上限）' : '';
    const syncNote = skippedOlderCount > 0
      ? `已直追至第 ${batchLastFloor + 1} 楼（同步最新 ${batch.length} 楼）${lenWarn}`
      : `已同步至第 ${batchLastFloor + 1} 楼${lenWarn}`;
    const changed = applyTagTextToMap(res.rawText, `副API · ${(res.elapsedMs / 1000).toFixed(1)}s`, force, syncNote);
    if (!changed) {
      saveMapStateForChat();
      renderAll();
    }
  } catch (err) {
    if (lastAuxProcessedSig === sig) lastAuxProcessedSig = '';
    notifyHost('副 API 更新地图失败：' + (err?.message || '未知错误'), 'error');
  } finally {
    auxInFlight = false;
    activeAuxController = null;
    updateInjectBadge();
    updateSyncButtonLabel();
  }
}

function scanLatestMessageAndSync(force = false, allowAuxAuto = false) {
  const settings = getSettings();
  if (!settings.enabled && !force) return;

  hideTagsInChatDom();
  updateSyncButtonLabel();

  if (settings.updateMode === 'aux_api') {
    if (force) {
      void runAuxApiMapUpdate(true);
      return;
    }
    if (allowAuxAuto && settings.auxAutoTrigger) {
      const interval = Math.max(1, Math.min(5, Number(settings.auxAutoEveryTurns) || 1));
      const unread = getUnreadMapFloors();
      if (unread.unreadAiCount >= interval) {
        void runAuxApiMapUpdate(false);
      }
    }
    return;
  }

  // 主模型模式：按楼层游标依次补扫所有未读 AI 楼层（无未读且手动点击时重扫最新 AI 回复）
  if (!mapData) loadMapStateForChat();
  const unread = getUnreadMapFloors();
  const unreadAi = unread.unreadMessages.filter(m => !m.isUser);

  if (unreadAi.length > 0) {
    const sig = `${getCurrentChatId()}:main:${unreadAi[0].floor}-${unreadAi[unreadAi.length - 1].floor}:${unreadAi.map(m => m.text.length).join(',')}`;
    if (!force && sig === lastProcessedSig) return;
    lastProcessedSig = sig;

    const combinedText = unreadAi.map(m => m.text).join('\n');
    const lastFloor = unread.latestFloor;
    setLastSyncedFloor(lastFloor);
    const changed = applyTagTextToMap(combinedText, '', force, `已同步至第 ${lastFloor + 1} 楼`);
    if (!changed) {
      saveMapStateForChat();
      renderAll();
    }
    return;
  }

  if (!force) return;
  const msg = readLatestAiMessage();
  if (!msg || !msg.text) {
    notifyHost('未读取到 AI 回复楼层，请先进入一段有对话的聊天。', 'warning');
    return;
  }
  applyTagTextToMap(msg.text, '', true);
}

function markLatestFloorSynced() {
  if (!mapData) loadMapStateForChat();
  const unread = getUnreadMapFloors();
  if (unread.latestFloor < 0) {
    notifyHost('当前聊天还没有楼层可标记。', 'info');
    return;
  }
  setLastSyncedFloor(unread.latestFloor);
  lastProcessedSig = '';
  lastAuxProcessedSig = '';
  saveMapStateForChat();
  renderAll();
  notifyHost(`已跳过旧楼并对齐至第 ${unread.latestFloor + 1} 楼（已最新，不耗副模型额度）。`, 'success');
}

function resetFloorCursorForChat() {
  if (!mapData) loadMapStateForChat();
  const unread = getUnreadMapFloors();
  const backFloor = unread.latestFloor >= 0 ? Math.max(-1, unread.latestFloor - MAX_FLOORS_PER_BATCH) : -1;
  setLastSyncedFloor(backFloor);
  lastProcessedSig = '';
  lastAuxProcessedSig = '';
  saveMapStateForChat();
  renderAll();
  const after = getUnreadMapFloors();
  notifyHost(`已回退游标，准备重扫最近 ${after.unreadCount} 楼剧情，点击「更新地图」即可同步！`, 'info');
}

function scheduleScan(allowAuxAuto = false) {
  if (scanTimer) clearTimeout(scanTimer);
  scanTimer = setTimeout(() => {
    scanTimer = null;
    scanLatestMessageAndSync(false, allowAuxAuto);
  }, 240);
}

// --- 镜头与视图控制 ---

function getLayerBaseSize(layer) {
  return layer === 'scene' ? [800, 520] : [1000, 620];
}

function getCamera(layer) {
  const k = layer || uiState.viewLayer;
  if (!uiState.cameras[k]) {
    const sz = getLayerBaseSize(k);
    uiState.cameras[k] = { cx: sz[0] / 2, cy: sz[1] / 2, zoom: 1 };
  }
  return uiState.cameras[k];
}

function computeLayerViewBox(layer) {
  const k = layer || uiState.viewLayer;
  const cam = getCamera(k);
  const sz = getLayerBaseSize(k);
  const vbW = sz[0] / cam.zoom;
  const vbH = sz[1] / cam.zoom;
  return [cam.cx - vbW / 2, cam.cy - vbH / 2, vbW, vbH];
}

function fitCameraToContent(layer) {
  const k = layer || uiState.viewLayer;
  const cam = getCamera(k);
  const sz = getLayerBaseSize(k);
  if (k === 'scene') {
    cam.cx = sz[0] / 2;
    cam.cy = sz[1] / 2;
    cam.zoom = 1;
    return;
  }
  let nodes = [];
  if (k === 'world') {
    nodes = MapCore.getRegions(mapData);
  } else if (k === 'region') {
    nodes = MapCore.getLocationsInRegion(mapData, uiState.activeRegionKey);
  } else if (k === 'building') {
    nodes = MapCore.getBuildingsInDistrict(mapData, uiState.activeDistrictKey);
  }
  if (!nodes || !nodes.length) {
    cam.cx = sz[0] / 2;
    cam.cy = sz[1] / 2;
    cam.zoom = 1;
    return;
  }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const padX = k === 'building' ? 140 : 150;
  const padY = k === 'building' ? 105 : 115;
  for (const n of nodes) {
    const p = n.position || [500, 310];
    if (p[0] - padX < minX) minX = p[0] - padX;
    if (p[0] + padX > maxX) maxX = p[0] + padX;
    if (p[1] - padY < minY) minY = p[1] - padY;
    if (p[1] + padY > maxY) maxY = p[1] + padY;
  }
  const spanW = Math.max(sz[0] * 0.72, maxX - minX);
  const spanH = Math.max(sz[1] * 0.72, maxY - minY);
  cam.cx = Math.round((minX + maxX) / 2);
  cam.cy = Math.round((minY + maxY) / 2);
  cam.zoom = Math.max(MIN_ZOOM, Math.min(1.05, Number(Math.min(sz[0] / spanW, sz[1] / spanH).toFixed(3))));
}

function alignPointersToPlayer() {
  const pKey = MapCore.getPlayerLocationKey(mapData);
  const h = MapCore.resolveHierarchyForKey(mapData, pKey);
  uiState.activeRegionKey = h.regionKey || '';
  uiState.activeDistrictKey = h.districtKey || '';
  uiState.activeLocationKey = pKey || h.buildingKey || h.districtKey || '';
  uiState.selectedKey = uiState.activeLocationKey || uiState.activeRegionKey || '';
}

function fillTavernInput(text) {
  const box = document.querySelector('#send_textarea, #send_form textarea, #send_form input[type="text"]');
  if (!box) {
    notifyHost('未找到酒馆输入框，请手动输入：' + text, 'warning');
    return;
  }
  const cur = box.value || '';
  box.value = cur ? `${cur}\n${text}` : text;
  box.dispatchEvent(new Event('input', { bubbles: true }));
  box.focus();
  closeDrawer();
  notifyHost('已将前往行动填入输入框，确认后即可发送。', 'info');
}

// --- 渲染地图画布与详情/预设/存档侧边栏 ---

function zoomBy(factor) {
  const cam = getCamera(uiState.viewLayer);
  cam.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((cam.zoom * factor).toFixed(3))));
  updateZoomText();
  renderCanvas();
}

function updateZoomText() {
  if (refs.btnZoomPct) {
    refs.btnZoomPct.textContent = Math.round(getCamera(uiState.viewLayer).zoom * 100) + '%';
  }
}

function renderCanvas() {
  if (!refs.svgHost || !mapData) return;
  const vb = computeLayerViewBox(uiState.viewLayer);
  let svg = '';
  if (uiState.viewLayer === 'world') {
    svg = MapCore.renderWorldSvg(mapData, {
      selectedKey: uiState.selectedKey,
      fogOfWar: uiState.fogOfWar,
      mode: 'play',
      viewBox: vb
    });
  } else if (uiState.viewLayer === 'region') {
    svg = MapCore.renderRegionSvg(mapData, uiState.activeRegionKey, {
      selectedKey: uiState.selectedKey,
      fogOfWar: uiState.fogOfWar,
      mode: 'play',
      viewBox: vb
    });
  } else if (uiState.viewLayer === 'building') {
    if (!uiState.activeDistrictKey) {
      const h = MapCore.resolveHierarchyForKey(mapData, uiState.activeLocationKey || uiState.activeRegionKey);
      uiState.activeDistrictKey = h.districtKey;
    }
    svg = MapCore.renderBuildingSvg(mapData, uiState.activeDistrictKey, {
      selectedKey: uiState.selectedKey,
      fogOfWar: uiState.fogOfWar,
      mode: 'play',
      viewBox: vb
    });
  } else {
    svg = MapCore.renderSceneSvg(mapData, uiState.activeLocationKey, {
      selectedId: '',
      mode: 'play',
      viewBox: vb
    });
  }
  refs.svgHost.innerHTML = svg;
}

function jumpToLocationKey(locKey, enterScene = false) {
  if (!mapData || !locKey) return;
  const loc = MapCore.findLocation(mapData, locKey);
  if (!loc || loc.scale === 'world') return;

  const h = MapCore.resolveHierarchyForKey(mapData, loc.key);
  if (h.regionKey) uiState.activeRegionKey = h.regionKey;
  if (h.districtKey) uiState.activeDistrictKey = h.districtKey;
  uiState.selectedKey = loc.key;

  if (loc.scale === 'region') {
    uiState.viewLayer = 'region';
    fitCameraToContent('region');
  } else if (loc.key === h.districtKey && !enterScene) {
    uiState.activeLocationKey = loc.key;
    uiState.viewLayer = 'building';
    MapCore.ensureBuildingsForDistrict(mapData, loc.key);
    fitCameraToContent('building');
  } else {
    uiState.activeLocationKey = loc.key;
    uiState.viewLayer = enterScene ? 'scene' : 'building';
    if (uiState.viewLayer === 'building' && uiState.activeDistrictKey) {
      MapCore.ensureBuildingsForDistrict(mapData, uiState.activeDistrictKey);
    }
    fitCameraToContent(uiState.viewLayer);
  }
  uiState.showSearchDrawer = false;
  uiState.mobileSheetExpanded = false;
  renderAll();
  notifyHost(`已定位到「${loc.name}」`, 'info');
}

function getLocationBreadcrumb(loc) {
  if (!loc || !mapData) return '';
  if (loc.scale === 'region') return '地区（第 1 层）';
  const parent = MapCore.findLocation(mapData, loc.parent);
  if (!parent || parent.scale === 'world') return '地点';
  if (parent.scale === 'region') return `${parent.name} · 片区`;
  const grand = MapCore.findLocation(mapData, parent.parent);
  return `${grand ? grand.name + ' · ' : ''}${parent.name}`;
}

function findFreeEditorPosition(siblings, anchorPos, isFloorStack = false) {
  const ax = (anchorPos && Number.isFinite(anchorPos[0])) ? anchorPos[0] : 500;
  const ay = (anchorPos && Number.isFinite(anchorPos[1])) ? anchorPos[1] : 310;
  const occupied = (siblings || []).map(s => s.position || [0, 0]);
  const isClear = (x, y) => occupied.every(p => Math.hypot(p[0] - x, p[1] - y) >= 120);

  if (isFloorStack) {
    for (let step = 1; step <= 6; step++) {
      const cy = Math.round(ay - step * 145);
      if (isClear(ax, cy)) return [ax, cy];
    }
    for (let step = 1; step <= 4; step++) {
      const cy = Math.round(ay + step * 145);
      if (isClear(ax, cy)) return [ax, cy];
    }
  }

  for (let ring = 0; ring < 6; ring++) {
    const rad = 185 + ring * 95;
    const steps = 8 + ring * 4;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const cx = Math.round(ax + Math.cos(ang) * rad);
      const cy = Math.round(ay + Math.sin(ang) * rad);
      if (isClear(cx, cy)) return [cx, cy];
    }
  }
  return [Math.round(ax + 190), Math.round(ay + 120)];
}

function pushUndoSnapshot(actionLabel = '上一步操作') {
  if (!mapData) return;
  try {
    undoStack.push({
      label: String(actionLabel || '上一步操作'),
      mapJson: JSON.stringify(mapData),
      ui: {
        viewLayer: uiState.viewLayer,
        activeRegionKey: uiState.activeRegionKey,
        activeDistrictKey: uiState.activeDistrictKey,
        activeLocationKey: uiState.activeLocationKey,
        selectedKey: uiState.selectedKey
      }
    });
    if (undoStack.length > MAX_UNDO_STEPS) {
      undoStack.shift();
    }
  } catch {}
}

function undoLastEdit() {
  if (!undoStack.length) {
    notifyHost('没有可撤回的操作记录。', 'info');
    return;
  }
  const snap = undoStack.pop();
  try {
    const restored = JSON.parse(snap.mapJson);
    mapData = restored;
    syncPlayerPersonaName(mapData);
    if (snap.ui) {
      uiState.viewLayer = snap.ui.viewLayer || uiState.viewLayer;
      uiState.activeRegionKey = snap.ui.activeRegionKey || '';
      uiState.activeDistrictKey = snap.ui.activeDistrictKey || '';
      uiState.activeLocationKey = snap.ui.activeLocationKey || '';
      uiState.selectedKey = snap.ui.selectedKey || '';
    }
    uiState.pendingDeleteKey = '';
    saveMapStateForChat();
    renderAll();
    const remainTip = undoStack.length > 0 ? `（还可撤回 ${undoStack.length} 步）` : '';
    notifyHost(`已撤回「${snap.label}」，地图已恢复${remainTip}`, 'success');
  } catch (err) {
    notifyHost('撤回失败：' + (err?.message || '快照解析异常'), 'error');
  }
}

function movePlayerToLocationKey(locKey) {
  if (!mapData || !locKey) return;
  const target = MapCore.findLocation(mapData, locKey);
  if (!target || target.scale === 'world' || target.scale === 'region') {
    notifyHost('请先选择一个具体片区或建筑再移动当前位置。', 'warning');
    return;
  }
  pushUndoSnapshot(`移动${getUserPersonaName()}至「${target.name}」`);
  mapData.atlas.actors = mapData.atlas.actors || [];
  let pAct = mapData.atlas.actors.find(a => a && a.actorKey === 'player');
  if (!pAct) {
    pAct = { actorKey: 'player', displayName: getUserPersonaName(), locationKey: target.key };
    mapData.atlas.actors.unshift(pAct);
  } else {
    pAct.locationKey = target.key;
    pAct.displayName = getUserPersonaName();
  }
  target.status = 'visited';
  MapCore.syncHierarchyVisited(mapData);
  mapData.revision = Number(mapData.revision || 1) + 1;
  saveMapStateForChat();
  renderAll();
  notifyHost(`已将「${getUserPersonaName()}」当前位置手动调整为「${target.name}」`, 'success');
}

function updateLocationMeta(locKey, nextName, nextBrief) {
  if (!mapData || !locKey) return;
  const loc = MapCore.findLocation(mapData, locKey);
  if (!loc) return;
  const cleanName = String(nextName || '').trim();
  if (!cleanName) {
    notifyHost('地点名称不能为空。', 'warning');
    return;
  }
  pushUndoSnapshot(`修改「${loc.name}」信息`);
  loc.name = cleanName;
  loc.brief = String(nextBrief || '').trim();
  if (loc.sceneKey && mapData.scenes && mapData.scenes[loc.sceneKey]) {
    mapData.scenes[loc.sceneKey].name = cleanName + ' · 平面图';
  }
  uiState.selectedKey = loc.key;
  mapData.revision = Number(mapData.revision || 1) + 1;
  saveMapStateForChat();
  renderAll();
  notifyHost(`已保存「${cleanName}」的修改`, 'success');
}

function createManualLocation({ name, brief, connectKey, roadLabel }) {
  if (!mapData) loadMapStateForChat();
  const cleanName = String(name || '').trim();
  if (!cleanName) {
    notifyHost('请先填写新地点/建筑的名称。', 'warning');
    return;
  }

  let scale = 'building';
  let parentKey = '';
  let siblings = [];
  let scope = 'building';

  if (uiState.viewLayer === 'world') {
    scale = 'region';
    parentKey = 'world_root';
    siblings = MapCore.getRegions(mapData);
    scope = 'world';
  } else if (uiState.viewLayer === 'region') {
    scale = 'district';
    parentKey = uiState.activeRegionKey || (MapCore.getRegions(mapData)[0]?.key || 'world_root');
    siblings = MapCore.getLocationsInRegion(mapData, parentKey);
    scope = 'region';
  } else {
    scale = 'building';
    const h = MapCore.resolveHierarchyForKey(mapData, uiState.activeDistrictKey || uiState.selectedKey || MapCore.getPlayerLocationKey(mapData));
    parentKey = h.districtKey || uiState.activeDistrictKey;
    if (!parentKey) {
      notifyHost('当前未选中所属片区，请先进入一个片区再添加建筑/楼层。', 'warning');
      return;
    }
    siblings = MapCore.getBuildingsInDistrict(mapData, parentKey);
    scope = 'building';
  }

  pushUndoSnapshot(`新增「${cleanName}」`);
  const parentObj = MapCore.findLocation(mapData, parentKey);
  const connectLoc = connectKey ? MapCore.findLocation(mapData, connectKey) : (siblings[siblings.length - 1] || null);
  const cleanRoad = String(roadLabel || '').trim();
  const isFloor = scale === 'building' && /楼梯|电梯|楼层|1楼|2楼|3楼|4楼|5楼|天台|地下|[0-9]+F|B[0-9]|RF/i.test(cleanRoad + ' ' + cleanName);
  const anchorPos = connectLoc && Array.isArray(connectLoc.position) ? connectLoc.position : [500, 310];
  const pos = siblings.length === 0 ? [500, 310] : findFreeEditorPosition(siblings, anchorPos, isFloor);

  const newKey = `${scale === 'region' ? 'reg' : (scale === 'district' ? 'loc' : 'bld')}_usr_${Date.now().toString(36)}_${Math.floor(Math.random() * 90 + 10)}`;
  const newLoc = {
    key: newKey,
    name: cleanName,
    scale,
    status: 'visited',
    parent: parentKey,
    position: pos,
    terrain: (parentObj && parentObj.terrain) || 'urban',
    brief: String(brief || '').trim() || `手动新增于${parentObj ? parentObj.name : '当前地图'}。`
  };
  mapData.atlas.locations.push(newLoc);

  if (scale !== 'region') {
    const sc = MapCore.generateSceneForLocation(newLoc, mapData, 'usr');
    mapData.scenes = mapData.scenes || {};
    mapData.scenes[sc.key] = sc;
    newLoc.sceneKey = sc.key;
  }

  if (connectLoc && connectLoc.key !== newLoc.key) {
    mapData.atlas.links = mapData.atlas.links || [];
    mapData.atlas.links.push({
      id: 'link_usr_' + Date.now().toString(36),
      from: connectLoc.key,
      to: newLoc.key,
      kind: isFloor ? 'stairs' : (scale === 'building' ? 'path' : 'road'),
      label: cleanRoad || (isFloor ? '楼梯' : (scale === 'building' ? '街区步道' : '相连干道')),
      bidirectional: true,
      scope
    });
  }

  uiState.selectedKey = newLoc.key;
  if (scale === 'building') uiState.activeLocationKey = newLoc.key;
  mapData.revision = Number(mapData.revision || 1) + 1;
  fitCameraToContent(uiState.viewLayer);
  saveMapStateForChat();
  renderAll();
  notifyHost(`已新增「${cleanName}」并自动生成 LOGO 与平面图！`, 'success');
}

function addManualLink(fromKey, toKey, labelText) {
  if (!mapData || !fromKey || !toKey || fromKey === toKey) return;
  const a = MapCore.findLocation(mapData, fromKey);
  const b = MapCore.findLocation(mapData, toKey);
  if (!a || !b) return;
  mapData.atlas.links = mapData.atlas.links || [];
  const exists = mapData.atlas.links.some(lk =>
    (lk.from === fromKey && lk.to === toKey) || (lk.from === toKey && lk.to === fromKey)
  );
  if (exists) {
    notifyHost(`「${a.name}」与「${b.name}」之间已有连线。`, 'warning');
    return;
  }
  pushUndoSnapshot(`连线「${a.name}⇄${b.name}」`);
  const cleanLabel = String(labelText || '').trim() || '相连通道';
  const isStair = /楼梯|电梯|楼层|上楼|下楼/.test(cleanLabel);
  const scope = (a.scale === 'region' && b.scale === 'region')
    ? 'world'
    : (a.parent === b.parent ? (MapCore.findLocation(mapData, a.parent)?.scale === 'region' ? 'region' : 'building') : 'cross');
  mapData.atlas.links.push({
    id: 'link_usr_' + Date.now().toString(36),
    from: fromKey,
    to: toKey,
    kind: isStair ? 'stairs' : (scope === 'building' ? 'path' : 'road'),
    label: cleanLabel,
    bidirectional: true,
    scope
  });
  mapData.revision = Number(mapData.revision || 1) + 1;
  saveMapStateForChat();
  renderAll();
  notifyHost(`已连线：${a.name} ⇄ ${b.name}`, 'success');
}

function removeManualLink(linkId) {
  if (!mapData || !linkId) return;
  const targetLk = (mapData.atlas.links || []).find(lk => lk.id === linkId);
  if (!targetLk) return;
  pushUndoSnapshot('删除连线');
  mapData.atlas.links = (mapData.atlas.links || []).filter(lk => lk.id !== linkId);
  mapData.revision = Number(mapData.revision || 1) + 1;
  saveMapStateForChat();
  renderAll();
  notifyHost('已删除该条连线（可点上方「撤回」恢复）', 'info');
}

function deleteManualLocation(locKey) {
  if (!mapData || !locKey || locKey === 'world_root') return;
  const target = MapCore.findLocation(mapData, locKey);
  if (!target) return;
  if (target.scale === 'region' && MapCore.getRegions(mapData).length <= 1) {
    notifyHost('至少需要保留 1 个地区，无法删除最后一个地区。', 'warning');
    return;
  }

  // 收集要删除的节点及其子孙节点
  const removeSet = new Set([locKey]);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const l of mapData.atlas.locations) {
      if (l.parent && removeSet.has(l.parent) && !removeSet.has(l.key)) {
        removeSet.add(l.key);
        expanded = true;
      }
    }
  }

  // 删除前先压入撤回栈，误删随时一键恢复
  pushUndoSnapshot(`删除「${target.name}」`);

  const parentBefore = MapCore.findLocation(mapData, target.parent);
  mapData.atlas.locations = mapData.atlas.locations.filter(l => !removeSet.has(l.key));
  mapData.atlas.links = (mapData.atlas.links || []).filter(lk => !removeSet.has(lk.from) && !removeSet.has(lk.to));
  if (mapData.scenes) {
    for (const k of removeSet) {
      delete mapData.scenes['scene_' + k];
    }
  }

  const remainingPlayable = mapData.atlas.locations.filter(l => l.scale !== 'world' && l.scale !== 'region');
  const remainingRegions = MapCore.getRegions(mapData);
  const fallbackActorLoc = (parentBefore && !removeSet.has(parentBefore.key) && parentBefore.scale !== 'world')
    ? parentBefore
    : (remainingPlayable[0] || remainingRegions[0] || null);
  for (const act of (mapData.atlas.actors || [])) {
    if (removeSet.has(act.locationKey) && fallbackActorLoc) {
      act.locationKey = fallbackActorLoc.key;
    }
  }

  uiState.pendingDeleteKey = '';

  // 停留在当前正在编辑的图层与视野，绝不擅自跳回主角所在位置！
  if (removeSet.has(uiState.activeRegionKey)) {
    uiState.activeRegionKey = (remainingRegions[0] && remainingRegions[0].key) || '';
    if (uiState.viewLayer !== 'world') uiState.viewLayer = 'world';
  }
  if (removeSet.has(uiState.activeDistrictKey)) {
    const regSubs = MapCore.getLocationsInRegion(mapData, uiState.activeRegionKey);
    uiState.activeDistrictKey = (regSubs[0] && regSubs[0].key) || '';
    if (uiState.viewLayer === 'building' || uiState.viewLayer === 'scene') {
      uiState.viewLayer = 'region';
    }
  }
  if (removeSet.has(uiState.activeLocationKey)) {
    const bldSibs = uiState.activeDistrictKey ? MapCore.getBuildingsInDistrict(mapData, uiState.activeDistrictKey) : [];
    uiState.activeLocationKey = (bldSibs[0] && bldSibs[0].key) || uiState.activeDistrictKey || uiState.activeRegionKey || '';
    if (uiState.viewLayer === 'scene') {
      uiState.viewLayer = uiState.activeDistrictKey ? 'building' : 'region';
    }
  }
  if (removeSet.has(uiState.selectedKey)) {
    if (uiState.viewLayer === 'world') {
      uiState.selectedKey = (remainingRegions[0] && remainingRegions[0].key) || '';
    } else if (uiState.viewLayer === 'region') {
      const sibs = MapCore.getLocationsInRegion(mapData, uiState.activeRegionKey);
      uiState.selectedKey = (sibs[0] && sibs[0].key) || uiState.activeRegionKey || '';
    } else {
      const bSibs = uiState.activeDistrictKey ? MapCore.getBuildingsInDistrict(mapData, uiState.activeDistrictKey) : [];
      uiState.selectedKey = (bSibs[0] && bSibs[0].key) || uiState.activeDistrictKey || uiState.activeRegionKey || '';
    }
  }

  mapData.revision = Number(mapData.revision || 1) + 1;
  saveMapStateForChat();
  renderAll();
  notifyHost(`已删除「${target.name}」（误删可点上方「撤回」一键恢复）`, 'success');
}

function addOrMoveManualNpc(npcName, targetKey) {
  if (!mapData) return;
  const clean = String(npcName || '').trim();
  const loc = MapCore.findLocation(mapData, targetKey);
  if (!clean || !loc || loc.scale === 'world' || loc.scale === 'region') {
    notifyHost('请输入人物名字并选中一个具体片区或建筑。', 'warning');
    return;
  }
  if (clean === getUserPersonaName()) {
    movePlayerToLocationKey(loc.key);
    return;
  }
  pushUndoSnapshot(`放置人物「${clean}」`);
  mapData.atlas.actors = mapData.atlas.actors || [];
  const existing = mapData.atlas.actors.find(a => a && a.actorKey !== 'player' && a.displayName === clean);
  if (existing) {
    existing.locationKey = loc.key;
  } else {
    mapData.atlas.actors.push({
      actorKey: 'npc_usr_' + Date.now().toString(36),
      displayName: clean,
      locationKey: loc.key
    });
  }
  mapData.revision = Number(mapData.revision || 1) + 1;
  saveMapStateForChat();
  renderAll();
  notifyHost(`已将人物「${clean}」放到「${loc.name}」`, 'success');
}

function removeManualNpc(actorKey) {
  if (!mapData || !actorKey || actorKey === 'player') return;
  const found = (mapData.atlas.actors || []).find(a => a.actorKey === actorKey);
  pushUndoSnapshot(`移除人物「${(found && found.displayName) || 'NPC'}」`);
  mapData.atlas.actors = (mapData.atlas.actors || []).filter(a => a.actorKey !== actorKey);
  mapData.revision = Number(mapData.revision || 1) + 1;
  saveMapStateForChat();
  renderAll();
  notifyHost('已移除该人物棋子（可点「撤回」恢复）', 'info');
}

function redrawSceneForCurrentLocation(forcedBlueprintId = null, keepPlotProps = true) {
  if (!mapData) loadMapStateForChat();
  const targetKey = uiState.activeLocationKey || uiState.selectedKey || MapCore.getPlayerLocationKey(mapData);
  const loc = MapCore.findLocation(mapData, targetKey);
  if (!loc || loc.scale === 'world' || loc.scale === 'region') {
    notifyHost('请先进入某个具体建筑或地点的「场景平面」再重绘。', 'warning');
    return;
  }
  pushUndoSnapshot(`重绘「${loc.name}」场景`);
  const prevScene = loc.sceneKey && mapData.scenes ? mapData.scenes[loc.sceneKey] : null;
  const savedProps = (keepPlotProps && prevScene && Array.isArray(prevScene.elements))
    ? prevScene.elements.filter(e => e && typeof e.id === 'string' && e.id.includes('_prop_auto_'))
    : [];

  const nextScene = MapCore.generateSceneForLocation(
    loc,
    mapData,
    'redraw_' + Date.now().toString(36),
    forcedBlueprintId || null
  );
  if (savedProps.length) {
    for (const sp of savedProps) {
      if (!nextScene.elements.some(e => e.label === sp.label)) {
        nextScene.elements.push(sp);
      }
    }
  }
  mapData.scenes = mapData.scenes || {};
  mapData.scenes[nextScene.key] = nextScene;
  loc.sceneKey = nextScene.key;
  mapData.revision = Number(mapData.revision || 1) + 1;

  uiState.activeLocationKey = loc.key;
  uiState.viewLayer = 'scene';
  fitCameraToContent('scene');
  saveMapStateForChat();
  renderAll();

  const bpInfo = typeof MapCore.getBlueprintInfo === 'function' ? MapCore.getBlueprintInfo(nextScene.blueprintId) : null;
  const bpLabel = bpInfo ? bpInfo.label : nextScene.blueprintId;
  notifyHost(`已按「${bpLabel}」重绘「${loc.name}」并保存到当前聊天！`, 'success');
}

function renderSidePanel() {
  if (!refs.sidePanel || !mapData) return;
  refs.sidePanel.textContent = '';
  refs.sidePanel.classList.toggle('is-expanded', Boolean(uiState.mobileSheetExpanded));

  const pKey = MapCore.getPlayerLocationKey(mapData);
  const pLoc = MapCore.findLocation(mapData, pKey);
  const pReg = pLoc ? MapCore.findLocation(mapData, pLoc.parent) : null;
  const viewLoc = MapCore.findLocation(mapData, uiState.selectedKey) || pLoc;

  // 移动端单行折叠栏（展开/收起详情与出口）
  const barSummaryText = (viewLoc && (!pLoc || viewLoc.key !== pLoc.key))
    ? '选中：' + viewLoc.name
    : '当前：' + (pLoc ? pLoc.name : '未定位');
  refs.sidePanel.appendChild(el('div', { className: 'tw-ext-map-mobile-bar' }, [
    el('span', {
      style: 'font-size:13px;font-weight:700;color:#22262C;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
      textContent: barSummaryText
    }),
    el('button', {
      type: 'button',
      className: 'tw-ext-map-btn',
      style: 'min-height:30px;padding:3px 9px;font-size:12px;',
      textContent: uiState.mobileSheetExpanded ? '收起详情 ▾' : '展开出口 ▴',
      onClick: () => {
        uiState.mobileSheetExpanded = !uiState.mobileSheetExpanded;
        refs.sidePanel.classList.toggle('is-expanded', uiState.mobileSheetExpanded);
        renderSidePanel();
      }
    })
  ]));

  // 1. 当前位置卡（附带同地 NPC 与楼层同步进度）
  const hereNpcs = ((mapData.atlas && mapData.atlas.actors) || [])
    .filter(a => a && a.actorKey !== 'player' && pLoc && a.locationKey === pLoc.key)
    .map(a => a.displayName);
  const unreadInfo = getUnreadMapFloors();
  const curSettings = getSettings();
  const everyTurns = Math.max(1, Math.min(5, Number(curSettings.auxAutoEveryTurns) || 1));
  const autoRuleTip = curSettings.updateMode === 'aux_api'
    ? (curSettings.auxAutoTrigger ? `（每 ${everyTurns} 轮自动更）` : '（手动批量模式）')
    : '';
  const cursorText = unreadInfo.lastSyncedFloor >= 0
    ? `已同步至第 ${unreadInfo.lastSyncedFloor + 1} 楼${unreadInfo.unreadCount > 0 ? ` · 待同步 ${unreadInfo.unreadAiCount} 轮/${unreadInfo.unreadCount} 楼` : ' · 已最新'}${autoRuleTip}`
    : (unreadInfo.unreadCount > 0 ? `尚未同步 · 待同步 ${unreadInfo.unreadAiCount} 轮/${unreadInfo.unreadCount} 楼${autoRuleTip}` : '等待剧情推进');

  refs.sidePanel.appendChild(el('div', { className: 'tw-ext-map-card' }, [
    el('h3', { textContent: '当前所在：' + (pLoc ? pLoc.name : '未设定') }),
    el('p', { textContent: (pReg ? `[${pReg.name}] ` : '') + ((pLoc && pLoc.brief) || '') }),
    hereNpcs.length
      ? el('p', { style: 'margin-top:4px;font-weight:600;color:#2F6680;', textContent: '同在此处人物：' + hereNpcs.join('、') })
      : null,
    el('p', { style: 'margin-top:4px;font-size:11.5px;color:#7A7060;', textContent: '楼层进度：' + cursorText }),
    el('div', { style: 'margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;' }, [
      el('button', {
        type: 'button',
        className: 'tw-ext-map-btn',
        textContent: '查看此处建筑图',
        onClick: () => {
          if (!pLoc) return;
          const h = MapCore.resolveHierarchyForKey(mapData, pLoc.key);
          uiState.activeRegionKey = h.regionKey || uiState.activeRegionKey;
          uiState.activeDistrictKey = h.districtKey || pLoc.key;
          uiState.viewLayer = 'building';
          MapCore.ensureBuildingsForDistrict(mapData, uiState.activeDistrictKey);
          fitCameraToContent('building');
          renderAll();
        }
      }),
      el('button', {
        type: 'button',
        className: 'tw-ext-map-btn tw-ext-map-btn-teal',
        textContent: '查看此处 2D 平面图',
        onClick: () => {
          if (!pLoc) return;
          uiState.activeLocationKey = pLoc.key;
          uiState.viewLayer = 'scene';
          fitCameraToContent('scene');
          renderAll();
        }
      })
    ])
  ]));

  // 2. 选中查看节点卡（支持地区、片区与具体建筑的快捷进入按钮）
  if (viewLoc && (!pLoc || viewLoc.key !== pLoc.key)) {
    const vParent = MapCore.findLocation(mapData, viewLoc.parent);
    const isRegionNode = viewLoc.scale === 'region';
    const isDistrictNode = !isRegionNode && vParent && vParent.scale === 'region';
    const actionButtons = [];

    if (isRegionNode) {
      actionButtons.push(el('button', {
        type: 'button',
        className: 'tw-ext-map-btn tw-ext-map-btn-teal',
        textContent: '进入该地区图',
        onClick: () => {
          uiState.activeRegionKey = viewLoc.key;
          uiState.viewLayer = 'region';
          fitCameraToContent('region');
          renderAll();
        }
      }));
    } else if (isDistrictNode) {
      actionButtons.push(el('button', {
        type: 'button',
        className: 'tw-ext-map-btn tw-ext-map-btn-teal',
        textContent: '进入片区建筑图',
        onClick: () => {
          uiState.activeRegionKey = vParent.key;
          uiState.activeDistrictKey = viewLoc.key;
          uiState.viewLayer = 'building';
          MapCore.ensureBuildingsForDistrict(mapData, viewLoc.key);
          fitCameraToContent('building');
          renderAll();
        }
      }));
      actionButtons.push(el('button', {
        type: 'button',
        className: 'tw-ext-map-btn',
        textContent: '查看其 2D 平面',
        onClick: () => {
          uiState.activeLocationKey = viewLoc.key;
          uiState.viewLayer = 'scene';
          fitCameraToContent('scene');
          renderAll();
        }
      }));
    } else {
      actionButtons.push(el('button', {
        type: 'button',
        className: 'tw-ext-map-btn tw-ext-map-btn-teal',
        textContent: '进入室内 2D 平面',
        onClick: () => {
          uiState.activeLocationKey = viewLoc.key;
          uiState.viewLayer = 'scene';
          fitCameraToContent('scene');
          renderAll();
        }
      }));
    }

    if (!isRegionNode) {
      actionButtons.push(el('button', {
        type: 'button',
        className: 'tw-ext-map-btn tw-ext-map-btn-primary',
        textContent: '写入输入框：前往此地',
        onClick: () => {
          const crossTxt = vParent && pReg && vParent.key !== pReg.key ? `${vParent.name}的` : '';
          fillTavernInput(`我动身前往${crossTxt}「${viewLoc.name}」。`);
        }
      }));
    }

    refs.sidePanel.appendChild(el('div', { className: 'tw-ext-map-card' }, [
      el('h3', { textContent: '正在查看：' + viewLoc.name }),
      el('p', { textContent: (vParent && vParent.scale !== 'world' ? `[${vParent.name}] ` : '') + (viewLoc.brief || '暂无说明') }),
      el('div', { style: 'margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;' }, actionButtons)
    ]));
  }

  // 3. 相邻出口卡
  if (pLoc) {
    const nbs = MapCore.getConnectedNeighbors(mapData, pLoc.key);
    const listBox = el('div', { className: 'tw-ext-map-exits' });
    for (const nb of nbs) {
      const tReg = MapCore.findLocation(mapData, nb.target.parent);
      const crossLabel = (tReg && pReg && tReg.key !== pReg.key) ? `[${tReg.name}] ` : '';
      listBox.appendChild(el('div', { className: 'tw-ext-map-exit-row' }, [
        el('span', { textContent: crossLabel + nb.target.name }),
        el('button', {
          type: 'button',
          className: 'tw-ext-map-btn',
          style: 'min-height:32px;padding:4px 10px;font-size:12px;',
          textContent: '前往',
          onClick: () => {
            fillTavernInput(`我沿着${nb.link.label || '道路'}前往「${nb.target.name}」。`);
          }
        })
      ]));
    }
    refs.sidePanel.appendChild(el('div', { className: 'tw-ext-map-card' }, [
      el('h3', { textContent: '相邻可直达去处' }),
      nbs.length ? listBox : el('p', { textContent: '当前无直接相邻通道，随着剧情探索新地点会自动连通。' })
    ]));
  }

  // 4. 预设切换与 JSON 存档双向互通面板
  if (uiState.showDataDrawer) {
    const presetSelect = el('select', { className: 'tw-ext-map-input' }, STARTER_OPTIONS.map(opt => (
      el('option', { value: opt.value, textContent: opt.label })
    )));
    presetSelect.value = getSettings().defaultStarter || 'blank';

    const seedInput = el('input', {
      type: 'text',
      className: 'tw-ext-map-input',
      placeholder: '可选随机种子（仅随机题材生效）'
    });

    const jsonArea = el('textarea', { className: 'tw-ext-map-data-box', spellcheck: 'false' });
    jsonArea.value = JSON.stringify(mapData, null, 2);

    refs.sidePanel.insertBefore(el('div', { className: 'tw-ext-map-card tw-ext-map-card-accent' }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:6px;' }, [
        el('h3', { textContent: '切换预设 / 生成新图（仅影响当前聊天）' }),
        el('button', {
          type: 'button',
          className: 'tw-ext-map-btn',
          style: 'min-height:26px;padding:2px 8px;font-size:11.5px;',
          textContent: '收起',
          onClick: () => { uiState.showDataDrawer = false; renderSidePanel(); }
        })
      ]),
      el('div', { className: 'tw-ext-map-form-row' }, [
        el('label', { textContent: '选择地图模板或预设' }),
        presetSelect
      ]),
      el('div', { className: 'tw-ext-map-form-row' }, [
        el('label', { textContent: '随机种子（留空自动生成）' }),
        seedInput
      ]),
      el('div', { style: 'margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;' }, [
        el('button', {
          type: 'button',
          className: 'tw-ext-map-btn tw-ext-map-btn-primary',
          textContent: '应用到当前聊天',
          onClick: () => {
            pushUndoSnapshot('切换地图预设');
            mapData = buildStarterMap(presetSelect.value, seedInput.value.trim());
            alignPointersToPlayer();
            if (!uiState.activeDistrictKey) {
              uiState.viewLayer = 'world';
            }
            fitCameraToContent('world');
            fitCameraToContent('region');
            fitCameraToContent('building');
            fitCameraToContent('scene');
            saveMapStateForChat();
            renderAll();
            notifyHost('已为当前聊天切换新地图并更新自动注入提示词！（误点可点「撤回」恢复原图）', 'success');
          }
        }),
        el('button', {
          type: 'button',
          className: 'tw-ext-map-btn',
          textContent: '跳过旧楼(标最新)',
          onClick: markLatestFloorSynced
        })
      ])
    ]), refs.sidePanel.children[1] || null);

    refs.sidePanel.insertBefore(el('div', { className: 'tw-ext-map-card' }, [
      el('h3', { textContent: 'JSON 存档导入 / 导出（与本地制图台互通）' }),
      jsonArea,
      el('div', { style: 'margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;' }, [
        el('button', {
          type: 'button',
          className: 'tw-ext-map-btn tw-ext-map-btn-teal',
          textContent: '从上方 JSON 覆盖载入',
          onClick: () => {
            try {
              const parsed = JSON.parse(jsonArea.value);
              const ck = MapCore.validateMapData(parsed);
              if (!ck.ok) {
                notifyHost('JSON 校验失败：' + ck.error, 'error');
                return;
              }
              pushUndoSnapshot('导入 JSON 覆盖地图');
              mapData = ck.data;
              alignPointersToPlayer();
              if (!uiState.activeDistrictKey) {
                uiState.viewLayer = 'world';
              }
              fitCameraToContent('world');
              fitCameraToContent('region');
              fitCameraToContent('building');
              fitCameraToContent('scene');
              saveMapStateForChat();
              renderAll();
              notifyHost('已导入新地图存档并保存到当前聊天！', 'success');
            } catch (err) {
              notifyHost('JSON 格式有误：' + err.message, 'error');
            }
          }
        }),
        el('button', {
          type: 'button',
          className: 'tw-ext-map-btn',
          textContent: '重扫最近16楼',
          onClick: resetFloorCursorForChat
        })
      ])
    ]), refs.sidePanel.children[2] || null);
  }

  // 5. 场景平面「重新绘制 / 切换蓝图」专属面板（置顶显示，绝不被底部遮挡裁切）
  if (uiState.showRedrawDrawer) {
    const targetSceneLoc = MapCore.findLocation(mapData, uiState.activeLocationKey || uiState.selectedKey || MapCore.getPlayerLocationKey(mapData));
    const curScene = targetSceneLoc && targetSceneLoc.sceneKey && mapData.scenes ? mapData.scenes[targetSceneLoc.sceneKey] : null;
    const curBpInfo = (curScene && typeof MapCore.getBlueprintInfo === 'function')
      ? MapCore.getBlueprintInfo(curScene.blueprintId)
      : null;
    const allBps = typeof MapCore.getAllBlueprintOptions === 'function'
      ? MapCore.getAllBlueprintOptions()
      : Object.entries(MapCore.SCENE_BLUEPRINTS || {}).map(([id, v]) => ({ id, label: v.label }));

    const bpSearch = el('input', {
      type: 'text',
      className: 'tw-ext-map-input',
      placeholder: '搜索蓝图（如：仓库 / 快线 / 沙滩 / 咖啡 / 实验室 / 夜店）'
    });
    const bpSelect = el('select', { id: 'tw-ext-map-redraw-select', className: 'tw-ext-map-input', style: 'flex:1;min-width:0;' });
    const populateBps = kw => {
      const q = String(kw || '').trim().toLowerCase();
      const filtered = q ? allBps.filter(b => b.label.toLowerCase().includes(q) || b.id.toLowerCase().includes(q)) : allBps;
      bpSelect.textContent = '';
      for (const b of filtered) {
        bpSelect.appendChild(el('option', { value: b.id, textContent: b.label }));
      }
      if (curScene && filtered.some(b => b.id === curScene.blueprintId)) {
        bpSelect.value = curScene.blueprintId;
      }
    };
    populateBps('');
    bpSearch.addEventListener('input', () => populateBps(bpSearch.value));

    const chkKeepProps = el('input', { type: 'checkbox', checked: true });

    refs.sidePanel.insertBefore(el('div', { id: 'tw-ext-map-redraw-card', className: 'tw-ext-map-card tw-ext-map-card-accent' }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:6px;' }, [
        el('h3', { textContent: '重新绘制：' + (targetSceneLoc ? targetSceneLoc.name : '当前地点') }),
        el('button', {
          type: 'button',
          className: 'tw-ext-map-btn',
          style: 'min-height:26px;padding:2px 8px;font-size:11.5px;',
          textContent: '收起',
          onClick: () => {
            uiState.showRedrawDrawer = false;
            renderSidePanel();
          }
        })
      ]),
      el('p', {
        style: 'font-size:11.5px;color:#6E6454;margin-top:2px;',
        textContent: '当前模板：' + (curBpInfo ? curBpInfo.label : (curScene?.blueprintId || '未生成'))
      }),
      el('div', { className: 'tw-ext-map-form-row', style: 'margin-top:8px;' }, [
        el('label', { textContent: '① 选定蓝图并立即重绘（共 60 套）：' }),
        bpSearch,
        el('div', { style: 'display:flex;gap:6px;align-items:center;' }, [
          bpSelect,
          el('button', {
            id: 'tw-ext-map-btn-redraw-apply',
            type: 'button',
            className: 'tw-ext-map-btn tw-ext-map-btn-primary',
            style: 'flex-shrink:0;',
            textContent: '按所选重绘',
            onClick: () => {
              if (!bpSelect.value) return;
              redrawSceneForCurrentLocation(bpSelect.value, chkKeepProps.checked);
            }
          })
        ])
      ]),
      el('div', { style: 'margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between;' }, [
        el('button', {
          id: 'tw-ext-map-btn-redraw-auto',
          type: 'button',
          className: 'tw-ext-map-btn tw-ext-map-btn-teal',
          textContent: '② 按名称智能匹配重绘',
          onClick: () => redrawSceneForCurrentLocation(null, chkKeepProps.checked)
        }),
        el('label', { style: 'display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:#5A5043;' }, [
          chkKeepProps,
          el('span', { textContent: '保留剧情物件' })
        ])
      ])
    ]), refs.sidePanel.children[1] || null);
  }

  // 6. 「查找与人物定位」面板（一键回自己 + 全部人物快跳 + 全局搜索地区/片区/建筑）
  if (uiState.showSearchDrawer) {
    const pName = getUserPersonaName();
    const allActors = (mapData.atlas && mapData.atlas.actors) || [];
    const actorChips = allActors.map(act => {
      const aLoc = MapCore.findLocation(mapData, act.locationKey);
      const isMe = act.actorKey === 'player';
      const isEnemy = act.faction === 'enemy';
      return el('button', {
        type: 'button',
        className: 'tw-ext-map-chip' + (isMe ? ' is-me' : (isEnemy ? ' is-enemy' : '')),
        textContent: `${isEnemy ? '[反] ' : ''}${act.displayName || pName}${aLoc ? ' · ' + aLoc.name : ''}`,
        onClick: () => {
          if (aLoc) jumpToLocationKey(aLoc.key, false);
        }
      });
    });

    const searchInput = el('input', {
      id: 'tw-ext-map-search-input',
      type: 'text',
      className: 'tw-ext-map-input',
      placeholder: '搜索地区 / 片区 / 建筑（如：快线、202、暗街、沙滩）',
      value: uiState.searchQuery || ''
    });

    const scopeDefs = [
      ['all', '全部'],
      ['region', '地区'],
      ['district', '片区'],
      ['building', '建筑']
    ];
    const scopeRow = el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;' }, scopeDefs.map(([scId, scLabel]) => (
      el('button', {
        type: 'button',
        className: 'tw-ext-map-btn' + (uiState.searchScope === scId ? ' tw-ext-map-btn-teal' : ''),
        style: 'min-height:26px;padding:2px 8px;font-size:11.5px;',
        textContent: scLabel,
        onClick: () => {
          uiState.searchScope = scId;
          renderSearchResults();
          for (const b of scopeRow.querySelectorAll('button')) {
            b.classList.toggle('tw-ext-map-btn-teal', b.textContent === scLabel);
          }
        }
      })
    )));

    const resultList = el('div', { id: 'tw-ext-map-search-results', className: 'tw-ext-map-search-list' });
    const renderSearchResults = () => {
      const q = String(uiState.searchQuery || '').trim().toLowerCase();
      const allLocs = (mapData.atlas && mapData.atlas.locations) || [];
      const matched = [];
      for (const l of allLocs) {
        if (l.scale === 'world') continue;
        const parentObj = MapCore.findLocation(mapData, l.parent);
        const tier = l.scale === 'region'
          ? 'region'
          : (parentObj && parentObj.scale === 'region' ? 'district' : 'building');
        if (uiState.searchScope !== 'all' && uiState.searchScope !== tier) continue;
        const hay = `${l.name} ${l.brief || ''} ${parentObj ? parentObj.name : ''}`.toLowerCase();
        if (q && !hay.includes(q)) continue;
        matched.push({ loc: l, tier });
        if (matched.length >= 40) break;
      }
      resultList.textContent = '';
      if (!matched.length) {
        resultList.appendChild(el('p', { style: 'font-size:12px;color:#857A6A;padding:6px 2px;', textContent: '没有找到匹配的地点，换个关键词试试。' }));
        return;
      }
      for (const item of matched) {
        const tierLabel = item.tier === 'region' ? '地区' : (item.tier === 'district' ? '片区' : '建筑');
        resultList.appendChild(el('button', {
          type: 'button',
          className: 'tw-ext-map-search-item',
          onClick: () => jumpToLocationKey(item.loc.key, false)
        }, [
          el('span', { className: 'tw-ext-map-search-name', textContent: item.loc.name }),
          el('span', { className: 'tw-ext-map-search-meta', textContent: `[${tierLabel}] ${getLocationBreadcrumb(item.loc)}` })
        ]));
      }
    };
    searchInput.addEventListener('input', () => {
      uiState.searchQuery = searchInput.value;
      renderSearchResults();
    });
    renderSearchResults();

    refs.sidePanel.insertBefore(el('div', { id: 'tw-ext-map-search-card', className: 'tw-ext-map-card tw-ext-map-card-accent' }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:6px;' }, [
        el('h3', { textContent: '快速查找与定位' }),
        el('button', {
          type: 'button',
          className: 'tw-ext-map-btn',
          style: 'min-height:26px;padding:2px 8px;font-size:11.5px;',
          textContent: '关闭',
          onClick: () => { uiState.showSearchDrawer = false; renderSidePanel(); }
        })
      ]),
      el('div', { style: 'margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;' }, [
        el('button', {
          id: 'tw-ext-map-btn-jump-self',
          type: 'button',
          className: 'tw-ext-map-btn tw-ext-map-btn-primary',
          textContent: `回到「${pName}」当前所在（${pLoc ? pLoc.name : '未定位'}）`,
          onClick: () => {
            alignPointersToPlayer();
            if (uiState.viewLayer === 'world') uiState.viewLayer = 'region';
            fitCameraToContent(uiState.viewLayer);
            uiState.showSearchDrawer = false;
            uiState.mobileSheetExpanded = false;
            renderAll();
          }
        })
      ]),
      actorChips.length > 1
        ? el('div', { style: 'margin-top:8px;' }, [
            el('div', { style: 'font-size:11.5px;color:#6E6454;margin-bottom:4px;', textContent: '全部人物快跳：' }),
            el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;' }, actorChips)
          ])
        : null,
      el('div', { className: 'tw-ext-map-form-row', style: 'margin-top:8px;' }, [
        searchInput,
        scopeRow,
        resultList
      ])
    ]), refs.sidePanel.children[1] || null);
  }

  // 7. 手机端可视化「编辑模式」工具卡（改名/简介、手动移位、增删连线、新增/删除地点与 NPC、随时撤回）
  if (uiState.editMode) {
    // 优先编辑当前选中节点；若未选中则按当前图层选择当前地区/片区，绝不擅自跳回主角节点
    let editTarget = MapCore.findLocation(mapData, uiState.selectedKey);
    if (!editTarget || editTarget.scale === 'world') {
      if (uiState.viewLayer === 'world') {
        editTarget = MapCore.findLocation(mapData, uiState.activeRegionKey) || MapCore.getRegions(mapData)[0] || null;
      } else if (uiState.viewLayer === 'region') {
        editTarget = MapCore.getLocationsInRegion(mapData, uiState.activeRegionKey)[0]
          || MapCore.findLocation(mapData, uiState.activeRegionKey) || null;
      } else {
        editTarget = MapCore.findLocation(mapData, uiState.activeLocationKey)
          || MapCore.findLocation(mapData, uiState.activeDistrictKey)
          || MapCore.findLocation(mapData, uiState.activeRegionKey) || null;
      }
    }
    const pName = getUserPersonaName();

    // 7a. 编辑当前选中节点
    if (editTarget && editTarget.scale !== 'world') {
      const nameIn = el('input', { id: 'tw-ext-map-edit-name', type: 'text', className: 'tw-ext-map-input', value: editTarget.name || '' });
      const briefIn = el('textarea', { id: 'tw-ext-map-edit-brief', className: 'tw-ext-map-input', rows: '2', style: 'min-height:48px;resize:vertical;' });
      briefIn.value = editTarget.brief || '';

      // 同层可连线的其他节点列表
      const peerCandidates = ((mapData.atlas && mapData.atlas.locations) || []).filter(l => {
        if (l.key === editTarget.key || l.scale === 'world') return false;
        if (editTarget.scale === 'region') return l.scale === 'region';
        return l.parent === editTarget.parent || l.scale === 'district';
      });
      const linkTargetSel = el('select', { className: 'tw-ext-map-input' }, peerCandidates.slice(0, 60).map(c => (
        el('option', { value: c.key, textContent: `${c.name}${c.parent !== editTarget.parent ? '（跨区/片区）' : ''}` })
      )));
      const linkLabelIn = el('input', { type: 'text', className: 'tw-ext-map-input', placeholder: '路线名（如：教学楼楼梯 / 街道）' });

      const curLinks = (mapData.atlas.links || []).filter(lk => lk.from === editTarget.key || lk.to === editTarget.key);
      const linkChipRow = el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;' }, curLinks.map(lk => {
        const otherKey = lk.from === editTarget.key ? lk.to : lk.from;
        const otherLoc = MapCore.findLocation(mapData, otherKey);
        return el('button', {
          type: 'button',
          className: 'tw-ext-map-chip',
          title: '点击删除此连线',
          textContent: `× ${(otherLoc && otherLoc.name) || otherKey}${lk.label ? '(' + lk.label + ')' : ''}`,
          onClick: () => removeManualLink(lk.id)
        });
      }));

      const isConfirmDel = uiState.pendingDeleteKey === editTarget.key;

      refs.sidePanel.insertBefore(el('div', { id: 'tw-ext-map-edit-node-card', className: 'tw-ext-map-card tw-ext-map-card-edit' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;' }, [
          el('h3', { textContent: '编辑选中：' + editTarget.name }),
          el('div', { style: 'display:flex;align-items:center;gap:6px;' }, [
            undoStack.length > 0
              ? el('button', {
                  type: 'button',
                  className: 'tw-ext-map-btn tw-ext-map-btn-undo-inline',
                  style: 'min-height:24px;padding:2px 8px;font-size:11.5px;',
                  textContent: `↶ 撤回(${undoStack.length})`,
                  onClick: undoLastEdit
                })
              : null,
            el('span', { style: 'font-size:11px;color:#9E341E;font-weight:600;', textContent: '可拖移节点' })
          ])
        ]),
        el('div', { className: 'tw-ext-map-form-row' }, [
          el('label', { textContent: '名称（含 1F/2F/3F/RF 自动亮楼层角标）' }),
          nameIn
        ]),
        el('div', { className: 'tw-ext-map-form-row' }, [
          el('label', { textContent: '环境简介' }),
          briefIn
        ]),
        el('div', { style: 'margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;' }, [
          el('button', {
            id: 'tw-ext-map-btn-edit-save',
            type: 'button',
            className: 'tw-ext-map-btn tw-ext-map-btn-primary',
            textContent: '保存修改',
            onClick: () => updateLocationMeta(editTarget.key, nameIn.value, briefIn.value)
          }),
          editTarget.scale !== 'region'
            ? el('button', {
                id: 'tw-ext-map-btn-move-here',
                type: 'button',
                className: 'tw-ext-map-btn tw-ext-map-btn-teal',
                textContent: `把「${pName}」移到这里`,
                onClick: () => movePlayerToLocationKey(editTarget.key)
              })
            : null,
          el('button', {
            id: 'tw-ext-map-btn-edit-delete',
            type: 'button',
            className: 'tw-ext-map-btn' + (isConfirmDel ? ' tw-ext-map-btn-danger' : ''),
            textContent: isConfirmDel ? '再点一次确认删除' : '删除此地点',
            onClick: () => {
              if (uiState.pendingDeleteKey === editTarget.key) {
                deleteManualLocation(editTarget.key);
              } else {
                uiState.pendingDeleteKey = editTarget.key;
                renderSidePanel();
                notifyHost(`再次点击「再点一次确认删除」即可删除「${editTarget.name}」`, 'warning');
              }
            }
          })
        ]),
        el('div', { className: 'tw-ext-map-form-row', style: 'margin-top:10px;border-top:1px dashed #DFD4C2;padding-top:8px;' }, [
          el('label', { textContent: `管理连线（现有 ${curLinks.length} 条，点 × 可删除）` }),
          curLinks.length ? linkChipRow : el('span', { style: 'font-size:11.5px;color:#8A7E6E;', textContent: '暂无连线' }),
          peerCandidates.length
            ? el('div', { style: 'display:flex;flex-direction:column;gap:5px;margin-top:6px;' }, [
                linkTargetSel,
                el('div', { style: 'display:flex;gap:6px;' }, [
                  linkLabelIn,
                  el('button', {
                    type: 'button',
                    className: 'tw-ext-map-btn tw-ext-map-btn-teal',
                    style: 'flex-shrink:0;',
                    textContent: '+ 连线',
                    onClick: () => addManualLink(editTarget.key, linkTargetSel.value, linkLabelIn.value)
                  })
                ])
              ])
            : null
        ])
      ]), refs.sidePanel.children[1] || null);
    }

    // 7b. 新增地点 / 建筑 / 楼层卡片（跟随当前图层自动适配）
    const addLayerName = uiState.viewLayer === 'world'
      ? '新地区（世界图）'
      : (uiState.viewLayer === 'region' ? '新片区（当前地区图）' : '新建筑 / 楼层（当前建筑图）');
    const curSiblings = uiState.viewLayer === 'world'
      ? MapCore.getRegions(mapData)
      : (uiState.viewLayer === 'region'
        ? MapCore.getLocationsInRegion(mapData, uiState.activeRegionKey)
        : MapCore.getBuildingsInDistrict(mapData, uiState.activeDistrictKey));
    const addNameIn = el('input', { id: 'tw-ext-map-add-name', type: 'text', className: 'tw-ext-map-input', placeholder: uiState.viewLayer === 'building' ? '例如：教学楼4F物理实验室 / 海边咖啡厅' : '输入新地点名称' });
    const addConnSel = el('select', { className: 'tw-ext-map-input' }, [
      el('option', { value: '', textContent: '（自动就近摆放，不强行连线）' }),
      ...curSiblings.map(s => el('option', { value: s.key, textContent: '连接到：' + s.name }))
    ]);
    if (editTarget && curSiblings.some(s => s.key === editTarget.key)) {
      addConnSel.value = editTarget.key;
    }
    const addRoadIn = el('input', { type: 'text', className: 'tw-ext-map-input', placeholder: '通道名（如：教学楼楼梯 / 街道，选填）' });
    const addBriefIn = el('input', { type: 'text', className: 'tw-ext-map-input', placeholder: '一句话环境说明（选填）' });

    // 7c. 快速管理人物棋子
    const npcNameIn = el('input', { type: 'text', className: 'tw-ext-map-input', placeholder: '新增/移动人物名（如：星见）' });
    const npcRows = ((mapData.atlas && mapData.atlas.actors) || [])
      .filter(a => a && a.actorKey !== 'player')
      .map(a => {
        const aLoc = MapCore.findLocation(mapData, a.locationKey);
        return el('button', {
          type: 'button',
          className: 'tw-ext-map-chip',
          textContent: `× ${a.displayName}${aLoc ? '(' + aLoc.name + ')' : ''}`,
          title: '点击移除该 NPC 棋子',
          onClick: () => removeManualNpc(a.actorKey)
        });
      });

    refs.sidePanel.insertBefore(el('div', { id: 'tw-ext-map-add-node-card', className: 'tw-ext-map-card tw-ext-map-card-edit' }, [
      el('h3', { textContent: '+ 新增' + addLayerName }),
      el('div', { className: 'tw-ext-map-form-row' }, [addNameIn, addConnSel, addRoadIn, addBriefIn]),
      el('div', { style: 'margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;' }, [
        el('button', {
          id: 'tw-ext-map-btn-add-create',
          type: 'button',
          className: 'tw-ext-map-btn tw-ext-map-btn-primary',
          textContent: '+ 创建并自动绘图',
          onClick: () => createManualLocation({
            name: addNameIn.value,
            brief: addBriefIn.value,
            connectKey: addConnSel.value,
            roadLabel: addRoadIn.value
          })
        })
      ]),
      el('div', { className: 'tw-ext-map-form-row', style: 'margin-top:10px;border-top:1px dashed #DFD4C2;padding-top:8px;' }, [
        el('label', { textContent: '人物棋子管理（点 × 可删多余 NPC）' }),
        npcRows.length ? el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;margin-bottom:4px;' }, npcRows) : null,
        el('div', { style: 'display:flex;gap:6px;' }, [
          npcNameIn,
          el('button', {
            type: 'button',
            className: 'tw-ext-map-btn tw-ext-map-btn-teal',
            style: 'flex-shrink:0;',
            textContent: '+ 放到选中处',
            onClick: () => addOrMoveManualNpc(npcNameIn.value, (editTarget && editTarget.key) || pKey)
          })
        ])
      ])
    ]), refs.sidePanel.children[2] || null);
  }
}

function getViewportMetrics() {
  const vv = window.visualViewport;
  const w = Math.max(300, Math.round((vv && vv.width) || window.innerWidth || document.documentElement.clientWidth || 375));
  const h = Math.max(360, Math.round((vv && vv.height) || window.innerHeight || document.documentElement.clientHeight || 667));
  return { width: w, height: h };
}

function positionFabSafely(resetToDefault = false) {
  const fab = refs.fab;
  if (!fab) return;
  const vp = getViewportMetrics();
  const fw = fab.offsetWidth || 42;
  const fh = fab.offsetHeight || 42;
  const maxL = Math.max(8, vp.width - fw - 8);
  const maxT = Math.max(52, vp.height - fh - 16);

  if (resetToDefault || !fab.dataset.twPositioned) {
    const defLeft = Math.max(8, vp.width - fw - 10);
    const defTop = Math.max(64, Math.min(maxT, Math.round(vp.height * 0.72)));
    fab.style.left = defLeft + 'px';
    fab.style.top = defTop + 'px';
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
    fab.dataset.twPositioned = '1';
  } else {
    const curL = parseFloat(fab.style.left);
    const curT = parseFloat(fab.style.top);
    const nextL = Number.isFinite(curL) ? Math.max(8, Math.min(maxL, curL)) : maxL;
    const nextT = Number.isFinite(curT) ? Math.max(52, Math.min(maxT, curT)) : Math.round(vp.height * 0.72);
    fab.style.left = nextL + 'px';
    fab.style.top = nextT + 'px';
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
  }
}

function syncFabVisibility() {
  const fab = refs.fab;
  if (!fab) return;
  const settings = getSettings();
  const shouldShow = Boolean(settings.enabled && settings.showFab);
  const supportsPopover = typeof fab.showPopover === 'function' && fab.hasAttribute('popover');

  if (shouldShow) {
    fab.hidden = false;
    if (supportsPopover) {
      try {
        if (!fab.matches(':popover-open')) fab.showPopover();
      } catch {}
    }
    positionFabSafely(false);
  } else {
    if (supportsPopover) {
      try {
        if (fab.matches(':popover-open')) fab.hidePopover();
      } catch {}
    }
    fab.hidden = true;
  }
}

function syncDialogViewportSize() {
  const dlg = refs.backdrop;
  if (!dlg || !uiState.open) return;
  const vp = getViewportMetrics();
  dlg.style.width = vp.width + 'px';
  dlg.style.height = vp.height + 'px';
}

function renderAll() {
  if (!mapData) return;
  syncPlayerPersonaName(mapData);

  if (refs.titleText) {
    refs.titleText.textContent = (mapData.meta && mapData.meta.title) || '2D 地图';
  }
  if (refs.btnFocus) {
    refs.btnFocus.textContent = '查找';
    refs.btnFocus.classList.toggle('tw-ext-map-btn-teal', Boolean(uiState.showSearchDrawer));
    refs.btnFocus.title = `搜索地区/片区/建筑，或一键回到 ${getUserPersonaName()} / 任意 NPC 位置`;
  }
  if (refs.btnEdit) {
    refs.btnEdit.textContent = uiState.editMode ? '完成编辑' : '编辑';
    refs.btnEdit.classList.toggle('tw-ext-map-btn-primary', Boolean(uiState.editMode));
  }
  if (refs.btnUndo) {
    const canUndo = undoStack.length > 0;
    refs.btnUndo.hidden = !canUndo;
    if (canUndo) {
      const lastLabel = undoStack[undoStack.length - 1]?.label || '上一步';
      refs.btnUndo.textContent = `撤回(${undoStack.length})`;
      refs.btnUndo.title = `撤回「${lastLabel}」（共保留 ${undoStack.length} 步，完成编辑后仍可随时撤回）`;
    }
  }
  if (refs.canvasWrap) {
    refs.canvasWrap.classList.toggle('is-editing', Boolean(uiState.editMode && uiState.viewLayer !== 'scene'));
  }
  if (refs.editBanner) {
    refs.editBanner.hidden = !(uiState.editMode && uiState.viewLayer !== 'scene');
  }
  if (refs.btnRedrawFloat) {
    refs.btnRedrawFloat.hidden = uiState.viewLayer !== 'scene';
  }
  if (refs.tabWorld) refs.tabWorld.setAttribute('aria-selected', String(uiState.viewLayer === 'world'));
  if (refs.tabRegion) refs.tabRegion.setAttribute('aria-selected', String(uiState.viewLayer === 'region'));
  if (refs.tabBuilding) refs.tabBuilding.setAttribute('aria-selected', String(uiState.viewLayer === 'building'));
  if (refs.tabScene) refs.tabScene.setAttribute('aria-selected', String(uiState.viewLayer === 'scene'));

  updateZoomText();
  updateInjectBadge();
  updateSyncButtonLabel();
  syncFabVisibility();

  if (uiState.open) {
    syncDialogViewportSize();
    renderCanvas();
    renderSidePanel();
  }
}

function openDrawer() {
  if (!mapData) loadMapStateForChat();
  uiState.open = true;
  const dlg = refs.backdrop;
  if (dlg) {
    dlg.hidden = false;
    syncDialogViewportSize();
    if (typeof dlg.showModal === 'function') {
      try {
        if (!dlg.open) dlg.showModal();
      } catch {
        dlg.setAttribute('open', '');
      }
    } else {
      dlg.setAttribute('open', '');
    }
  }
  fitCameraToContent(uiState.viewLayer);
  renderAll();
  refs.btnClose?.focus();
}

function closeDrawer() {
  uiState.open = false;
  const dlg = refs.backdrop;
  if (dlg) {
    if (typeof dlg.close === 'function' && dlg.open) {
      try { dlg.close(); } catch {}
    }
    dlg.removeAttribute('open');
    dlg.hidden = true;
  }
  // 弹窗关闭后确保顶层悬浮球仍保持显示并落在安全像素坐标内
  syncFabVisibility();
}

function toggleDrawer() {
  if (uiState.open) closeDrawer();
  else openDrawer();
}

// --- 悬浮球拖拽贴边 + 画布手势（滚轮 / 双指捏合 / 单指平移） ---

function bindFabDragAndClick(fab) {
  let st = null;
  fab.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const rect = fab.getBoundingClientRect();
    st = { id: e.pointerId, sx: e.clientX, sy: e.clientY, left: rect.left, top: rect.top, moved: false };
    try { fab.setPointerCapture(e.pointerId); } catch {}
  });
  fab.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.sx, dy = e.clientY - st.sy;
    if (!st.moved && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      st.moved = true;
      fab.classList.add('is-dragging');
    }
    if (!st.moved) return;
    const vp = getViewportMetrics();
    const nx = Math.max(8, Math.min(vp.width - (fab.offsetWidth || 42) - 8, st.left + dx));
    const ny = Math.max(50, Math.min(vp.height - (fab.offsetHeight || 42) - 8, st.top + dy));
    fab.style.left = nx + 'px';
    fab.style.top = ny + 'px';
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
    fab.dataset.twPositioned = '1';
  });
  const endFab = e => {
    if (!st || e.pointerId !== st.id) return;
    const wasMoved = st.moved;
    st = null;
    fab.classList.remove('is-dragging');
    try { fab.releasePointerCapture(e.pointerId); } catch {}
    if (wasMoved) {
      const vp = getViewportMetrics();
      const r = fab.getBoundingClientRect();
      const snapLeft = (r.left + r.width / 2) < vp.width / 2
        ? 8
        : Math.max(8, vp.width - r.width - 8);
      fab.style.left = snapLeft + 'px';
    } else {
      toggleDrawer();
    }
  };
  fab.addEventListener('pointerup', endFab);
  fab.addEventListener('pointercancel', endFab);
}

function bindCanvasInteractions(svgHost) {
  let pan = null;
  let nodeDrag = null;
  let pendingTap = null;
  let rafId = null;
  const activeTouch = {};
  let pinch = null;
  let hadMultiTouch = false;
  let gestureBlockUntil = 0;
  let lastTap = { targetId: '', time: 0, x: 0, y: 0 };

  function sched() {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      updateZoomText();
      renderCanvas();
    });
  }

  function handleCanvasTap(tap, x, y) {
    if (!tap) return;
    const now = Date.now();
    const targetId = tap.crossReg
      ? `cross-reg:${tap.crossReg}:${tap.crossKey}`
      : (tap.crossDist ? `cross-dist:${tap.crossDist}` : `node:${uiState.viewLayer}:${tap.nodeKey}`);

    const isDoubleTap = Boolean(
      lastTap.targetId === targetId &&
      (now - lastTap.time) <= 380 &&
      Math.hypot(x - lastTap.x, y - lastTap.y) <= 36
    );

    if (isDoubleTap) {
      lastTap = { targetId: '', time: 0, x: 0, y: 0 };
      // 双击：进入下一层或跨区/跨片区跳转
      if (tap.crossReg) {
        uiState.activeRegionKey = tap.crossReg;
        uiState.selectedKey = tap.crossKey || '';
        uiState.viewLayer = 'region';
        fitCameraToContent('region');
        renderAll();
        return;
      }
      if (tap.crossDist) {
        const distObj = MapCore.findLocation(mapData, tap.crossDist);
        if (distObj) {
          const h = MapCore.resolveHierarchyForKey(mapData, distObj.key);
          uiState.activeRegionKey = h.regionKey || uiState.activeRegionKey;
          uiState.activeDistrictKey = h.districtKey || distObj.key;
          uiState.selectedKey = distObj.key;
          uiState.viewLayer = 'building';
          MapCore.ensureBuildingsForDistrict(mapData, uiState.activeDistrictKey);
          fitCameraToContent('building');
          renderAll();
        }
        return;
      }
      if (tap.nodeKey) {
        const nodeObj = MapCore.findLocation(mapData, tap.nodeKey);
        if (!nodeObj) return;
        uiState.selectedKey = tap.nodeKey;
        if (uiState.viewLayer === 'world' && nodeObj.scale === 'region') {
          uiState.activeRegionKey = tap.nodeKey;
          uiState.viewLayer = 'region';
          fitCameraToContent('region');
          renderAll();
        } else if (uiState.viewLayer === 'region') {
          uiState.activeDistrictKey = tap.nodeKey;
          uiState.activeLocationKey = tap.nodeKey;
          uiState.viewLayer = 'building';
          MapCore.ensureBuildingsForDistrict(mapData, tap.nodeKey);
          fitCameraToContent('building');
          renderAll();
        } else if (uiState.viewLayer === 'building') {
          uiState.activeLocationKey = tap.nodeKey;
          uiState.viewLayer = 'scene';
          fitCameraToContent('scene');
          renderAll();
        }
      }
      return;
    }

    // 单击：绝不跳转，仅选中高亮并在底部提示“双击进入/跳转”
    lastTap = { targetId, time: now, x, y };
    if (tap.crossReg) {
      const targetReg = MapCore.findLocation(mapData, tap.crossReg);
      const targetLoc = MapCore.findLocation(mapData, tap.crossKey);
      if (targetLoc) uiState.selectedKey = targetLoc.key;
      renderAll();
      if (refs.statusText) {
        refs.statusText.textContent = `跨区通道「${(targetReg && targetReg.name) || '相邻地区'}」· 双击即可前往查看`;
      }
      return;
    }
    if (tap.crossDist) {
      const distObj = MapCore.findLocation(mapData, tap.crossDist);
      if (distObj) uiState.selectedKey = distObj.key;
      renderAll();
      if (refs.statusText) {
        refs.statusText.textContent = `相邻片区「${(distObj && distObj.name) || '邻近片区'}」· 双击即可切换`;
      }
      return;
    }
    if (tap.nodeKey) {
      const nodeObj = MapCore.findLocation(mapData, tap.nodeKey);
      if (!nodeObj) return;
      uiState.selectedKey = tap.nodeKey;
      renderAll();
      if (refs.statusText) {
        const nextHint = uiState.viewLayer === 'world'
          ? '双击进入地区图'
          : (uiState.viewLayer === 'region' ? '双击进入建筑图' : (uiState.viewLayer === 'building' ? '双击进入室内场景平面' : ''));
        refs.statusText.textContent = `已选中「${nodeObj.name}」${nextHint ? ' · ' + nextHint : ''}`;
      }
    }
  }

  svgHost.addEventListener('wheel', e => {
    const svgEl = svgHost.querySelector('svg');
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    e.preventDefault();
    const cam = getCamera(uiState.viewLayer);
    const sz = getLayerBaseSize(uiState.viewLayer);
    const oldVb = computeLayerViewBox(uiState.viewLayer);
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const wx = oldVb[0] + relX * oldVb[2];
    const wy = oldVb[1] + relY * oldVb[3];
    const f = e.deltaY < 0 ? 1.14 : (1 / 1.14);
    const nz = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((cam.zoom * f).toFixed(3))));
    if (nz === cam.zoom) return;
    const nw = sz[0] / nz, nh = sz[1] / nz;
    cam.zoom = nz;
    cam.cx = (wx - relX * nw) + nw / 2;
    cam.cy = (wy - relY * nh) + nh / 2;
    sched();
  }, { passive: false });

  svgHost.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    if (e.pointerType === 'touch') {
      activeTouch[e.pointerId] = { x: e.clientX, y: e.clientY };
      const tIds = Object.keys(activeTouch);
      if (tIds.length >= 2) {
        // 第二根手指落地：立刻取消待定点击与单指拖拽，进入双指中点锚定缩放并启用防误触冷却
        hadMultiTouch = true;
        gestureBlockUntil = Date.now() + 380;
        pendingTap = null;
        pan = null;
        nodeDrag = null;
        svgHost.classList.remove('is-panning');
        const pA = activeTouch[tIds[0]], pB = activeTouch[tIds[1]];
        const svgElP = svgHost.querySelector('svg');
        const rectP = svgElP ? svgElP.getBoundingClientRect() : null;
        const camP = getCamera(uiState.viewLayer);
        const oldVbP = computeLayerViewBox(uiState.viewLayer);
        const midX = (pA.x + pB.x) / 2;
        const midY = (pA.y + pB.y) / 2;
        const relX = rectP && rectP.width ? (midX - rectP.left) / rectP.width : 0.5;
        const relY = rectP && rectP.height ? (midY - rectP.top) / rectP.height : 0.5;
        pinch = {
          startDist: Math.max(12, Math.hypot(pA.x - pB.x, pA.y - pB.y)),
          startZoom: camP.zoom,
          wx: oldVbP[0] + relX * oldVbP[2],
          wy: oldVbP[1] + relY * oldVbP[3]
        };
        e.preventDefault();
        return;
      }
      if (tIds.length === 1) {
        hadMultiTouch = false;
      }
    }

    // 记录潜在点击目标（单击只选中不跳转，双击才进入下一层/跨区跳转）
    const cross = e.target.closest('.cross-region-exit');
    const crossDist = !cross ? e.target.closest('.cross-district-exit') : null;
    const nodeEl = (!cross && !crossDist) ? e.target.closest('.map-node') : null;
    if (Date.now() >= gestureBlockUntil && (cross || crossDist || nodeEl)) {
      pendingTap = {
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        crossKey: cross ? cross.getAttribute('data-node-key') : '',
        crossReg: cross ? cross.getAttribute('data-cross-region') : '',
        crossDist: crossDist ? crossDist.getAttribute('data-cross-district') : '',
        nodeKey: nodeEl ? nodeEl.getAttribute('data-node-key') : ''
      };
    } else {
      pendingTap = null;
    }

    const svgEl = svgHost.querySelector('svg');
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const vb = computeLayerViewBox(uiState.viewLayer);
    const cam = getCamera(uiState.viewLayer);

    // 编辑模式下按住节点可直接单指拖动摆位（世界图/地区图/建筑图均支持）
    if (uiState.editMode && uiState.viewLayer !== 'scene' && nodeEl) {
      const dragKey = nodeEl.getAttribute('data-node-key');
      const dragLoc = dragKey ? MapCore.findLocation(mapData, dragKey) : null;
      if (dragLoc && Array.isArray(dragLoc.position)) {
        nodeDrag = {
          id: e.pointerId,
          loc: dragLoc,
          sx: e.clientX,
          sy: e.clientY,
          origX: Number(dragLoc.position[0] || 0),
          origY: Number(dragLoc.position[1] || 0),
          sxRatio: vb[2] / rect.width,
          syRatio: vb[3] / rect.height,
          started: false
        };
        pan = null;
        e.preventDefault();
        return;
      }
    }

    pan = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      scx: cam.cx,
      scy: cam.cy,
      sxRatio: vb[2] / rect.width,
      syRatio: vb[3] / rect.height,
      started: false
    };
    e.preventDefault();
  });

  const onMove = e => {
    if (e.pointerType === 'touch' && activeTouch[e.pointerId]) {
      activeTouch[e.pointerId].x = e.clientX;
      activeTouch[e.pointerId].y = e.clientY;
      if (pinch) {
        const tIds = Object.keys(activeTouch);
        if (tIds.length >= 2) {
          const pA = activeTouch[tIds[0]], pB = activeTouch[tIds[1]];
          const dist = Math.max(12, Math.hypot(pA.x - pB.x, pA.y - pB.y));
          const camP = getCamera(uiState.viewLayer);
          const sz = getLayerBaseSize(uiState.viewLayer);
          const nz = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((pinch.startZoom * (dist / pinch.startDist)).toFixed(3))));
          const svgElP = svgHost.querySelector('svg');
          const rectP = svgElP ? svgElP.getBoundingClientRect() : null;
          camP.zoom = nz;
          if (rectP && rectP.width && rectP.height) {
            const midX = (pA.x + pB.x) / 2;
            const midY = (pA.y + pB.y) / 2;
            const relX = (midX - rectP.left) / rectP.width;
            const relY = (midY - rectP.top) / rectP.height;
            const nw = sz[0] / nz, nh = sz[1] / nz;
            camP.cx = Math.round((pinch.wx - relX * nw) + nw / 2);
            camP.cy = Math.round((pinch.wy - relY * nh) + nh / 2);
          }
          gestureBlockUntil = Date.now() + 380;
          sched();
          return;
        }
      }
    }

    if (nodeDrag && e.pointerId === nodeDrag.id) {
      const ndx = e.clientX - nodeDrag.sx;
      const ndy = e.clientY - nodeDrag.sy;
      if (!nodeDrag.started) {
        if (Math.hypot(ndx, ndy) <= 8) return;
        pushUndoSnapshot(`拖动「${nodeDrag.loc.name}」位置`);
        nodeDrag.started = true;
        pendingTap = null;
        uiState.selectedKey = nodeDrag.loc.key;
      }
      nodeDrag.loc.position = [
        Math.round(nodeDrag.origX + ndx * nodeDrag.sxRatio),
        Math.round(nodeDrag.origY + ndy * nodeDrag.syRatio)
      ];
      sched();
      return;
    }

    if (!pan || e.pointerId !== pan.id) return;
    const dx = e.clientX - pan.sx;
    const dy = e.clientY - pan.sy;
    if (!pan.started) {
      // 超过 10px 阈值才进入拖拽并取消潜在点击，兼容手指轻颤与压在节点上拖图
      if (Math.hypot(dx, dy) <= 10) return;
      pan.started = true;
      pendingTap = null;
      svgHost.classList.add('is-panning');
    }
    const cam = getCamera(uiState.viewLayer);
    cam.cx = Math.round(pan.scx - dx * pan.sxRatio);
    cam.cy = Math.round(pan.scy - dy * pan.syRatio);
    sched();
  };

  const onUp = e => {
    const isCancel = e.type === 'pointercancel';
    if (e.pointerType === 'touch' && activeTouch[e.pointerId]) {
      delete activeTouch[e.pointerId];
      if (Object.keys(activeTouch).length < 2) {
        if (pinch) {
          pinch = null;
          gestureBlockUntil = Date.now() + 380;
        }
      }
    }

    const wasNodeDrag = Boolean(nodeDrag && nodeDrag.id === e.pointerId && nodeDrag.started);
    if (nodeDrag && e.pointerId === nodeDrag.id) {
      const movedLoc = nodeDrag.loc;
      const origPos = [nodeDrag.origX, nodeDrag.origY];
      nodeDrag = null;
      if (wasNodeDrag && isCancel) {
        movedLoc.position = origPos;
        undoStack.pop();
        renderCanvas();
      } else if (wasNodeDrag && !isCancel) {
        mapData.revision = Number(mapData.revision || 1) + 1;
        saveMapStateForChat();
        renderAll();
        notifyHost(`已保存「${movedLoc.name}」的新位置`, 'success');
      }
    }

    const wasPanning = Boolean(pan && pan.id === e.pointerId && pan.started);
    if (pan && e.pointerId === pan.id) {
      pan = null;
      svgHost.classList.remove('is-panning');
    }

    if (pendingTap && e.pointerId === pendingTap.id) {
      const tapToRun = pendingTap;
      pendingTap = null;
      const dist = Math.hypot(e.clientX - tapToRun.sx, e.clientY - tapToRun.sy);
      const remainingTouches = Object.keys(activeTouch).length;
      if (!isCancel && !wasPanning && !wasNodeDrag && !hadMultiTouch && remainingTouches === 0 && dist <= 10 && Date.now() >= gestureBlockUntil) {
        handleCanvasTap(tapToRun, e.clientX, e.clientY);
      }
    }

    if (Object.keys(activeTouch).length === 0) {
      hadMultiTouch = false;
    }
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  domCleanups.push(() => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
  });
}

// --- 挂载主界面、酒馆扩展设置面板与扩展菜单入口 ---

function createDigitalGlobeIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('id', 'tw-ext-map-fab-icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.45');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const specs = [
    ['circle', { cx: '12', cy: '12', r: '9' }],
    ['ellipse', { cx: '12', cy: '12', rx: '4.1', ry: '9' }],
    ['line', { x1: '3', y1: '12', x2: '21', y2: '12' }],
    ['path', { d: 'M4.5 7.6 Q12 9.5 19.5 7.6' }],
    ['path', { d: 'M4.5 16.4 Q12 14.5 19.5 16.4' }],
    ['circle', { cx: '12', cy: '12', r: '1.2', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '16.1', cy: '8.3', r: '0.95', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '7.9', cy: '15.7', r: '0.95', fill: 'currentColor', stroke: 'none' }]
  ];
  for (const [tag, attrs] of specs) {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    svg.appendChild(node);
  }
  return svg;
}

function mountMainOverlay() {
  document.getElementById('tw-ext-map-root')?.remove();
  document.getElementById('tw-ext-map-fab')?.remove();
  document.getElementById('tw-ext-map-backdrop')?.remove();

  const fabIcon = createDigitalGlobeIcon();
  const fab = el('button', {
    id: 'tw-ext-map-fab',
    type: 'button',
    'data-extension-id': MODULE_ID,
    'aria-label': '打开 2D 地图面板'
  }, [fabIcon]);

  // 现代浏览器启用原生 Top-Layer popover="manual"，彻底摆脱 body 高度/overflow/z-index 截断
  if (typeof fab.showPopover === 'function') {
    fab.setAttribute('popover', 'manual');
  }

  const tabWorld = el('button', { type: 'button', className: 'tw-ext-map-btn', textContent: '世界图', onClick: () => { uiState.viewLayer = 'world'; fitCameraToContent('world'); renderAll(); } });
  const tabRegion = el('button', { type: 'button', className: 'tw-ext-map-btn', textContent: '地区图', onClick: () => { uiState.viewLayer = 'region'; fitCameraToContent('region'); renderAll(); } });
  const tabBuilding = el('button', {
    type: 'button',
    className: 'tw-ext-map-btn',
    textContent: '建筑图',
    onClick: () => {
      const h = MapCore.resolveHierarchyForKey(mapData, uiState.selectedKey || uiState.activeDistrictKey || uiState.activeLocationKey || uiState.activeRegionKey);
      if (h.regionKey) uiState.activeRegionKey = h.regionKey;
      if (h.districtKey) uiState.activeDistrictKey = h.districtKey;
      uiState.viewLayer = 'building';
      if (uiState.activeDistrictKey) MapCore.ensureBuildingsForDistrict(mapData, uiState.activeDistrictKey);
      fitCameraToContent('building');
      renderAll();
    }
  });
  const tabScene = el('button', {
    type: 'button',
    className: 'tw-ext-map-btn',
    textContent: '场景平面',
    onClick: () => {
      if (!uiState.activeLocationKey || (MapCore.findLocation(mapData, uiState.activeLocationKey)?.scale === 'region')) {
        const h = MapCore.resolveHierarchyForKey(mapData, uiState.selectedKey || uiState.activeDistrictKey || uiState.activeRegionKey);
        uiState.activeLocationKey = h.buildingKey || h.districtKey || uiState.activeLocationKey;
      }
      uiState.viewLayer = 'scene';
      fitCameraToContent('scene');
      renderAll();
    }
  });
  const btnClose = el('button', { type: 'button', className: 'tw-ext-map-btn', textContent: '关闭', 'aria-label': '关闭地图面板', onClick: closeDrawer });

  const titleText = el('span', { className: 'tw-ext-map-title', textContent: '2D 地图' });
  const injectBadge = el('span', { className: 'tw-ext-map-badge', textContent: '自动注入：开' });

  const head = el('div', { className: 'tw-ext-map-head' }, [
    el('div', { className: 'tw-ext-map-head-row' }, [
      el('div', { style: 'display:flex;align-items:center;gap:8px;min-width:0;' }, [titleText, injectBadge]),
      btnClose
    ]),
    el('div', { className: 'tw-ext-map-tabs' }, [tabWorld, tabRegion, tabBuilding, tabScene])
  ]);

  const chkFog = el('input', {
    type: 'checkbox',
    checked: true,
    onChange: e => { uiState.fogOfWar = e.target.checked; renderCanvas(); }
  });
  const btnFocus = el('button', {
    id: 'tw-ext-map-btn-focus',
    type: 'button',
    className: 'tw-ext-map-btn',
    textContent: '查找',
    onClick: () => {
      uiState.showSearchDrawer = !uiState.showSearchDrawer;
      if (uiState.showSearchDrawer) {
        uiState.showDataDrawer = false;
        uiState.showRedrawDrawer = false;
        uiState.mobileSheetExpanded = true;
      }
      renderAll();
      if (uiState.showSearchDrawer && refs.sidePanel) {
        refs.sidePanel.scrollTop = 0;
        document.getElementById('tw-ext-map-search-input')?.focus?.();
      }
    }
  });
  const btnEdit = el('button', {
    id: 'tw-ext-map-btn-edit',
    type: 'button',
    className: 'tw-ext-map-btn',
    textContent: '编辑',
    title: '开启/关闭手机端可视化改图模式（拖动节点、增删地点/楼层/连线与手动定位）',
    onClick: () => {
      uiState.editMode = !uiState.editMode;
      uiState.pendingDeleteKey = '';
      if (uiState.editMode) {
        uiState.showSearchDrawer = false;
        uiState.showDataDrawer = false;
        uiState.showRedrawDrawer = false;
        uiState.mobileSheetExpanded = true;
        notifyHost('已开启编辑模式：按住节点可拖动位置，误操作可随时点「撤回」。', 'info');
      } else {
        // 退出编辑模式：保持当前所在地区/片区/镜头不动，仅收起底部编辑面板防遮挡
        uiState.mobileSheetExpanded = false;
        const undoTip = undoStack.length > 0 ? '（如有误改，仍可点上方「撤回」恢复）' : '';
        notifyHost('已完成编辑并锁定当前画布。' + undoTip, 'info');
      }
      renderAll();
    }
  });
  const btnUndo = el('button', {
    id: 'tw-ext-map-btn-undo',
    type: 'button',
    className: 'tw-ext-map-btn tw-ext-map-btn-undo',
    textContent: '撤回',
    title: '撤回上一步编辑操作（误删地点/连线/人物均可一键退回）',
    hidden: true,
    onClick: undoLastEdit
  });
  const btnScan = el('button', {
    id: 'tw-ext-map-btn-update',
    type: 'button',
    className: 'tw-ext-map-btn tw-ext-map-btn-teal',
    textContent: '更新地图',
    onClick: () => { scanLatestMessageAndSync(true, true); }
  });
  const btnDataToggle = el('button', {
    type: 'button',
    className: 'tw-ext-map-btn',
    textContent: '存档',
    title: '切换预设地图与 JSON 导入/导出',
    onClick: () => {
      uiState.showDataDrawer = !uiState.showDataDrawer;
      if (uiState.showDataDrawer) {
        uiState.showRedrawDrawer = false;
        uiState.showSearchDrawer = false;
        uiState.mobileSheetExpanded = true;
      }
      renderSidePanel();
      if (uiState.showDataDrawer && refs.sidePanel) {
        refs.sidePanel.scrollTop = 0;
      }
    }
  });

  const btnZoomOut = el('button', { type: 'button', className: 'tw-ext-map-btn', textContent: '-', 'aria-label': '缩小视野', onClick: () => zoomBy(1 / 1.25) });
  const btnZoomPct = el('button', { type: 'button', className: 'tw-ext-map-btn', textContent: '100%', 'aria-label': '全览适配', onClick: () => { fitCameraToContent(uiState.viewLayer); renderCanvas(); updateZoomText(); } });
  const btnZoomIn = el('button', { type: 'button', className: 'tw-ext-map-btn', textContent: '+', 'aria-label': '放大视野', onClick: () => zoomBy(1.25) });

  const subbar = el('div', { className: 'tw-ext-map-subbar' }, [
    el('div', { className: 'tw-ext-map-subbar-group' }, [
      el('label', { className: 'tw-ext-map-fog-label' }, [chkFog, el('span', { textContent: '迷雾' })]),
      btnFocus,
      btnEdit,
      btnUndo,
      btnScan,
      btnDataToggle
    ]),
    el('div', { className: 'tw-ext-map-subbar-group' }, [btnZoomOut, btnZoomPct, btnZoomIn])
  ]);

  const svgHost = el('div', { className: 'tw-ext-map-svg-host' });
  const toastBox = el('div', {
    id: 'tw-ext-map-toast',
    className: 'tw-ext-map-toast',
    role: 'status',
    'aria-live': 'polite',
    title: '点击立刻关闭提示',
    onClick: () => {
      if (modalToastTimer) {
        clearTimeout(modalToastTimer);
        modalToastTimer = null;
      }
      toastBox.classList.remove('is-visible');
    }
  });
  const editBanner = el('div', {
    id: 'tw-ext-map-edit-banner',
    className: 'tw-ext-map-edit-banner',
    textContent: '编辑模式：按住节点可拖动摆位',
    hidden: true
  });
  const btnRedrawFloat = el('button', {
    id: 'tw-ext-map-btn-redraw-float',
    type: 'button',
    className: 'tw-ext-map-redraw-float',
    textContent: '重绘场景',
    title: '按最新规则智能重绘或手动切换 60 套蓝图重画当前场景',
    hidden: true,
    onClick: () => {
      uiState.showRedrawDrawer = !uiState.showRedrawDrawer;
      if (uiState.showRedrawDrawer) {
        uiState.showDataDrawer = false;
        uiState.showSearchDrawer = false;
        uiState.mobileSheetExpanded = true;
      }
      renderSidePanel();
      if (uiState.showRedrawDrawer && refs.sidePanel) {
        refs.sidePanel.scrollTop = 0;
      }
    }
  });
  const canvasWrap = el('div', { className: 'tw-ext-map-canvas-wrap' }, [svgHost, editBanner, toastBox, btnRedrawFloat]);
  const sidePanel = el('aside', { className: 'tw-ext-map-side' });
  const body = el('div', { className: 'tw-ext-map-body' }, [canvasWrap, sidePanel]);

  const statusText = el('span', { textContent: '双指缩放 · 单指拖图 · 单击选中 · 双击进入下层或跨区' });
  const foot = el('div', { className: 'tw-ext-map-foot' }, [statusText]);

  const modal = el('div', { id: 'tw-ext-map-modal', role: 'document', 'aria-label': '2D 地图面板' }, [head, subbar, body, foot]);
  const backdrop = el('dialog', {
    id: 'tw-ext-map-backdrop',
    'data-extension-id': MODULE_ID,
    'aria-label': '2D 地图弹窗',
    hidden: true
  }, [modal]);

  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) closeDrawer();
  });
  backdrop.addEventListener('cancel', e => {
    e.preventDefault();
    closeDrawer();
  });

  // 直接挂载到 document.documentElement（<html>），避开 SillyTavern 手机端 body 固定 44px / transform 陷阱
  const mountHost = document.documentElement || document.body;
  mountHost.appendChild(fab);
  mountHost.appendChild(backdrop);

  Object.assign(refs, {
    root: null, fab, backdrop, titleText, injectBadge, btnFocus, btnEdit, btnUndo, btnScan, btnRedrawFloat,
    tabWorld, tabRegion, tabBuilding, tabScene, btnZoomPct, svgHost, canvasWrap, editBanner, toastBox, sidePanel, statusText, btnClose
  });

  bindFabDragAndClick(fab);
  bindCanvasInteractions(svgHost);

  const onKey = e => {
    if (e.key === 'Escape' && uiState.open) closeDrawer();
  };
  document.addEventListener('keydown', onKey);
  domCleanups.push(() => document.removeEventListener('keydown', onKey));

  const onViewportResize = () => {
    const vv = window.visualViewport;
    if (vv && refs.fab) {
      const ae = document.activeElement;
      const isTyping = Boolean(
        ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT' || ae.isContentEditable)
      );
      const kbOpen = isTyping && vv.height < window.innerHeight * 0.72;
      refs.fab.classList.toggle('is-kb-hidden', kbOpen);
    }
    positionFabSafely(false);
    syncDialogViewportSize();
  };
  const onFocusChange = () => {
    setTimeout(onViewportResize, 80);
  };
  document.addEventListener('focusin', onFocusChange);
  document.addEventListener('focusout', onFocusChange);
  domCleanups.push(() => {
    document.removeEventListener('focusin', onFocusChange);
    document.removeEventListener('focusout', onFocusChange);
  });
  window.addEventListener('resize', onViewportResize);
  domCleanups.push(() => window.removeEventListener('resize', onViewportResize));
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportResize);
    domCleanups.push(() => window.visualViewport.removeEventListener('resize', onViewportResize));
  }
  syncFabVisibility();
  requestAnimationFrame(() => positionFabSafely(true));
}

function mountSettingsPanel() {
  document.getElementById('tw-ext-map-settings')?.remove();
  const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
  if (!container) return;

  const settings = getSettings();

  const chkEnabled = el('input', {
    type: 'checkbox',
    checked: settings.enabled,
    onChange: e => {
      persistSettings({ enabled: e.target.checked });
      syncBodyHideClass();
      syncExtensionPrompt();
      renderAll();
    }
  });

  const chkShowFab = el('input', {
    type: 'checkbox',
    checked: settings.showFab,
    onChange: e => {
      persistSettings({ showFab: e.target.checked });
      renderAll();
    }
  });

  const chkHideTags = el('input', {
    type: 'checkbox',
    checked: settings.hideMessageTags,
    onChange: e => {
      persistSettings({ hideMessageTags: e.target.checked });
      hideTagsInChatDom();
    }
  });

  // 更新驱动模式切换：主模型自动注入 vs 独立副 API 后台解析
  const modeSelect = el('select', { id: 'tw-ext-map-mode-select', className: 'text_pole tw-ext-map-select' }, [
    el('option', { value: 'main', textContent: '主模型顺带输出（自动注入规则）' }),
    el('option', { value: 'aux_api', textContent: '独立副 API 后台解析（零占主模型额度）' })
  ]);
  modeSelect.value = settings.updateMode || 'main';

  // --- 主模型模式配置块 ---
  const chkAutoInject = el('input', {
    type: 'checkbox',
    checked: settings.autoInject,
    onChange: e => {
      persistSettings({ autoInject: e.target.checked });
      syncExtensionPrompt();
      notifyHost(e.target.checked ? '已开启自动注入地图提示词。' : '已暂停自动注入地图提示词。', 'info');
    }
  });

  const depthSelect = el('select', { className: 'text_pole tw-ext-map-select' }, [
    el('option', { value: '0', textContent: '深度 0（最末尾）' }),
    el('option', { value: '1', textContent: '深度 1（推荐）' }),
    el('option', { value: '2', textContent: '深度 2' }),
    el('option', { value: '4', textContent: '深度 4' })
  ]);
  depthSelect.value = String(settings.injectDepth ?? 1);
  depthSelect.addEventListener('change', () => {
    persistSettings({ injectDepth: Number(depthSelect.value) });
    syncExtensionPrompt();
  });

  const mainModeBox = el('div', { className: 'tw-ext-map-subbox', 'data-role': 'main-mode-box' }, [
    el('div', { className: 'tw-ext-map-set-row' }, [
      el('label', { className: 'tw-ext-map-check' }, [chkAutoInject, el('span', { textContent: '自动注入地图规则提示词（适配 Gemini 4）' })])
    ]),
    el('div', { className: 'tw-ext-map-set-row' }, [
      el('span', { style: 'font-size:12.5px;', textContent: '提示词注入深度：' }),
      depthSelect
    ])
  ]);

  // --- 独立副 API 配置块（支持一键拉取模型下拉选择，零手敲） ---
  const auxFormatSelect = el('select', { id: 'tw-ext-map-aux-format', className: 'text_pole tw-ext-map-select' }, [
    el('option', { value: 'openai', textContent: 'OpenAI 兼容（中转站/反代推荐）' }),
    el('option', { value: 'gemini', textContent: 'Google Gemini 原生接口' })
  ]);
  auxFormatSelect.value = settings.auxApiFormat || 'openai';

  const auxUrlInput = el('input', {
    id: 'tw-ext-map-aux-url',
    type: 'text',
    className: 'text_pole tw-ext-map-full-input',
    value: settings.auxApiUrl || '',
    placeholder: auxFormatSelect.value === 'gemini'
      ? '留空默认官方 https://generativelanguage.googleapis.com'
      : '例如 https://你的中转站域名/v1'
  });

  const auxKeyInput = el('input', {
    id: 'tw-ext-map-aux-key',
    type: 'password',
    autocomplete: 'off',
    className: 'text_pole tw-ext-map-flex-input',
    value: settings.auxApiKey || '',
    placeholder: '填写副 API Key（仅存本机酒馆设置，不会导出到地图档案）'
  });

  const btnToggleKey = el('button', {
    type: 'button',
    className: 'menu_button',
    textContent: '显示',
    onClick: () => {
      const showing = auxKeyInput.type === 'text';
      auxKeyInput.type = showing ? 'password' : 'text';
      btnToggleKey.textContent = showing ? '显示' : '隐藏';
    }
  });

  const auxFilterInput = el('input', {
    id: 'tw-ext-map-aux-filter',
    type: 'text',
    className: 'text_pole tw-ext-map-full-input',
    placeholder: '输入关键词快速筛选模型（例如 4h / 3.8f / flash）'
  });

  const auxModelSelect = el('select', {
    id: 'tw-ext-map-aux-model',
    className: 'text_pole tw-ext-map-full-input'
  });

  const auxStatusText = el('div', {
    id: 'tw-ext-map-aux-status',
    className: 'tw-ext-map-aux-status',
    textContent: Array.isArray(settings.auxCachedModels) && settings.auxCachedModels.length
      ? `已缓存 ${settings.auxCachedModels.length} 个模型，可直接下拉选择（当前：${settings.auxModel || '未选择'}）`
      : '请填写 API 地址与 Key，点击「拉取模型」自动加载模型列表。'
  });

  function renderModelSelectOptions(filterKeyword = '') {
    const curSettings = getSettings();
    const cached = Array.isArray(curSettings.auxCachedModels) ? curSettings.auxCachedModels : [];
    const kw = String(filterKeyword || '').trim().toLowerCase();
    const filtered = kw ? cached.filter(m => m.toLowerCase().includes(kw)) : cached;

    auxModelSelect.textContent = '';
    if (!filtered.length) {
      auxModelSelect.appendChild(el('option', {
        value: '',
        textContent: cached.length ? '未找到匹配关键词的模型' : '尚未拉取模型（请先点上方「拉取模型」）'
      }));
      return;
    }

    auxModelSelect.appendChild(el('option', { value: '', textContent: `-- 请选择副模型（共 ${filtered.length} 个）--` }));
    for (const m of filtered) {
      auxModelSelect.appendChild(el('option', { value: m, textContent: m }));
    }
    if (curSettings.auxModel && filtered.includes(curSettings.auxModel)) {
      auxModelSelect.value = curSettings.auxModel;
    }
  }
  renderModelSelectOptions();

  auxFormatSelect.addEventListener('change', () => {
    persistSettings({ auxApiFormat: auxFormatSelect.value });
    auxUrlInput.placeholder = auxFormatSelect.value === 'gemini'
      ? '留空默认官方 https://generativelanguage.googleapis.com'
      : '例如 https://你的中转站域名/v1';
  });

  auxUrlInput.addEventListener('input', () => {
    persistSettings({ auxApiUrl: auxUrlInput.value.trim() });
  });

  auxKeyInput.addEventListener('input', () => {
    persistSettings({ auxApiKey: auxKeyInput.value.trim() });
  });

  auxFilterInput.addEventListener('input', () => {
    renderModelSelectOptions(auxFilterInput.value);
  });

  auxModelSelect.addEventListener('change', () => {
    persistSettings({ auxModel: auxModelSelect.value });
    updateInjectBadge();
    if (auxModelSelect.value) {
      auxStatusText.textContent = `已选定副模型：${auxModelSelect.value}`;
      auxStatusText.className = 'tw-ext-map-aux-status is-ok';
    }
  });

  const btnFetchModels = el('button', {
    id: 'tw-ext-map-btn-fetch-models',
    type: 'button',
    className: 'menu_button',
    textContent: '拉取模型',
    onClick: async () => {
      const cur = getSettings();
      btnFetchModels.disabled = true;
      btnFetchModels.textContent = '拉取中…';
      auxStatusText.textContent = '正在向副 API 请求可用模型列表…';
      auxStatusText.className = 'tw-ext-map-aux-status';

      try {
        const { models } = await fetchAuxModels({
          apiUrl: auxUrlInput.value.trim() || cur.auxApiUrl,
          apiKey: auxKeyInput.value.trim() || cur.auxApiKey,
          format: auxFormatSelect.value
        });
        const nextSelected = models.includes(cur.auxModel) ? cur.auxModel : models[0];
        persistSettings({
          auxApiUrl: auxUrlInput.value.trim(),
          auxApiKey: auxKeyInput.value.trim(),
          auxApiFormat: auxFormatSelect.value,
          auxCachedModels: models,
          auxModel: nextSelected
        });
        auxFilterInput.value = '';
        renderModelSelectOptions('');
        auxModelSelect.value = nextSelected;
        updateInjectBadge();
        auxStatusText.textContent = `拉取成功！共获取到 ${models.length} 个模型，当前选中：${nextSelected}`;
        auxStatusText.className = 'tw-ext-map-aux-status is-ok';
        notifyHost(`成功拉取 ${models.length} 个副模型！`, 'success');
      } catch (err) {
        auxStatusText.textContent = err?.message || '拉取模型失败';
        auxStatusText.className = 'tw-ext-map-aux-status is-err';
        notifyHost(auxStatusText.textContent, 'error');
      } finally {
        btnFetchModels.disabled = false;
        btnFetchModels.textContent = '拉取模型';
      }
    }
  });

  const btnTestAux = el('button', {
    id: 'tw-ext-map-btn-test-aux',
    type: 'button',
    className: 'menu_button',
    textContent: '测试连通',
    onClick: async () => {
      const cur = getSettings();
      const chosen = auxModelSelect.value || cur.auxModel;
      btnTestAux.disabled = true;
      btnTestAux.textContent = '测试中…';
      auxStatusText.textContent = `正在测试模型「${chosen || '未选'}」连通性…`;
      auxStatusText.className = 'tw-ext-map-aux-status';
      try {
        const res = await testAuxConnection({
          apiUrl: auxUrlInput.value.trim(),
          apiKey: auxKeyInput.value.trim(),
          format: auxFormatSelect.value,
          model: chosen
        });
        auxStatusText.textContent = `连通成功（${res.elapsedMs}ms），返回：${(res.rawText || 'OK').slice(0, 30)}`;
        auxStatusText.className = 'tw-ext-map-aux-status is-ok';
        notifyHost(`副 API 连通正常（${res.elapsedMs}ms）`, 'success');
      } catch (err) {
        auxStatusText.textContent = err?.message || '连通测试失败';
        auxStatusText.className = 'tw-ext-map-aux-status is-err';
        notifyHost(auxStatusText.textContent, 'error');
      } finally {
        btnTestAux.disabled = false;
        btnTestAux.textContent = '测试连通';
      }
    }
  });

  const intervalSelect = el('select', { id: 'tw-ext-map-aux-interval', className: 'text_pole tw-ext-map-select' }, [
    el('option', { value: '1', textContent: '每 1 轮（每次 AI 回复后自动更新）' }),
    el('option', { value: '2', textContent: '每 2 轮自动更新一次（省一半次数，推荐）' }),
    el('option', { value: '3', textContent: '每 3 轮自动更新一次' }),
    el('option', { value: '4', textContent: '每 4 轮自动更新一次' }),
    el('option', { value: '5', textContent: '每 5 轮自动更新一次（最省额度）' })
  ]);
  intervalSelect.value = String(Math.max(1, Math.min(5, Number(settings.auxAutoEveryTurns) || 1)));
  intervalSelect.disabled = settings.auxAutoTrigger === false;
  intervalSelect.addEventListener('change', () => {
    persistSettings({ auxAutoEveryTurns: Number(intervalSelect.value) });
    renderAll();
    notifyHost(`已设为每 ${intervalSelect.value} 轮自动打包更新一次地图。`, 'info');
  });

  const chkAuxAuto = el('input', {
    id: 'tw-ext-map-chk-aux-auto',
    type: 'checkbox',
    checked: settings.auxAutoTrigger !== false,
    onChange: e => {
      persistSettings({ auxAutoTrigger: e.target.checked });
      intervalSelect.disabled = !e.target.checked;
      renderAll();
    }
  });

  const turnsSelect = el('select', { className: 'text_pole tw-ext-map-select' }, [
    el('option', { value: '1', textContent: '仅最新 1 条 AI 回复（最省）' }),
    el('option', { value: '2', textContent: '最近 2 条（玩家+AI，推荐）' }),
    el('option', { value: '4', textContent: '最近 4 条（上下文更全）' })
  ]);
  turnsSelect.value = String(settings.auxContextTurns ?? 2);
  turnsSelect.addEventListener('change', () => {
    persistSettings({ auxContextTurns: Number(turnsSelect.value) });
  });

  const auxModeBox = el('div', { className: 'tw-ext-map-subbox', 'data-role': 'aux-mode-box' }, [
    el('div', { className: 'tw-ext-map-set-row' }, [
      el('span', { style: 'font-size:12.5px;', textContent: '副接口协议：' }),
      auxFormatSelect
    ]),
    el('div', { className: 'tw-ext-map-set-col' }, [
      el('label', { textContent: '副 API 地址' }),
      auxUrlInput
    ]),
    el('div', { className: 'tw-ext-map-set-col' }, [
      el('label', { textContent: '副 API Key' }),
      el('div', { className: 'tw-ext-map-inline-row' }, [auxKeyInput, btnToggleKey])
    ]),
    el('div', { className: 'tw-ext-map-set-col' }, [
      el('label', { textContent: '副模型选择（无需手填）' }),
      el('div', { className: 'tw-ext-map-btn-pair' }, [btnFetchModels, btnTestAux]),
      auxFilterInput,
      auxModelSelect,
      auxStatusText
    ]),
    el('div', { className: 'tw-ext-map-set-row' }, [
      el('label', { className: 'tw-ext-map-check' }, [chkAuxAuto, el('span', { textContent: '开启自动更新（关闭则仅手动点「更新地图」时触发）' })])
    ]),
    el('div', { className: 'tw-ext-map-set-col' }, [
      el('label', { textContent: '自动更新频率（攒够轮数合并请求一次，省额度不漏剧情）' }),
      intervalSelect
    ]),
    el('div', { className: 'tw-ext-map-set-col' }, [
      el('label', { textContent: '无未读楼层时重扫范围' }),
      turnsSelect
    ])
  ]);

  function syncModePanelsVisibility() {
    const isAux = modeSelect.value === 'aux_api';
    mainModeBox.hidden = isAux;
    auxModeBox.hidden = !isAux;
  }
  syncModePanelsVisibility();

  modeSelect.addEventListener('change', () => {
    persistSettings({ updateMode: modeSelect.value });
    syncModePanelsVisibility();
    syncExtensionPrompt();
    notifyHost(
      modeSelect.value === 'aux_api'
        ? '已切到「独立副 API 模式」，已自动清空主模型注入提示词（零占主模型额度）。'
        : '已切回「主模型顺带输出模式」。',
      'info'
    );
  });

  const starterSelect = el('select', { className: 'text_pole tw-ext-map-select' }, STARTER_OPTIONS.map(opt => (
    el('option', { value: opt.value, textContent: opt.label })
  )));
  starterSelect.value = settings.defaultStarter || 'blank';
  starterSelect.addEventListener('change', () => {
    persistSettings({ defaultStarter: starterSelect.value });
  });

  const settingsUpdateBtn = el('button', {
    id: 'tw-ext-map-settings-update-btn',
    type: 'button',
    className: 'menu_button',
    textContent: '更新地图',
    onClick: () => scanLatestMessageAndSync(true, true)
  });

  const drawerContent = el('div', { className: 'inline-drawer-content tw-ext-map-set-body' }, [
    el('div', { className: 'tw-ext-map-set-row' }, [
      el('label', { className: 'tw-ext-map-check' }, [chkEnabled, el('span', { textContent: '启用「地图」扩展' })]),
      el('label', { className: 'tw-ext-map-check' }, [chkShowFab, el('span', { textContent: '显示屏幕悬浮按钮' })])
    ]),
    el('div', { className: 'tw-ext-map-set-row' }, [
      el('label', { className: 'tw-ext-map-check' }, [chkHideTags, el('span', { textContent: '自动隐藏聊天正文中的地图标签' })])
    ]),
    el('div', { className: 'tw-ext-map-set-col' }, [
      el('label', { textContent: '地图驱动方式' }),
      modeSelect
    ]),
    mainModeBox,
    auxModeBox,
    el('div', { className: 'tw-ext-map-set-col' }, [
      el('label', { textContent: '新聊天默认地图' }),
      starterSelect
    ]),
    el('div', { className: 'tw-ext-map-set-actions' }, [
      el('button', { type: 'button', className: 'menu_button', textContent: '打开 2D 地图', onClick: openDrawer }),
      settingsUpdateBtn,
      el('button', { id: 'tw-ext-map-settings-skip-old', type: 'button', className: 'menu_button', textContent: '跳过旧楼(标最新)', onClick: markLatestFloorSynced }),
      el('button', { id: 'tw-ext-map-settings-reset-cursor', type: 'button', className: 'menu_button', textContent: '重扫最近16楼', onClick: resetFloorCursorForChat })
    ]),
    el('p', {
      className: 'tw-ext-map-set-hint',
      textContent: '切到「独立副 API」并关闭每轮自动更新后，可先用主模型（如 4N）畅聊多轮，再点「更新地图（+N）」让副模型（如 4H / 3.8F）把未读楼层里的地点、物件、NPC 位置与场景变化一次性批量同步进地图！'
    })
  ]);

  const headerBtn = el('div', { className: 'inline-drawer-toggle inline-drawer-header' }, [
    el('b', { textContent: '地图（2D 交互舆图）' }),
    el('div', { className: 'inline-drawer-icon fa-solid fa-circle-chevron-down down' })
  ]);

  const wrapper = el('div', { id: 'tw-ext-map-settings', className: 'inline-drawer' }, [headerBtn, drawerContent]);
  container.appendChild(wrapper);
  refs.settingsWrapper = wrapper;
  refs.settingsUpdateBtn = settingsUpdateBtn;
  updateSyncButtonLabel();
}

function mountWandMenuEntry() {
  document.getElementById('tw-ext-map-wand-item')?.remove();
  const menu = document.getElementById('extensionsMenu');
  if (!menu) return;

  const item = el('div', {
    id: 'tw-ext-map-wand-item',
    className: 'list-group-item flex-container flexGap5 interactable',
    tabindex: '0',
    role: 'button',
    onClick: openDrawer
  }, [
    el('i', { className: 'fa-solid fa-map-location-dot' }),
    el('span', { textContent: '打开 2D 地图' })
  ]);
  menu.appendChild(item);
  refs.wandItem = item;
}

// --- 绑定酒馆宿主事件与 DOM 观察器 ---

function bindHostEvents() {
  const ctx = getContextSafe();
  const evSource = ctx?.eventSource;
  const evTypes = ctx?.eventTypes || ctx?.event_types || {};

  if (evSource && typeof evSource.on === 'function') {
    const onNewAiReply = () => scheduleScan(true);
    const onPassiveRender = () => scheduleScan(false);
    const onChatChanged = () => {
      abortActiveAuxRequest();
      lastProcessedSig = '';
      lastAuxProcessedSig = '';
      loadMapStateForChat();
      renderAll();
      setTimeout(hideTagsInChatDom, 120);
    };
    const onBeforeGen = () => syncExtensionPrompt();

    const newReplyEvents = [evTypes.MESSAGE_RECEIVED, evTypes.MESSAGE_SWIPED].filter(Boolean);
    const passiveEvents = [evTypes.MESSAGE_EDITED, evTypes.CHARACTER_MESSAGE_RENDERED].filter(Boolean);

    for (const evName of newReplyEvents) {
      evSource.on(evName, onNewAiReply);
      eventCleanups.push(() => evSource.removeListener?.(evName, onNewAiReply));
    }
    for (const evName of passiveEvents) {
      evSource.on(evName, onPassiveRender);
      eventCleanups.push(() => evSource.removeListener?.(evName, onPassiveRender));
    }
    if (evTypes.CHAT_CHANGED) {
      evSource.on(evTypes.CHAT_CHANGED, onChatChanged);
      eventCleanups.push(() => evSource.removeListener?.(evTypes.CHAT_CHANGED, onChatChanged));
    }
    if (evTypes.GENERATION_STARTED) {
      evSource.on(evTypes.GENERATION_STARTED, onBeforeGen);
      eventCleanups.push(() => evSource.removeListener?.(evTypes.GENERATION_STARTED, onBeforeGen));
    }
  }

  // 监听 #chat DOM 渲染新楼层，自动隐藏转义后的地图标记
  const chatEl = document.getElementById('chat');
  if (chatEl && typeof MutationObserver === 'function') {
    chatObserver = new MutationObserver(() => {
      const settings = getSettings();
      if (settings.enabled && settings.hideMessageTags) {
        hideTagsInChatDom();
      }
    });
    chatObserver.observe(chatEl, { childList: true, subtree: true });
  }
}

// --- 生命周期钩子（与 manifest.json 声明严格一致） ---

function bootstrapExtension() {
  if (isBootstrapped) return;
  isBootstrapped = true;

  getSettings();
  mountMainOverlay();
  mountSettingsPanel();
  mountWandMenuEntry();
  loadMapStateForChat();
  bindHostEvents();
  renderAll();
  hideTagsInChatDom();
  scheduleScan();
}

export function onActivate() {
  // activate 钩子仅执行轻量同步初始化，并安排宿主就绪后的挂载
  getSettings();
  if (typeof document !== 'undefined' && document.body) {
    bootstrapExtension();
  }
}

export function onDisable() {
  abortActiveAuxRequest();
  clearExtensionPrompt();
  if (scanTimer) {
    clearTimeout(scanTimer);
    scanTimer = null;
  }
  if (modalToastTimer) {
    clearTimeout(modalToastTimer);
    modalToastTimer = null;
  }
  if (chatObserver) {
    chatObserver.disconnect();
    chatObserver = null;
  }
  while (eventCleanups.length) {
    try { eventCleanups.pop()(); } catch {}
  }
  while (domCleanups.length) {
    try { domCleanups.pop()(); } catch {}
  }
  if (typeof document !== 'undefined') {
    document.body?.classList.remove('tw-ext-map-hide-tags');
  }
  try {
    if (refs.backdrop && typeof refs.backdrop.close === 'function' && refs.backdrop.open) {
      refs.backdrop.close();
    }
  } catch {}
  try {
    if (refs.fab && typeof refs.fab.hidePopover === 'function' && refs.fab.matches(':popover-open')) {
      refs.fab.hidePopover();
    }
  } catch {}
  refs.fab?.remove();
  refs.backdrop?.remove();
  refs.root?.remove();
  refs.settingsWrapper?.remove();
  refs.wandItem?.remove();
  isBootstrapped = false;
}

export function onClean() {
  onDisable();
}

// 兼容经典第三方扩展自动加载方式（SillyTavern 在应用启动时 import index.js）
if (typeof document !== 'undefined') {
  const startWhenReady = () => {
    const ctx = getContextSafe();
    const evSource = ctx?.eventSource;
    const appReady = ctx?.eventTypes?.APP_READY || ctx?.event_types?.APP_READY;
    if (document.getElementById('extensions_settings2') || document.getElementById('extensions_settings') || document.getElementById('chat')) {
      bootstrapExtension();
    } else if (evSource && appReady) {
      const onceReady = () => {
        evSource.removeListener?.(appReady, onceReady);
        bootstrapExtension();
      };
      evSource.on(appReady, onceReady);
    } else {
      bootstrapExtension();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startWhenReady, { once: true });
  } else {
    queueMicrotask(startWhenReady);
  }
}
