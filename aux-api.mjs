// SillyTavern 原生扩展「地图」· 独立副 API 客户端（支持 OpenAI 兼容反代与 Gemini 原生协议）
// 零外部依赖，支持一键拉取模型列表、连通测试与精简剧情地理提取，绝不在日志或报错中泄露 API Key。

function stripTrailingSlashes(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

function validateHttpUrl(rawUrl) {
  const cleaned = stripTrailingSlashes(rawUrl);
  if (!cleaned) {
    throw new Error('请先填写副 API 地址（例如 https://你的中转站/v1）');
  }
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new Error('API 地址格式不正确，请以 http:// 或 https:// 开头');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('仅支持 http:// 或 https:// 接口地址');
  }
  return cleaned;
}

export function normalizeApiEndpoints(rawUrl, format = 'openai') {
  const cleanInput = format === 'gemini' && !String(rawUrl || '').trim()
    ? 'https://generativelanguage.googleapis.com'
    : validateHttpUrl(rawUrl);

  if (format === 'gemini') {
    const base = cleanInput
      .replace(/\/v1beta\/models.*$/i, '')
      .replace(/\/v1\/models.*$/i, '')
      .replace(/\/v1beta$/i, '')
      .replace(/\/v1$/i, '')
      .replace(/\/+$/, '');
    return {
      format: 'gemini',
      base,
      modelsUrl: `${base}/v1beta/models`,
      fallbackModelsUrl: null,
      buildChatUrl: model => `${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`
    };
  }

  // OpenAI 兼容协议：智能识别用户是否已包含 /v1、/openai 或 /chat/completions
  const stripped = cleanInput
    .replace(/\/chat\/completions$/i, '')
    .replace(/\/models$/i, '')
    .replace(/\/+$/, '');

  const hasVersionSegment = /\/(?:v\d+(?:alpha|beta)?|openai)(?:\/|$)/i.test(new URL(stripped).pathname);
  const apiRoot = hasVersionSegment ? stripped : `${stripped}/v1`;

  return {
    format: 'openai',
    base: apiRoot,
    modelsUrl: `${apiRoot}/models`,
    fallbackModelsUrl: hasVersionSegment ? null : `${stripped}/models`,
    buildChatUrl: () => `${apiRoot}/chat/completions`
  };
}

function sanitizeErrorText(rawText, apiKey) {
  let msg = String(rawText || '').trim();
  if (apiKey) {
    msg = msg.split(apiKey).join('[已隐藏密钥]');
  }
  return msg.slice(0, 220);
}

function formatHttpError(status, bodyText, apiKey) {
  const safeBody = sanitizeErrorText(bodyText, apiKey);
  if (status === 401 || status === 403) {
    return `鉴权失败（HTTP ${status}）：请检查 API Key 是否有效或是否有权访问该模型。${safeBody ? ' ' + safeBody : ''}`;
  }
  if (status === 404) {
    return `接口路径不存在（HTTP 404）：请检查 API 地址是否多填或漏填了 /v1，或协议选成了错误类型。`;
  }
  if (status === 429) {
    return `请求触发限流或额度不足（HTTP 429）：请稍后再试或切换其他副模型。`;
  }
  return `请求失败（HTTP ${status}）${safeBody ? '：' + safeBody : ''}`;
}

function formatNetworkError(err, apiKey) {
  if (err && err.name === 'AbortError') {
    return '请求已取消或超时，请稍后重试。';
  }
  const msg = sanitizeErrorText(err && err.message ? err.message : String(err || ''), apiKey);
  if (/failed to fetch|networkerror|load failed|cors/i.test(msg)) {
    return '无法连接到副 API（可能是地址不可达，或该中转站未开启浏览器 CORS 跨域允许）。';
  }
  return msg || '网络请求异常';
}

function createTimedSignal(timeoutMs, externalSignal) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const onExternalAbort = () => ctrl.abort();
  if (externalSignal) {
    if (externalSignal.aborted) ctrl.abort();
    else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }
  return {
    signal: ctrl.signal,
    cleanup() {
      clearTimeout(timer);
      if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
    }
  };
}

function parseModelIdsFromPayload(payload, format) {
  const rawList = [];

  if (Array.isArray(payload)) {
    for (const item of payload) {
      if (typeof item === 'string') rawList.push(item);
      else if (item && typeof item === 'object') rawList.push(item.id || item.name || '');
    }
  } else if (payload && typeof payload === 'object') {
    if (Array.isArray(payload.data)) {
      for (const item of payload.data) {
        if (typeof item === 'string') rawList.push(item);
        else if (item && typeof item === 'object') rawList.push(item.id || item.name || '');
      }
    }
    if (Array.isArray(payload.models)) {
      for (const item of payload.models) {
        if (typeof item === 'string') {
          rawList.push(item);
        } else if (item && typeof item === 'object') {
          // Gemini 原生列表过滤掉不支持对话生成的纯向量模型
          if (format === 'gemini' && Array.isArray(item.supportedGenerationMethods) &&
              item.supportedGenerationMethods.length > 0 &&
              !item.supportedGenerationMethods.includes('generateContent')) {
            continue;
          }
          rawList.push(item.id || item.name || '');
        }
      }
    }
  }

  const seen = new Set();
  const models = [];
  for (const raw of rawList) {
    const cleaned = String(raw || '').trim().replace(/^models\//i, '');
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    models.push(cleaned);
  }
  models.sort((a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }));
  return models;
}

export async function fetchAuxModels({ apiUrl, apiKey, format = 'openai', signal = null } = {}) {
  const endpoints = normalizeApiEndpoints(apiUrl, format);
  const key = String(apiKey || '').trim();
  const { signal: timedSignal, cleanup } = createTimedSignal(20000, signal);

  async function requestModels(url) {
    const headers = { Accept: 'application/json' };
    if (endpoints.format === 'gemini') {
      if (key) headers['x-goog-api-key'] = key;
    } else if (key) {
      headers.Authorization = `Bearer ${key}`;
    }
    return fetch(url, { method: 'GET', headers, signal: timedSignal });
  }

  try {
    let resp = await requestModels(endpoints.modelsUrl);
    if (resp.status === 404 && endpoints.fallbackModelsUrl) {
      resp = await requestModels(endpoints.fallbackModelsUrl);
    }
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(formatHttpError(resp.status, errText, key));
    }
    const json = await resp.json();
    const models = parseModelIdsFromPayload(json, endpoints.format);
    if (!models.length) {
      throw new Error('接口已连通，但返回的模型列表为空（请确认该中转站支持 /models 接口）。');
    }
    return { models, endpoint: endpoints.modelsUrl };
  } catch (err) {
    if (err instanceof Error && /鉴权失败|接口路径|限流|返回|地址|协议/.test(err.message)) {
      throw err;
    }
    throw new Error(formatNetworkError(err, key));
  } finally {
    cleanup();
  }
}

export function buildAuxExtractionMessages(MapCore, mapData, recentMessages) {
  const pLoc = MapCore.findLocation(mapData, MapCore.getPlayerLocationKey(mapData));
  const pReg = pLoc ? MapCore.findLocation(mapData, pLoc.parent) : null;
  const regions = MapCore.getRegions(mapData);

  const actors = (mapData && mapData.atlas && mapData.atlas.actors) || [];
  const playerActor = actors.find(a => a && a.actorKey === 'player');
  const playerName = (playerActor && playerActor.displayName && playerActor.displayName.trim()) || '我';

  const mapLines = [];
  mapLines.push(`世界图名：${(mapData.meta && mapData.meta.title) || '当前旅程舆图'}`);
  if (pLoc) {
    mapLines.push(`${playerName}当前登记位置：${pReg ? `${pReg.name} / ` : ''}${pLoc.name}`);
    const nbs = MapCore.getConnectedNeighbors(mapData, pLoc.key);
    if (nbs.length) {
      mapLines.push('当前相邻地点：' + nbs.map(n => n.target.name).join('、'));
    }
  }

  const npcList = actors.filter(a => a && a.actorKey !== 'player');
  if (npcList.length) {
    mapLines.push('当前已登记全部群像人物位置：' + npcList.slice(0, 48).map(a => {
      const loc = MapCore.findLocation(mapData, a.locationKey);
      const tag = a.faction === 'enemy' ? '[反派]' : (a.faction === 'neutral' ? '[中立]' : '');
      return `${a.displayName}${tag}→${loc ? loc.name : '未知'}`;
    }).join('；'));
  }

  mapLines.push('现有四层地理清单（地区 → 片区 → 建筑；同名地点请严格复用原名，不要重复新建）：');
  for (const reg of regions.slice(0, 12)) {
    const subs = MapCore.getLocationsInRegion(mapData, reg.key);
    const subParts = subs.slice(0, 12).map(s => {
      const blds = typeof MapCore.getBuildingsInDistrict === 'function'
        ? MapCore.getBuildingsInDistrict(mapData, s.key)
        : [];
      if (blds.length) {
        return `${s.name}[${blds.slice(0, 6).map(b => b.name).join('、')}]`;
      }
      return s.name;
    });
    mapLines.push(`- ${reg.name}：${subParts.join('、') || '暂无细化片区'}`);
  }

  // 多楼层批量切片预算：总计约 9000 字以内，按条分配上限，保留最关键的结尾推进
  const list = Array.isArray(recentMessages) ? recentMessages : [];
  const perFloorCap = list.length <= 2 ? 2200 : Math.max(480, Math.floor(8800 / list.length));
  const storyLines = [];
  for (const item of list) {
    const speaker = item.isUser ? '玩家' : '剧情正文';
    const floorTag = Number.isInteger(item.floor) ? `第 ${item.floor + 1} 楼 · ` : '';
    const stripped = MapCore.stripThinkingBlocks(String(item.text || ''));
    const cleanText = String(stripped && typeof stripped === 'object' ? stripped.cleaned : stripped).trim();
    if (!cleanText) continue;
    const clipped = cleanText.length > perFloorCap ? ('…' + cleanText.slice(-perFloorCap)) : cleanText;
    storyLines.push(`【${floorTag}${speaker}】\n${clipped}`);
  }

  const systemPrompt = [
    '你是 2D 角色卡地图的静默后台增量状态整理员。',
    `你的唯一任务是阅读「当前地图状态」和「新增未读剧情楼层」，按时间顺序提炼出最终的地点新增、场景变化、人物位置与「${playerName}」最终落点，并只输出标准地图标签。`,
    '严格规则：',
    '0. 若你是思考模型，请把思考过程控制在两三句以内，立刻输出标准标签行，不要长篇推演。',
    '1. 绝对不要续写剧情、不要解释分析，只输出标签行。',
    '2. 只有当这段剧情里真正踏入了现有地理清单尚未收录的新片区或新建筑时，才输出新建标签（直接写自然的中文建筑/地点名与一句话简介即可，不必记素材编号，本地引擎会自动匹配 60 套场景模板与异变/夜景叠层；具体建筑请填「片区: 所属片区名」）：',
    '   <map_add>名称: 新地点或建筑名 | 所属: 地区名 | 片区: 所属片区名(具体建筑选填) | 相连: 相邻已有地点名 | 简介: 一句话环境与状态说明</map_add>',
    '3. 若某场景新出现显著异变点、机关或关键物件，按需附带（样式写自然中文物件名即可，如深渊裂隙/魔法阵/警戒线/培养舱/遮阳伞/贩卖机/沙发/手术台）：',
    '   <map_prop>名称: 物件名 | 样式: 自然中文物件类型 | 位置: 中央/左上/右上/左下/右下 | 地点: 所在地点名</map_prop>',
    `4. 【群像全人物追踪（严禁遗漏）】本故事为多视角群像流！凡是在本段剧情中出场、行动、战斗、对话或明确交代去向的「所有有名字角色」——包括全部魔法少女/友方同伴、特灾局成员、关键配角以及**所有反派/敌对人物**——无论是否与「${playerName}」同框，都必须逐一输出 <map_npc> 标签并标明阵营（友方/反派/中立），不要把「${playerName}」自己写成 map_npc；若某角色身处清单尚未收录的新地点，请先在上方补一行 <map_add> 再写 <map_npc>：`,
    '   <map_npc>角色: 角色名 | 地点: 所在具体地点名 | 阵营: 友方/反派/中立</map_npc>',
    '5. 若某处地点发生了明显环境变化（如受损、封锁、异变降临），可按需更新其状态简介：',
    '   <map_note>地点: 地点名 | 简介: 更新后的简短环境状态</map_note>',
    `6. 最后输出一行「${playerName}」在本段剧情结束时的最终所在位置（即使「${playerName}」本段戏份很少未移动，也保持输出其原登记位置，同时照常把上方所有出场角色与反派的 <map_npc> 全部输出）：`,
    '   <map_pos>地点: 最终地点名</map_pos>',
    `7. 若「${playerName}」只是回忆、口头提及某地而未实际前往，保持原当前位置即可。`
  ].join('\n');

  const userPrompt = [
    '=== 当前地图状态 ===',
    mapLines.join('\n'),
    '',
    '=== 待同步的新增剧情楼层 ===',
    storyLines.join('\n\n'),
    '',
    '请直接输出最终增量地图标签：'
  ].join('\n');

  return { systemPrompt, userPrompt };
}

function extractAssistantText(payload, format) {
  if (format === 'gemini') {
    const parts = payload?.candidates?.[0]?.content?.parts;
    if (Array.isArray(parts)) {
      const nonThought = parts
        .filter(p => p && typeof p.text === 'string' && !p.thought)
        .map(p => p.text)
        .join('\n')
        .trim();
      if (nonThought) return nonThought;
      return parts.map(p => (p && typeof p.text === 'string' ? p.text : '')).join('\n').trim();
    }
    return '';
  }

  const msg = payload?.choices?.[0]?.message;
  if (!msg) return '';
  if (typeof msg.content === 'string') return msg.content.trim();
  if (Array.isArray(msg.content)) {
    return msg.content
      .map(part => (typeof part === 'string' ? part : (part?.text || '')))
      .join('\n')
      .trim();
  }
  return '';
}

function extractFinishReason(payload, format) {
  if (format === 'gemini') {
    return String(payload?.candidates?.[0]?.finishReason || '');
  }
  return String(payload?.choices?.[0]?.finish_reason || '');
}

async function sendAuxChatRequest({ apiUrl, apiKey, format = 'openai', model, systemPrompt, userPrompt, maxTokens = 8192, signal = null }) {
  const chosenModel = String(model || '').trim();
  if (!chosenModel) {
    throw new Error('请先拉取并选择一个副模型（如 4H / 3.8F）');
  }
  const endpoints = normalizeApiEndpoints(apiUrl, format);
  const key = String(apiKey || '').trim();
  const chatUrl = endpoints.buildChatUrl(chosenModel);
  const { signal: timedSignal, cleanup } = createTimedSignal(75000, signal);
  const startedAt = Date.now();

  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  let bodyObj;

  if (endpoints.format === 'gemini') {
    if (key) headers['x-goog-api-key'] = key;
    bodyObj = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: maxTokens
      }
    };
  } else {
    if (key) headers.Authorization = `Bearer ${key}`;
    bodyObj = {
      model: chosenModel,
      temperature: 0.2,
      max_tokens: maxTokens,
      stream: false,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    };
  }

  try {
    const resp = await fetch(chatUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyObj),
      signal: timedSignal
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(formatHttpError(resp.status, errText, key));
    }
    const json = await resp.json();
    const rawText = extractAssistantText(json, endpoints.format);
    const finishReason = extractFinishReason(json, endpoints.format);
    return {
      rawText,
      finishReason,
      elapsedMs: Date.now() - startedAt
    };
  } catch (err) {
    if (err instanceof Error && /鉴权失败|接口路径|限流|选择|地址|协议/.test(err.message)) {
      throw err;
    }
    throw new Error(formatNetworkError(err, key));
  } finally {
    cleanup();
  }
}

export async function callAuxMapExtractor({ MapCore, mapData, recentMessages, apiUrl, apiKey, format = 'openai', model, signal = null }) {
  const { systemPrompt, userPrompt } = buildAuxExtractionMessages(MapCore, mapData, recentMessages);
  return sendAuxChatRequest({
    apiUrl,
    apiKey,
    format,
    model,
    systemPrompt,
    userPrompt,
    maxTokens: 8192,
    signal
  });
}

export async function testAuxConnection({ apiUrl, apiKey, format = 'openai', model, signal = null }) {
  return sendAuxChatRequest({
    apiUrl,
    apiKey,
    format,
    model,
    systemPrompt: '你是连通测试助手，只回复 OK 两个字母即可。',
    userPrompt: '请回复 OK',
    maxTokens: 256,
    signal
  });
}
