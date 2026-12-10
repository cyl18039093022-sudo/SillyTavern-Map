// 由 sync-extension.mjs 从 d:\G写卡\map-assets.js 自动同步生成，请勿手工分叉修改
const __twMapAssetsScope = {};
(function (self) {
/**
 * 舆图制图台 · 模块化 2D 矢量素材与家具组引擎 (MapAssets v1.2.0)
 * 职责：
 *  1. 提供 7 大类（校园日式日常 / 商场综合体 / 酒店住宿 / 暗街里世界 / 特灾局大型地标 / 街区地貌 / 海边海岸）
 *     高精细低饱和 2D 俯视 SVG 原子物件与模块化复用家具组（Prefabs）；
 *  2. 提供「分层权重 + 中心语优先 + 干扰短语剥离 + 状态氛围叠层」精准蓝图匹配器（4H 零增负）；
 *  3. 提供 40+ 套场景平面蓝图装配器与 16+ 套第 3 层「建筑图」街区地貌/建筑群模板。
 * 零外部依赖，兼容浏览器 <script>、ES 模块与 Node CommonJS。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MapAssets = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hashStr(str) {
    var h = 2166136261 >>> 0;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // --- 1. 扩展低饱和建筑材质纹理与氛围光晕 <defs> ---

  function getExtraDefs() {
    var d = [];
    d.push('<radialGradient id="glow-neon-pink" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#E57399" stop-opacity="0.62"/><stop offset="60%" stop-color="#E57399" stop-opacity="0.18"/><stop offset="100%" stop-color="#E57399" stop-opacity="0"/></radialGradient>');
    d.push('<radialGradient id="glow-purple" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#9B72CF" stop-opacity="0.65"/><stop offset="55%" stop-color="#6B4C9A" stop-opacity="0.22"/><stop offset="100%" stop-color="#6B4C9A" stop-opacity="0"/></radialGradient>');
    d.push('<radialGradient id="glow-ocean" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#76C4D4" stop-opacity="0.55"/><stop offset="100%" stop-color="#76C4D4" stop-opacity="0"/></radialGradient>');

    // 榻榻米席纹
    d.push('<pattern id="mat-tatami" width="36" height="18" patternUnits="userSpaceOnUse"><rect width="36" height="18" fill="#D4CFA2"/><rect x="0.5" y="0.5" width="35" height="17" fill="none" stroke="#8C936E" stroke-width="1.1"/><path d="M2 5H34M2 9H34M2 13H34" stroke="#C4BE90" stroke-width="0.65" opacity="0.7"/></pattern>');
    // 暗街湿沥青
    d.push('<pattern id="mat-dark-asphalt" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#474E59"/><circle cx="6" cy="8" r="0.9" fill="#5D6573" opacity="0.65"/><circle cx="17" cy="18" r="0.9" fill="#373D47" opacity="0.7"/></pattern>');
    // 钱汤/浴室瓷砖
    d.push('<pattern id="mat-bath-tile" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#DCE7EA"/><path d="M16 0H0V16" fill="none" stroke="#BDD0D6" stroke-width="0.7"/></pattern>');
    // 丝绒地毯（酒店/影院/套房）
    d.push('<pattern id="mat-velvet" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#8C6D73"/><path d="M0 10L10 0L20 10L10 20Z" fill="none" stroke="#A38288" stroke-width="0.6" opacity="0.45"/></pattern>');
    // 深海与浅滩海浪
    d.push('<pattern id="mat-ocean" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill="#6EA9BA"/><path d="M2 12 Q14 7 24 12 T46 12" fill="none" stroke="#8CC4D3" stroke-width="1.3" opacity="0.85"/><path d="M10 6 Q18 3 26 6" fill="none" stroke="#D7F0F5" stroke-width="0.9" opacity="0.55"/></pattern>');
    // 细沙滩
    d.push('<pattern id="mat-beach" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#E9DBB7"/><circle cx="5" cy="7" r="0.8" fill="#D2C094"/><circle cx="16" cy="14" r="0.9" fill="#D5C499"/><circle cx="20" cy="5" r="0.7" fill="#F4EAD0"/></pattern>');
    // 枯山水白砂耙纹
    d.push('<pattern id="mat-karesansui" width="32" height="12" patternUnits="userSpaceOnUse"><rect width="32" height="12" fill="#E6E1D5"/><path d="M0 4 Q8 2 16 4 T32 4 M0 9 Q8 7 16 9 T32 9" fill="none" stroke="#CCC5B6" stroke-width="0.9"/></pattern>');
    // 木栈道甲板
    d.push('<pattern id="mat-deck" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#C49F77"/><path d="M0 12H24M12 0V12" stroke="#9F7C56" stroke-width="0.9"/><path d="M3 6H21" stroke="#D8B892" stroke-width="0.55" opacity="0.5"/></pattern>');
    // 礁石悬崖岩面
    d.push('<pattern id="mat-cliff" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#9A968D"/><path d="M0 14L12 4L28 16L18 28Z" fill="#8B867C" opacity="0.55"/><path d="M4 22L16 12L26 20" fill="none" stroke="#B6B1A7" stroke-width="0.75"/></pattern>');
    // 舞池/游戏厅暗格地砖
    d.push('<pattern id="mat-club" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#2E3240"/><path d="M24 0H0V24" fill="none" stroke="#474F66" stroke-width="0.8"/><circle cx="12" cy="12" r="1.4" fill="#7C8CB8" opacity="0.35"/></pattern>');
    // 实验室洁净地砖
    d.push('<pattern id="mat-lab" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#DCE4E8"/><path d="M22 0H0V22" fill="none" stroke="#C2D0D8" stroke-width="0.8"/><circle cx="11" cy="11" r="0.8" fill="#9BB3C2" opacity="0.5"/></pattern>');
    return d.join('');
  }

  var EXTRA_MATERIALS = /^(tatami|dark-asphalt|bath-tile|velvet|ocean|beach|karesansui|deck|cliff|club|lab)$/;

  function resolveExtraMaterial(mat) {
    if (mat && EXTRA_MATERIALS.test(mat)) return 'url(#mat-' + mat + ')';
    return null;
  }

  // --- 2. 75+ 俯视 2D 原子物件与模块化家具组 SVG 渲染器 ---

  function renderExtraRectDetail(detail, rx, ry, rw, rh) {
    var out = [];

    // 一、校园与日式日常
    if (detail === 'classroom-grid') {
      // 教室黑板讲台 + 自动按尺寸排列 2~4 列课桌椅
      out.push('<rect x="' + (rx + 12) + '" y="' + (ry + 4) + '" width="' + Math.max(40, rw - 24) + '" height="7" rx="1.5" fill="#2F4A3D" stroke="#6E5840" stroke-width="1.2"/>');
      out.push('<rect x="' + (rx + rw / 2 - 22).toFixed(1) + '" y="' + (ry + 15) + '" width="44" height="14" rx="2" fill="#C9A87C" stroke="#7A6244" stroke-width="1"/>');
      var cols = Math.max(2, Math.min(4, Math.floor((rw - 24) / 56)));
      var rows = Math.max(2, Math.min(4, Math.floor((rh - 42) / 38)));
      var stepX = (rw - 28) / cols;
      var stepY = (rh - 46) / rows;
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var dx = rx + 16 + c * stepX + (stepX - 34) / 2;
          var dy = ry + 38 + r * stepY;
          out.push('<rect x="' + dx.toFixed(1) + '" y="' + dy.toFixed(1) + '" width="34" height="16" rx="2" fill="#D5BC94" stroke="#857054" stroke-width="0.95"/>');
          out.push('<rect x="' + (dx + 8).toFixed(1) + '" y="' + (dy + 18).toFixed(1) + '" width="18" height="8" rx="2" fill="#7D8790" stroke="#4D545C" stroke-width="0.8"/>');
        }
      }
      return out.join('');
    }

    if (detail === 'tatami-kotatsu') {
      // 榻榻米 + 被炉 + 四周坐垫
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="3" fill="url(#mat-tatami)" stroke="#7F8663" stroke-width="1.2"/>');
      var kw = Math.min(rw * 0.56, 76), kh = Math.min(rh * 0.54, 58);
      var kx = rx + (rw - kw) / 2, ky = ry + (rh - kh) / 2;
      // 坐垫（上下左右）
      out.push('<rect x="' + (kx + kw / 2 - 11).toFixed(1) + '" y="' + (ky - 14).toFixed(1) + '" width="22" height="11" rx="3" fill="#B56E5E" stroke="#7A4438" stroke-width="0.9"/>');
      out.push('<rect x="' + (kx + kw / 2 - 11).toFixed(1) + '" y="' + (ky + kh + 3).toFixed(1) + '" width="22" height="11" rx="3" fill="#B56E5E" stroke="#7A4438" stroke-width="0.9"/>');
      out.push('<rect x="' + (kx - 14).toFixed(1) + '" y="' + (ky + kh / 2 - 11).toFixed(1) + '" width="11" height="22" rx="3" fill="#6F8C94" stroke="#455B61" stroke-width="0.9"/>');
      out.push('<rect x="' + (kx + kw + 3).toFixed(1) + '" y="' + (ky + kh / 2 - 11).toFixed(1) + '" width="11" height="22" rx="3" fill="#6F8C94" stroke="#455B61" stroke-width="0.9"/>');
      // 棉被外缘 + 桌面
      out.push('<rect x="' + (kx - 6).toFixed(1) + '" y="' + (ky - 5).toFixed(1) + '" width="' + (kw + 12).toFixed(1) + '" height="' + (kh + 10).toFixed(1) + '" rx="8" fill="#C97D63" opacity="0.88" stroke="#8C4E3A" stroke-width="1"/>');
      out.push('<rect x="' + kx.toFixed(1) + '" y="' + ky.toFixed(1) + '" width="' + kw.toFixed(1) + '" height="' + kh.toFixed(1) + '" rx="4" fill="#C8A276" stroke="#7A5B3A" stroke-width="1.2"/>');
      // 橘子盘与茶杯
      out.push('<circle cx="' + (kx + kw * 0.5).toFixed(1) + '" cy="' + (ky + kh * 0.5).toFixed(1) + '" r="6" fill="#EFE8D8" stroke="#9B8E7A" stroke-width="0.8"/>');
      out.push('<circle cx="' + (kx + kw * 0.5 - 2).toFixed(1) + '" cy="' + (ky + kh * 0.5).toFixed(1) + '" r="2.2" fill="#E08B3C"/>');
      out.push('<circle cx="' + (kx + kw * 0.5 + 2.2).toFixed(1) + '" cy="' + (ky + kh * 0.5 - 1).toFixed(1) + '" r="2.1" fill="#E08B3C"/>');
      return out.join('');
    }

    if (detail === 'low-tea-table') {
      // 日式矮茶几 + 坐垫 + 茶具
      out.push('<rect x="' + (rx + rw * 0.22).toFixed(1) + '" y="' + (ry + rh * 0.25).toFixed(1) + '" width="' + (rw * 0.56).toFixed(1) + '" height="' + (rh * 0.5).toFixed(1) + '" rx="4" fill="#BA9368" stroke="#705334" stroke-width="1.2"/>');
      out.push('<rect x="' + (rx + rw * 0.36).toFixed(1) + '" y="' + (ry + 4) + '" width="' + (rw * 0.28).toFixed(1) + '" height="11" rx="3" fill="#7E9176" stroke="#53634D" stroke-width="0.9"/>');
      out.push('<rect x="' + (rx + rw * 0.36).toFixed(1) + '" y="' + (ry + rh - 15) + '" width="' + (rw * 0.28).toFixed(1) + '" height="11" rx="3" fill="#7E9176" stroke="#53634D" stroke-width="0.9"/>');
      out.push('<circle cx="' + (rx + rw * 0.45).toFixed(1) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" r="4" fill="#596E5D"/>');
      out.push('<circle cx="' + (rx + rw * 0.57).toFixed(1) + '" cy="' + (ry + rh * 0.46).toFixed(1) + '" r="2.5" fill="#F2ECE0"/>');
      return out.join('');
    }

    if (detail === 'kamidana-tokonoma') {
      // 神棚 + 壁龛（挂轴与插花）
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="2" fill="#BFA47E" stroke="#735D40" stroke-width="1.3"/>');
      out.push('<rect x="' + (rx + 6) + '" y="' + (ry + 4) + '" width="' + (rw * 0.44).toFixed(1) + '" height="' + Math.max(10, rh - 8) + '" rx="2" fill="#E6DFCE" stroke="#8C7B63" stroke-width="0.9"/>');
      out.push('<rect x="' + (rx + rw * 0.56).toFixed(1) + '" y="' + (ry + 4) + '" width="' + (rw * 0.38).toFixed(1) + '" height="' + Math.max(10, rh - 8) + '" rx="2" fill="#D5B98C" stroke="#7A5F3D" stroke-width="1"/>');
      out.push('<circle cx="' + (rx + rw * 0.28).toFixed(1) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" r="5" fill="#7E9C72" stroke="#4D6644" stroke-width="0.8"/>');
      return out.join('');
    }

    if (detail === 'vanity-mirror' || detail === 'open-wardrobe') {
      // 梳妆台 + 全身穿衣镜 / 开放式衣架
      out.push('<rect x="' + (rx + 3) + '" y="' + (ry + 3) + '" width="' + (rw - 6) + '" height="' + Math.max(10, rh * 0.55) + '" rx="2" fill="#D9C7B4" stroke="#87735F" stroke-width="1"/>');
      if (detail === 'vanity-mirror') {
        out.push('<line x1="' + (rx + 8) + '" y1="' + (ry + 5) + '" x2="' + (rx + rw - 8) + '" y2="' + (ry + 5) + '" stroke="#B6D3D6" stroke-width="2.5"/>');
        out.push('<circle cx="' + (rx + rw / 2).toFixed(1) + '" cy="' + (ry + rh - 10) + '" r="7" fill="#C9A8A1" stroke="#80625B" stroke-width="0.9"/>');
      } else {
        var hangers = Math.max(3, Math.floor((rw - 12) / 14));
        for (var hg = 0; hg < hangers; hg++) {
          var hx = rx + 10 + hg * ((rw - 20) / Math.max(1, hangers - 1));
          out.push('<rect x="' + (hx - 4).toFixed(1) + '" y="' + (ry + 5) + '" width="8" height="' + Math.max(8, rh - 12) + '" rx="2" fill="' + (hg % 2 === 0 ? '#8DA3B5' : '#C9968B') + '" opacity="0.85"/>');
        }
      }
      return out.join('');
    }

    if (detail === 'vending-machine' || detail === 'shoe-locker-wall' || detail === 'trash-sorting') {
      var slots = Math.max(2, Math.min(6, Math.floor(rw / 24)));
      var sw = (rw - 8) / slots;
      for (var vs = 0; vs < slots; vs++) {
        var sx = rx + 4 + vs * sw;
        var fillCol = detail === 'vending-machine'
          ? (vs % 2 === 0 ? '#D96B5C' : '#5C90B8')
          : (detail === 'trash-sorting' ? ['#5B8C68', '#5C82A6', '#C99751'][vs % 3] : '#C8B89C');
        out.push('<rect x="' + (sx + 1.5).toFixed(1) + '" y="' + (ry + 3) + '" width="' + Math.max(8, sw - 3).toFixed(1) + '" height="' + (rh - 6) + '" rx="2" fill="' + fillCol + '" stroke="#4C525C" stroke-width="0.95"/>');
        if (detail === 'vending-machine') {
          out.push('<rect x="' + (sx + 4).toFixed(1) + '" y="' + (ry + 6) + '" width="' + Math.max(4, sw - 8).toFixed(1) + '" height="4" fill="#F6F2E8" opacity="0.85"/>');
        }
      }
      return out.join('');
    }

    if (detail === 'rooftop-fence') {
      // 学校天台铁丝护栏 + 储水塔 + 天台出口楼梯间
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="4" fill="url(#mat-concrete)" stroke="#68727A" stroke-width="2" stroke-dasharray="10,4"/>');
      out.push('<circle cx="' + (rx + rw - 44) + '" cy="' + (ry + 44) + '" r="22" fill="#B9C4C9" stroke="#66737A" stroke-width="1.4"/>');
      out.push('<circle cx="' + (rx + rw - 44) + '" cy="' + (ry + 44) + '" r="13" fill="none" stroke="#85949C" stroke-width="1"/>');
      out.push('<rect x="' + (rx + 26) + '" y="' + (ry + rh - 64) + '" width="88" height="36" rx="3" fill="#B5B8B3" stroke="#6A6F6B" stroke-width="1.2"/>');
      return out.join('');
    }

    if (detail === 'kendo-floor') {
      // 剑道场木板道场 + 边界白线 + 正面神龛
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" fill="url(#mat-wood)" stroke="#6E5438" stroke-width="1.8"/>');
      out.push('<rect x="' + (rx + 28) + '" y="' + (ry + 24) + '" width="' + (rw - 56) + '" height="' + (rh - 48) + '" fill="none" stroke="#FAF5EA" stroke-width="2" opacity="0.72"/>');
      out.push('<line x1="' + (rx + rw / 2).toFixed(1) + '" y1="' + (ry + rh / 2 - 18).toFixed(1) + '" x2="' + (rx + rw / 2).toFixed(1) + '" y2="' + (ry + rh / 2 + 18).toFixed(1) + '" stroke="#FAF5EA" stroke-width="2" opacity="0.72"/>');
      return out.join('');
    }

    if (detail === 'karesansui') {
      // 枯山水白砂耙纹 + 组石苔藓
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="4" fill="url(#mat-karesansui)" stroke="#9B9282" stroke-width="1.4"/>');
      var cx1 = rx + rw * 0.34, cy1 = ry + rh * 0.48;
      var cx2 = rx + rw * 0.68, cy2 = ry + rh * 0.56;
      out.push('<ellipse cx="' + cx1.toFixed(1) + '" cy="' + cy1.toFixed(1) + '" rx="34" ry="22" fill="none" stroke="#BEB7A6" stroke-width="1"/>');
      out.push('<ellipse cx="' + cx1.toFixed(1) + '" cy="' + cy1.toFixed(1) + '" rx="22" ry="14" fill="#92A87E" opacity="0.65"/>');
      out.push('<polygon points="' + (cx1 - 12) + ',' + (cy1 + 4) + ' ' + (cx1 - 3) + ',' + (cy1 - 10) + ' ' + (cx1 + 11) + ',' + (cy1 - 3) + ' ' + (cx1 + 7) + ',' + (cy1 + 9) + '" fill="#78756E" stroke="#4D4A44" stroke-width="1"/>');
      out.push('<ellipse cx="' + cx2.toFixed(1) + '" cy="' + cy2.toFixed(1) + '" rx="26" ry="18" fill="none" stroke="#BEB7A6" stroke-width="1"/>');
      out.push('<polygon points="' + (cx2 - 9) + ',' + (cy2 + 3) + ' ' + cx2 + ',' + (cy2 - 8) + ' ' + (cx2 + 9) + ',' + (cy2 + 2) + '" fill="#827E76" stroke="#524F49" stroke-width="1"/>');
      return out.join('');
    }

    if (detail === 'sento-baths') {
      // 钱汤大浴池 + 两侧冲洗位
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="6" fill="url(#mat-bath-tile)" stroke="#88A4AD" stroke-width="1.4"/>');
      out.push('<rect x="' + (rx + 18) + '" y="' + (ry + 14) + '" width="' + (rw - 36) + '" height="' + Math.round(rh * 0.46) + '" rx="10" fill="url(#mat-water)" stroke="#6D9BA5" stroke-width="1.6"/>');
      out.push('<circle cx="' + (rx + rw * 0.35).toFixed(1) + '" cy="' + (ry + rh * 0.36).toFixed(1) + '" r="24" fill="url(#glow-steam)"/>');
      out.push('<circle cx="' + (rx + rw * 0.65).toFixed(1) + '" cy="' + (ry + rh * 0.36).toFixed(1) + '" r="22" fill="url(#glow-steam)"/>');
      for (var st = 0; st < 4; st++) {
        var stx = rx + 24 + st * ((rw - 48) / 3);
        out.push('<circle cx="' + stx.toFixed(1) + '" cy="' + (ry + rh - 20) + '" r="7" fill="#D5C8B2" stroke="#857B6C" stroke-width="0.9"/>');
      }
      return out.join('');
    }

    // 二、商场与商业综合体
    if (detail === 'escalator-pair') {
      // 双向手扶梯
      var halfH = (rh - 6) / 2;
      for (var e = 0; e < 2; e++) {
        var ey = ry + e * (halfH + 6);
        out.push('<rect x="' + rx + '" y="' + ey.toFixed(1) + '" width="' + rw + '" height="' + halfH.toFixed(1) + '" rx="3" fill="#BFC7CC" stroke="#5E6870" stroke-width="1.2"/>');
        var steps = Math.max(4, Math.floor(rw / 11));
        for (var s = 1; s < steps; s++) {
          var sx = rx + s * (rw / steps);
          out.push('<line x1="' + sx.toFixed(1) + '" y1="' + (ey + 2).toFixed(1) + '" x2="' + sx.toFixed(1) + '" y2="' + (ey + halfH - 2).toFixed(1) + '" stroke="#7B858E" stroke-width="0.85"/>');
        }
        out.push('<line x1="' + (rx + 4) + '" y1="' + (ey + 2).toFixed(1) + '" x2="' + (rx + rw - 4) + '" y2="' + (ey + 2).toFixed(1) + '" stroke="#3E464E" stroke-width="2"/>');
        out.push('<line x1="' + (rx + 4) + '" y1="' + (ey + halfH - 2).toFixed(1) + '" x2="' + (rx + rw - 4) + '" y2="' + (ey + halfH - 2).toFixed(1) + '" stroke="#3E464E" stroke-width="2"/>');
      }
      return out.join('');
    }

    if (detail === 'clothing-racks' || detail === 'shop-shelves') {
      // 服装展示架 + 假人模特 / 便利店货架排
      var racks = Math.max(2, Math.min(4, Math.floor((rh - 6) / 22)));
      var rStep = (rh - 10) / racks;
      for (var k = 0; k < racks; k++) {
        var ky = ry + 6 + k * rStep;
        out.push('<rect x="' + (rx + 8) + '" y="' + ky.toFixed(1) + '" width="' + (rw - 16) + '" height="11" rx="2" fill="' + (detail === 'clothing-racks' ? '#C5B5A6' : '#B7C6CC') + '" stroke="#6E6B68" stroke-width="0.95"/>');
        out.push('<line x1="' + (rx + 12) + '" y1="' + (ky + 5.5).toFixed(1) + '" x2="' + (rx + rw - 12) + '" y2="' + (ky + 5.5).toFixed(1) + '" stroke="#5D5954" stroke-width="1" stroke-dasharray="5,4"/>');
      }
      if (detail === 'clothing-racks') {
        out.push('<circle cx="' + (rx + rw - 14) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="6" fill="#EFEAE0" stroke="#786F66" stroke-width="1"/>');
      }
      return out.join('');
    }

    if (detail === 'fitting-rooms' || detail === 'beach-showers') {
      // 试衣间 / 海滩更衣淋浴间格子排
      var stalls = Math.max(2, Math.min(5, Math.floor(rw / 28)));
      var stW = rw / stalls;
      for (var f = 0; f < stalls; f++) {
        var fx = rx + f * stW;
        out.push('<rect x="' + fx.toFixed(1) + '" y="' + ry + '" width="' + stW.toFixed(1) + '" height="' + rh + '" fill="' + (detail === 'beach-showers' ? '#D6E4E8' : '#E5DCD0') + '" stroke="#736B61" stroke-width="1.1"/>');
        out.push('<path d="M ' + (fx + 4).toFixed(1) + ' ' + (ry + rh) + ' Q ' + (fx + stW / 2).toFixed(1) + ' ' + (ry + rh - 6) + ' ' + (fx + stW - 4).toFixed(1) + ' ' + (ry + rh) + '" fill="none" stroke="#8C5F52" stroke-width="1.3"/>');
      }
      return out.join('');
    }

    if (detail === 'service-counter' || detail === 'hotel-reception' || detail === 'crepe-counter') {
      // L型收银服务台 / 酒店前台+行李推车 / 甜品可丽饼吧台
      out.push('<path d="M ' + rx + ' ' + ry + ' H ' + (rx + rw) + ' V ' + (ry + 22) + ' H ' + (rx + 26) + ' V ' + (ry + rh) + ' H ' + rx + ' Z" fill="' + (detail === 'crepe-counter' ? '#E3B4A4' : '#CBB69A') + '" stroke="#6E5B45" stroke-width="1.3"/>');
      out.push('<rect x="' + (rx + rw * 0.45).toFixed(1) + '" y="' + (ry + 5) + '" width="20" height="10" rx="1.5" fill="#46505A"/>');
      if (detail === 'hotel-reception') {
        out.push('<circle cx="' + (rx + rw - 16) + '" cy="' + (ry + rh - 14) + '" r="9" fill="#D5B26E" stroke="#806530" stroke-width="1.1"/>');
      }
      return out.join('');
    }

    if (detail === 'food-court-tables' || detail === 'cafe-booths' || detail === 'banquet-tables') {
      // 美食广场 / 咖啡馆 / 宴会圆桌组
      var tCols = Math.max(2, Math.min(3, Math.floor(rw / 64)));
      var tRows = Math.max(1, Math.min(2, Math.floor(rh / 56)));
      var twStep = rw / tCols, thStep = rh / tRows;
      for (var tr = 0; tr < tRows; tr++) {
        for (var tc = 0; tc < tCols; tc++) {
          var tcx = rx + (tc + 0.5) * twStep;
          var tcy = ry + (tr + 0.5) * thStep;
          var rad = detail === 'banquet-tables' ? 20 : 14;
          out.push('<circle cx="' + tcx.toFixed(1) + '" cy="' + tcy.toFixed(1) + '" r="' + rad + '" fill="' + (detail === 'banquet-tables' ? '#F5F0E6' : '#D4B996') + '" stroke="#7E6B56" stroke-width="1.1"/>');
          for (var ang = 0; ang < 4; ang++) {
            var aRad = (ang * Math.PI) / 2;
            out.push('<circle cx="' + (tcx + Math.cos(aRad) * (rad + 7)).toFixed(1) + '" cy="' + (tcy + Math.sin(aRad) * (rad + 7)).toFixed(1) + '" r="4.5" fill="#7D8690" stroke="#4D545C" stroke-width="0.8"/>');
          }
        }
      }
      return out.join('');
    }

    if (detail === 'cinema-seats') {
      // 电影院大荧幕 + 阶梯座椅排
      out.push('<path d="M ' + (rx + 18) + ' ' + (ry + 12) + ' Q ' + (rx + rw / 2).toFixed(1) + ' ' + (ry + 2) + ' ' + (rx + rw - 18) + ' ' + (ry + 12) + '" fill="none" stroke="#E4EEF5" stroke-width="4.5" stroke-linecap="round"/>');
      var seatRows = Math.max(3, Math.min(5, Math.floor((rh - 36) / 24)));
      for (var sr = 0; sr < seatRows; sr++) {
        var sy = ry + 34 + sr * ((rh - 42) / seatRows);
        out.push('<rect x="' + (rx + 16) + '" y="' + sy.toFixed(1) + '" width="' + (rw - 32) + '" height="13" rx="3" fill="#8C3E4A" stroke="#54232B" stroke-width="1"/>');
        out.push('<line x1="' + (rx + rw / 2).toFixed(1) + '" y1="' + (sy - 1).toFixed(1) + '" x2="' + (rx + rw / 2).toFixed(1) + '" y2="' + (sy + 14).toFixed(1) + '" stroke="#2E3240" stroke-width="6"/>');
      }
      return out.join('');
    }

    if (detail === 'claw-machines' || detail === 'arcade-cabinets') {
      // 抓娃娃机 / 街机框体排
      var cnt = Math.max(3, Math.min(6, Math.floor(rw / 28)));
      var aw = (rw - 8) / cnt;
      var colors = detail === 'claw-machines' ? ['#E89BB0', '#8ECAE6', '#F4D35E', '#A8DADC'] : ['#5C6BC0', '#AB47BC', '#26A69A', '#EF5350'];
      for (var a = 0; a < cnt; a++) {
        var ax = rx + 4 + a * aw;
        out.push('<rect x="' + (ax + 1.5).toFixed(1) + '" y="' + (ry + 4) + '" width="' + Math.max(12, aw - 3).toFixed(1) + '" height="' + Math.max(14, rh - 14) + '" rx="3" fill="' + colors[a % colors.length] + '" opacity="0.88" stroke="#363B47" stroke-width="1.1"/>');
        out.push('<rect x="' + (ax + 4).toFixed(1) + '" y="' + (ry + 7) + '" width="' + Math.max(6, aw - 8).toFixed(1) + '" height="6" rx="1" fill="#F0F7FA" opacity="0.75"/>');
      }
      return out.join('');
    }

    // 三、酒店与住宿场所
    if (detail === 'king-bed' || detail === 'apartment-kit') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="5" fill="#F3EFE6" stroke="#857B6E" stroke-width="1.3"/>');
      out.push('<rect x="' + (rx + 6) + '" y="' + (ry + 6) + '" width="' + (rw * 0.42).toFixed(1) + '" height="16" rx="3" fill="#E3DACB" stroke="#A69C8C" stroke-width="0.9"/>');
      out.push('<rect x="' + (rx + rw * 0.52).toFixed(1) + '" y="' + (ry + 6) + '" width="' + (rw * 0.42).toFixed(1) + '" height="16" rx="3" fill="#E3DACB" stroke="#A69C8C" stroke-width="0.9"/>');
      out.push('<rect x="' + (rx + 3) + '" y="' + (ry + Math.round(rh * 0.36)) + '" width="' + (rw - 6) + '" height="' + Math.round(rh * 0.6) + '" rx="4" fill="' + (detail === 'king-bed' ? '#B89B8F' : '#8BA6B5') + '" opacity="0.85"/>');
      return out.join('');
    }

    if (detail === 'jacuzzi-tub') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="14" fill="#EFECE6" stroke="#8E969A" stroke-width="1.4"/>');
      out.push('<rect x="' + (rx + 7) + '" y="' + (ry + 7) + '" width="' + (rw - 14) + '" height="' + (rh - 14) + '" rx="10" fill="url(#mat-water)" stroke="#6D9BA5" stroke-width="1.1"/>');
      out.push('<circle cx="' + (rx + rw * 0.35).toFixed(1) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" r="8" fill="url(#glow-steam)"/>');
      out.push('<circle cx="' + (rx + rw * 0.65).toFixed(1) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" r="9" fill="url(#glow-steam)"/>');
      return out.join('');
    }

    if (detail === 'sky-bar-counter' || detail === 'dj-booth') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + Math.round(rh * 0.55) + '" rx="4" fill="' + (detail === 'dj-booth' ? '#363C4E' : '#5E4B3E') + '" stroke="#9E8B78" stroke-width="1.3"/>');
      if (detail === 'dj-booth') {
        out.push('<circle cx="' + (rx + rw * 0.35).toFixed(1) + '" cy="' + (ry + rh * 0.27).toFixed(1) + '" r="9" fill="#232733" stroke="#7CD3E6" stroke-width="1.3"/>');
        out.push('<circle cx="' + (rx + rw * 0.65).toFixed(1) + '" cy="' + (ry + rh * 0.27).toFixed(1) + '" r="9" fill="#232733" stroke="#E57399" stroke-width="1.3"/>');
      } else {
        var stools = Math.max(3, Math.floor(rw / 24));
        for (var sl = 0; sl < stools; sl++) {
          var sx = rx + 14 + sl * ((rw - 28) / Math.max(1, stools - 1));
          out.push('<circle cx="' + sx.toFixed(1) + '" cy="' + (ry + rh - 9) + '" r="6" fill="#C49A6C" stroke="#5E462C" stroke-width="1"/>');
        }
      }
      return out.join('');
    }

    // 四、暗街与里世界街区
    if (detail === 'neon-signs') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="3" fill="#292D3B" stroke="#E57399" stroke-width="1.5"/>');
      out.push('<line x1="' + (rx + 6) + '" y1="' + (ry + rh / 2).toFixed(1) + '" x2="' + (rx + rw - 6) + '" y2="' + (ry + rh / 2).toFixed(1) + '" stroke="#7CD3E6" stroke-width="2.5" stroke-dasharray="10,6"/>');
      return out.join('');
    }

    if (detail === 'ac-unit-row' || detail === 'alley-trash' || detail === 'shutter-door' || detail === 'wire-fence') {
      if (detail === 'shutter-door') {
        out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" fill="#8C939A" stroke="#4D545C" stroke-width="1.3"/>');
        for (var sy = ry + 3; sy < ry + rh - 2; sy += 4) {
          out.push('<line x1="' + rx + '" y1="' + sy + '" x2="' + (rx + rw) + '" y2="' + sy + '" stroke="#666E76" stroke-width="0.9"/>');
        }
      } else if (detail === 'wire-fence') {
        out.push('<line x1="' + rx + '" y1="' + (ry + rh / 2).toFixed(1) + '" x2="' + (rx + rw) + '" y2="' + (ry + rh / 2).toFixed(1) + '" stroke="#6D7680" stroke-width="2" stroke-dasharray="5,3"/>');
        for (var wx = rx + 6; wx < rx + rw; wx += 18) {
          out.push('<circle cx="' + wx + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="2.5" fill="#474E56"/>');
        }
      } else {
        var acs = Math.max(2, Math.floor(rw / 26));
        for (var ai = 0; ai < acs; ai++) {
          var acx = rx + 3 + ai * ((rw - 6) / acs);
          out.push('<rect x="' + acx.toFixed(1) + '" y="' + (ry + 2) + '" width="18" height="' + Math.max(10, rh - 4) + '" rx="2" fill="#A9B0B5" stroke="#5A6168" stroke-width="1"/>');
          out.push('<circle cx="' + (acx + 9).toFixed(1) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="4.5" fill="none" stroke="#5A6168" stroke-width="0.9"/>');
        }
      }
      return out.join('');
    }

    if (detail === 'club-booths' || detail === 'casino-tables') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="8" fill="' + (detail === 'casino-tables' ? '#2E6B4F' : '#4E3A54') + '" stroke="' + (detail === 'casino-tables' ? '#B89352' : '#D47AA6') + '" stroke-width="1.6"/>');
      if (detail === 'casino-tables') {
        out.push('<circle cx="' + (rx + rw * 0.72).toFixed(1) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="' + Math.min(18, rh * 0.34).toFixed(1) + '" fill="#8C3830" stroke="#D9B86C" stroke-width="1.4"/>');
        out.push('<rect x="' + (rx + 12) + '" y="' + (ry + 12) + '" width="' + Math.max(24, rw * 0.36).toFixed(1) + '" height="' + Math.max(16, rh - 24) + '" rx="2" fill="none" stroke="#E5D5A8" stroke-width="1" stroke-dasharray="4,3"/>');
      } else {
        out.push('<rect x="' + (rx + 14) + '" y="' + (ry + 14) + '" width="' + (rw - 28) + '" height="' + (rh - 28) + '" rx="4" fill="#2A2E3B" stroke="#7CD3E6" stroke-width="1"/>');
      }
      return out.join('');
    }

    if (detail === 'heavy-safe' || detail === 'contraband-crates') {
      if (detail === 'heavy-safe') {
        out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="4" fill="#5E6670" stroke="#2F353D" stroke-width="2"/>');
        out.push('<circle cx="' + (rx + rw / 2).toFixed(1) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="' + Math.min(12, rh * 0.3).toFixed(1) + '" fill="#8C96A3" stroke="#2F353D" stroke-width="1.2"/>');
      } else {
        out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="2" fill="#B58E63" stroke="#6E5132" stroke-width="1.3"/>');
        out.push('<path d="M ' + rx + ' ' + ry + ' L ' + (rx + rw) + ' ' + (ry + rh) + ' M ' + (rx + rw) + ' ' + ry + ' L ' + rx + ' ' + (ry + rh) + '" stroke="#7A5B3A" stroke-width="1" opacity="0.65"/>');
      }
      return out.join('');
    }

    if (detail === 'clinic-op-table' || detail === 'medical-bay') {
      // 手术台 / 医院病床+监护仪
      out.push('<rect x="' + (rx + rw * 0.24).toFixed(1) + '" y="' + (ry + 6) + '" width="' + (rw * 0.52).toFixed(1) + '" height="' + (rh - 12) + '" rx="4" fill="#EFF4F6" stroke="#6E8791" stroke-width="1.3"/>');
      out.push('<rect x="' + (rx + rw * 0.28).toFixed(1) + '" y="' + (ry + 10) + '" width="' + (rw * 0.44).toFixed(1) + '" height="12" rx="2" fill="#C9DDE3"/>');
      out.push('<rect x="' + (rx + rw - 20) + '" y="' + (ry + 10) + '" width="14" height="16" rx="2" fill="#3D4C57" stroke="#7CD3E6" stroke-width="0.9"/>');
      if (detail === 'clinic-op-table') {
        out.push('<circle cx="' + (rx + rw / 2).toFixed(1) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="15" fill="url(#glow-cyan)" opacity="0.7"/>');
      }
      return out.join('');
    }

    // 五、特灾局与都市大型地标
    if (detail === 'mana-pods' || detail === 'mana-lab-bench') {
      if (detail === 'mana-pods') {
        var pods = Math.max(2, Math.min(4, Math.floor(rw / 36)));
        for (var pi = 0; pi < pods; pi++) {
          var pcx = rx + (pi + 0.5) * (rw / pods);
          var pcy = ry + rh / 2;
          out.push('<circle cx="' + pcx.toFixed(1) + '" cy="' + pcy.toFixed(1) + '" r="18" fill="url(#glow-cyan)"/>');
          out.push('<circle cx="' + pcx.toFixed(1) + '" cy="' + pcy.toFixed(1) + '" r="12" fill="#9BDCE8" stroke="#3D6B78" stroke-width="1.4"/>');
          out.push('<circle cx="' + pcx.toFixed(1) + '" cy="' + pcy.toFixed(1) + '" r="5" fill="#E3FAFF"/>');
        }
      } else {
        out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="3" fill="#CED9DF" stroke="#5F727D" stroke-width="1.2"/>');
        out.push('<rect x="' + (rx + 10) + '" y="' + (ry + 6) + '" width="22" height="12" rx="2" fill="#3C4A54"/>');
        out.push('<circle cx="' + (rx + rw - 24) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="7" fill="#7CD3E6" stroke="#3D6B78" stroke-width="1"/>');
      }
      return out.join('');
    }

    if (detail === 'holo-sandtable' || detail === 'command-wall') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="5" fill="#34424F" stroke="#7CD3E6" stroke-width="1.5"/>');
      out.push('<path d="M ' + (rx + 10) + ' ' + (ry + rh / 2).toFixed(1) + ' H ' + (rx + rw - 10) + ' M ' + (rx + rw / 2).toFixed(1) + ' ' + (ry + 6) + ' V ' + (ry + rh - 6) + '" stroke="#7CD3E6" stroke-width="0.9" opacity="0.65"/>');
      out.push('<circle cx="' + (rx + rw / 2).toFixed(1) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="' + Math.min(22, rh * 0.36).toFixed(1) + '" fill="url(#glow-cyan)" stroke="#7CD3E6" stroke-width="1"/>');
      return out.join('');
    }

    if (detail === 'gear-racks' || detail === 'ticket-gates' || detail === 'bookshelf-aisle') {
      var rowsG = Math.max(2, Math.min(4, Math.floor(rh / 18)));
      for (var gr = 0; gr < rowsG; gr++) {
        var gy = ry + 4 + gr * ((rh - 8) / rowsG);
        var bg = detail === 'bookshelf-aisle' ? '#9C7A54' : (detail === 'ticket-gates' ? '#6D7F8E' : '#5C6773');
        out.push('<rect x="' + (rx + 4) + '" y="' + gy.toFixed(1) + '" width="' + (rw - 8) + '" height="10" rx="2" fill="' + bg + '" stroke="#3E444D" stroke-width="0.9"/>');
      }
      return out.join('');
    }

    if (detail === 'park-playground') {
      out.push('<rect x="' + (rx + 10) + '" y="' + (ry + 12) + '" width="44" height="20" rx="4" fill="#D9835C" stroke="#8C4E32" stroke-width="1.1"/>');
      out.push('<path d="M ' + (rx + 54) + ' ' + (ry + 22) + ' L ' + (rx + 84) + ' ' + (ry + 36) + '" stroke="#E5B95C" stroke-width="6" stroke-linecap="round"/>');
      out.push('<rect x="' + (rx + rw - 54) + '" y="' + (ry + 14) + '" width="40" height="24" rx="2" fill="none" stroke="#5C7D99" stroke-width="1.6"/>');
      out.push('<rect x="' + (rx + rw - 46) + '" y="' + (ry + 22) + '" width="10" height="7" fill="#C97D5C"/>');
      out.push('<rect x="' + (rx + rw - 28) + '" y="' + (ry + 22) + '" width="10" height="7" fill="#C97D5C"/>');
      return out.join('');
    }

    if (detail === 'crisis-cordon') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="2" fill="#E6C24C" stroke="#2B2E33" stroke-width="1.1"/>');
      out.push('<line x1="' + rx + '" y1="' + (ry + rh / 2).toFixed(1) + '" x2="' + (rx + rw) + '" y2="' + (ry + rh / 2).toFixed(1) + '" stroke="#2B2E33" stroke-width="' + Math.max(4, rh - 2) + '" stroke-dasharray="9,9"/>');
      return out.join('');
    }

    if (detail === 'torii-shrine') {
      out.push('<rect x="' + rx + '" y="' + (ry + rh * 0.25).toFixed(1) + '" width="' + rw + '" height="10" rx="2" fill="#B83B2A" stroke="#702016" stroke-width="1.2"/>');
      out.push('<circle cx="' + (rx + 14) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" r="6" fill="#9E3122"/>');
      out.push('<circle cx="' + (rx + rw - 14) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" r="6" fill="#9E3122"/>');
      return out.join('');
    }

    // 六、海边与海岸设施
    if (detail === 'beach-umbrella-set') {
      var uCount = Math.max(2, Math.min(3, Math.floor(rw / 68)));
      var uColors = ['#E07A5F', '#4D90B5', '#E9C46A'];
      for (var u = 0; u < uCount; u++) {
        var ux = rx + (u + 0.5) * (rw / uCount);
        var uy = ry + rh * 0.45;
        // 躺椅与沙滩垫
        out.push('<rect x="' + (ux - 22).toFixed(1) + '" y="' + (uy + 8).toFixed(1) + '" width="18" height="32" rx="3" fill="#FAF5EA" stroke="#9C8E7A" stroke-width="0.9"/>');
        out.push('<rect x="' + (ux + 4).toFixed(1) + '" y="' + (uy + 8).toFixed(1) + '" width="18" height="32" rx="3" fill="#A8DADC" stroke="#6D9BA5" stroke-width="0.9"/>');
        // 遮阳伞顶
        out.push('<circle cx="' + ux.toFixed(1) + '" cy="' + uy.toFixed(1) + '" r="18" fill="' + uColors[u % uColors.length] + '" stroke="#5C4E42" stroke-width="1"/>');
        out.push('<path d="M ' + (ux - 18).toFixed(1) + ' ' + uy.toFixed(1) + ' H ' + (ux + 18).toFixed(1) + ' M ' + ux.toFixed(1) + ' ' + (uy - 18).toFixed(1) + ' V ' + (uy + 18).toFixed(1) + '" stroke="#FAF5EA" stroke-width="1.1" opacity="0.7"/>');
      }
      return out.join('');
    }

    if (detail === 'surfboard-gear' || detail === 'beach-bbq') {
      if (detail === 'beach-bbq') {
        out.push('<rect x="' + (rx + 8) + '" y="' + (ry + 6) + '" width="' + (rw - 16) + '" height="' + (rh - 12) + '" rx="4" fill="#4B5057" stroke="#2B2F36" stroke-width="1.2"/>');
        out.push('<circle cx="' + (rx + rw / 2).toFixed(1) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="10" fill="url(#glow-warm)"/>');
      } else {
        out.push('<ellipse cx="' + (rx + rw * 0.35).toFixed(1) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" rx="' + Math.min(26, rw * 0.3).toFixed(1) + '" ry="8" fill="#5CB8C9" stroke="#2D6A78" stroke-width="1.1"/>');
        out.push('<circle cx="' + (rx + rw * 0.74).toFixed(1) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" r="9" fill="none" stroke="#E07A5F" stroke-width="4.5"/>');
      }
      return out.join('');
    }

    if (detail === 'tetrapods') {
      // 混凝土消波块列
      var podsT = Math.max(3, Math.floor(rw / 28));
      for (var tp = 0; tp < podsT; tp++) {
        var tx = rx + 14 + tp * ((rw - 28) / Math.max(1, podsT - 1));
        var ty = ry + rh / 2;
        out.push('<polygon points="' + tx.toFixed(1) + ',' + (ty - 11).toFixed(1) + ' ' + (tx + 10).toFixed(1) + ',' + (ty + 8).toFixed(1) + ' ' + (tx - 10).toFixed(1) + ',' + (ty + 8).toFixed(1) + '" fill="#B5B9B8" stroke="#6E7473" stroke-width="1.1"/>');
      }
      return out.join('');
    }

    if (detail === 'yacht-berth' || detail === 'fishing-crates') {
      if (detail === 'yacht-berth') {
        out.push('<path d="M ' + (rx + 6) + ' ' + (ry + rh / 2).toFixed(1) + ' Q ' + (rx + rw * 0.25).toFixed(1) + ' ' + (ry + 2) + ' ' + (rx + rw - 8) + ' ' + (ry + 6) + ' V ' + (ry + rh - 6) + ' Q ' + (rx + rw * 0.25).toFixed(1) + ' ' + (ry + rh - 2) + ' ' + (rx + 6) + ' ' + (ry + rh / 2).toFixed(1) + ' Z" fill="#F6F5F0" stroke="#5A7282" stroke-width="1.4"/>');
        out.push('<rect x="' + (rx + rw * 0.4).toFixed(1) + '" y="' + (ry + rh * 0.25).toFixed(1) + '" width="' + (rw * 0.34).toFixed(1) + '" height="' + (rh * 0.5).toFixed(1) + '" rx="3" fill="#B6D3D6" stroke="#4F6B75" stroke-width="1"/>');
      } else {
        var fCols = Math.max(2, Math.floor(rw / 26));
        for (var fc = 0; fc < fCols; fc++) {
          out.push('<rect x="' + (rx + 3 + fc * ((rw - 6) / fCols)).toFixed(1) + '" y="' + (ry + 4) + '" width="18" height="' + Math.max(12, rh - 8) + '" rx="2" fill="' + (fc % 2 === 0 ? '#5D98BA' : '#D98E5C') + '" stroke="#3C5463" stroke-width="0.95"/>');
        }
      }
      return out.join('');
    }

    if (detail === 'giant-aquarium') {
      // 大型展示水族箱 / 海底隧道
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="8" fill="url(#mat-ocean)" stroke="#3D6B7A" stroke-width="2"/>');
      out.push('<ellipse cx="' + (rx + rw * 0.36).toFixed(1) + '" cy="' + (ry + rh * 0.45).toFixed(1) + '" rx="16" ry="7" fill="#D5F1F7" opacity="0.55"/>');
      out.push('<ellipse cx="' + (rx + rw * 0.68).toFixed(1) + '" cy="' + (ry + rh * 0.58).toFixed(1) + '" rx="11" ry="4.5" fill="#E6F8FC" opacity="0.62"/>');
      out.push('<path d="M ' + (rx + 12) + ' ' + (ry + rh - 10) + ' Q ' + (rx + rw / 2).toFixed(1) + ' ' + (ry + rh - 22) + ' ' + (rx + rw - 12) + ' ' + (ry + rh - 10) + '" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.45"/>');
      return out.join('');
    }

    // 新增建筑图专用屋顶样式
    if (detail === 'glass-dome') {
      out.push('<rect x="' + (rx + 4) + '" y="' + (ry + 4) + '" width="' + (rw - 8) + '" height="' + (rh - 8) + '" rx="18" fill="url(#mat-glass)" stroke="#5E7B82" stroke-width="1.3"/>');
      out.push('<ellipse cx="' + (rx + rw / 2).toFixed(1) + '" cy="' + (ry + rh / 2).toFixed(1) + '" rx="' + (rw * 0.34).toFixed(1) + '" ry="' + (rh * 0.34).toFixed(1) + '" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="0.65"/>');
      return out.join('');
    }

    if (detail === 'neon-roof') {
      out.push('<rect x="' + (rx + 5) + '" y="' + (ry + 5) + '" width="' + (rw - 10) + '" height="' + (rh - 10) + '" rx="3" fill="#3D4354" stroke="#E57399" stroke-width="1.4"/>');
      out.push('<line x1="' + (rx + 12) + '" y1="' + (ry + 12) + '" x2="' + (rx + rw - 12) + '" y2="' + (ry + 12) + '" stroke="#7CD3E6" stroke-width="2.2"/>');
      return out.join('');
    }

    if (detail === 'beach-hut') {
      out.push('<rect x="' + (rx + 3) + '" y="' + (ry + 3) + '" width="' + (rw - 6) + '" height="' + (rh - 6) + '" rx="4" fill="#E3C796" stroke="#8C6E42" stroke-width="1.2"/>');
      for (var bx = rx + 10; bx < rx + rw - 6; bx += 14) {
        out.push('<line x1="' + bx + '" y1="' + (ry + 4) + '" x2="' + bx + '" y2="' + (ry + rh - 4) + '" stroke="#B5935B" stroke-width="1.1" opacity="0.65"/>');
      }
      return out.join('');
    }

    if (detail === 'mall-directory') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="5" fill="#2F3B47" stroke="#8EA4B5" stroke-width="1.4"/>');
      out.push('<rect x="' + (rx + 6) + '" y="' + (ry + 6) + '" width="' + (rw - 12) + '" height="' + (rh - 12) + '" rx="2" fill="#8CC4D3" opacity="0.78"/>');
      out.push('<path d="M ' + (rx + 12) + ' ' + (ry + rh * 0.5).toFixed(1) + ' H ' + (rx + rw - 12) + ' M ' + (rx + rw * 0.5).toFixed(1) + ' ' + (ry + 10) + ' V ' + (ry + rh - 10) + '" stroke="#FAF8F3" stroke-width="1.2" opacity="0.85"/>');
      out.push('<circle cx="' + (rx + rw * 0.5).toFixed(1) + '" cy="' + (ry + rh * 0.5).toFixed(1) + '" r="3.2" fill="#C84B31"/>');
      return out.join('');
    }

    if (detail === 'power-pole') {
      var pcx2 = rx + rw / 2, pcy2 = ry + rh / 2;
      out.push('<line x1="' + rx + '" y1="' + pcy2.toFixed(1) + '" x2="' + (rx + rw) + '" y2="' + pcy2.toFixed(1) + '" stroke="#4C525A" stroke-width="2.2"/>');
      out.push('<circle cx="' + pcx2.toFixed(1) + '" cy="' + pcy2.toFixed(1) + '" r="6" fill="#6F7780" stroke="#363B42" stroke-width="1.3"/>');
      out.push('<rect x="' + (pcx2 + 6).toFixed(1) + '" y="' + (pcy2 - 7).toFixed(1) + '" width="12" height="14" rx="2" fill="#8C959E" stroke="#454B52" stroke-width="1"/>');
      return out.join('');
    }

    if (detail === 'glass-wall') {
      out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="2" fill="#9BD1DC" opacity="0.85" stroke="#4D7E8F" stroke-width="1.1"/>');
      out.push('<line x1="' + (rx + rw / 2).toFixed(1) + '" y1="' + (ry + 4) + '" x2="' + (rx + rw / 2).toFixed(1) + '" y2="' + (ry + rh - 4) + '" stroke="#EAF8FB" stroke-width="1.4" stroke-dasharray="10,6"/>');
      return out.join('');
    }

    return null;
  }

  function renderExtraCircleDetail(detail, cx, cy, r) {
    var out = [];
    if (detail === 'round-bed') {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 12) + '" fill="url(#glow-neon-pink)" opacity="0.55"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#F5EDF0" stroke="#9C6B7C" stroke-width="1.6"/>');
      out.push('<path d="M ' + (cx - r + 4) + ' ' + (cy + 2) + ' A ' + (r - 4) + ' ' + (r - 4) + ' 0 0 0 ' + (cx + r - 4) + ' ' + (cy + 2) + ' Z" fill="#C4859A" opacity="0.8"/>');
      out.push('<rect x="' + (cx - 14) + '" y="' + (cy - r + 8) + '" width="12" height="9" rx="3" fill="#FFFDF9"/>');
      out.push('<rect x="' + (cx + 2) + '" y="' + (cy - r + 8) + '" width="12" height="9" rx="3" fill="#FFFDF9"/>');
      return out.join('');
    }
    if (detail === 'magic-circle' || detail === 'abyss-rift') {
      var glow = detail === 'abyss-rift' ? 'url(#glow-purple)' : 'url(#glow-cyan)';
      var stroke = detail === 'abyss-rift' ? '#9B72CF' : '#4FAEC4';
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 16) + '" fill="' + glow + '"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + stroke + '" stroke-width="1.8" stroke-dasharray="6,4"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.65).toFixed(1) + '" fill="none" stroke="' + stroke + '" stroke-width="1.2"/>');
      if (detail === 'abyss-rift') {
        out.push('<path d="M ' + (cx - r * 0.7).toFixed(1) + ' ' + (cy - 4) + ' L ' + (cx - 4) + ' ' + (cy + 5) + ' L ' + (cx + 6) + ' ' + (cy - 6) + ' L ' + (cx + r * 0.7).toFixed(1) + ' ' + (cy + 3) + '" fill="none" stroke="#361E54" stroke-width="2.6" stroke-linecap="round"/>');
      } else {
        out.push('<polygon points="' + cx + ',' + (cy - r * 0.65).toFixed(1) + ' ' + (cx + r * 0.56).toFixed(1) + ',' + (cy + r * 0.35).toFixed(1) + ' ' + (cx - r * 0.56).toFixed(1) + ',' + (cy + r * 0.35).toFixed(1) + '" fill="none" stroke="' + stroke + '" stroke-width="1.1"/>');
      }
      return out.join('');
    }
    if (detail === 'ferris-wheel' || detail === 'lighthouse-tower' || detail === 'lifeguard-tower' || detail === 'familiar-nest' || detail === 'coin-telescope') {
      if (detail === 'ferris-wheel') {
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#5E7B8C" stroke-width="2.4"/>');
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.25).toFixed(1) + '" fill="#D97A64" stroke="#5E7B8C" stroke-width="1.3"/>');
        for (var sp = 0; sp < 8; sp++) {
          var ang = (sp * Math.PI) / 4;
          out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(ang) * r).toFixed(1) + '" y2="' + (cy + Math.sin(ang) * r).toFixed(1) + '" stroke="#7C94A3" stroke-width="1"/>');
          out.push('<circle cx="' + (cx + Math.cos(ang) * r).toFixed(1) + '" cy="' + (cy + Math.sin(ang) * r).toFixed(1) + '" r="4.5" fill="#FAF5EA" stroke="#5E7B8C" stroke-width="1"/>');
        }
      } else if (detail === 'lighthouse-tower') {
        out.push('<path d="M ' + cx + ' ' + cy + ' L ' + (cx + r * 2.4).toFixed(1) + ' ' + (cy - r * 1.4).toFixed(1) + ' L ' + (cx + r * 2.4).toFixed(1) + ' ' + (cy + r * 1.4).toFixed(1) + ' Z" fill="url(#glow-warm)" opacity="0.65"/>');
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FAF7F0" stroke="#C84B31" stroke-width="3"/>');
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.42).toFixed(1) + '" fill="#F2D492" stroke="#9C7A3C" stroke-width="1"/>');
      } else if (detail === 'familiar-nest') {
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#E6C9A8" stroke="#997754" stroke-width="1.3"/>');
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.62).toFixed(1) + '" fill="#F7EAD9"/>');
        out.push('<circle cx="' + (cx + r + 7) + '" cy="' + cy + '" r="4.5" fill="#82B0C4" stroke="#496D7D" stroke-width="0.9"/>');
      } else {
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#E8D7B9" stroke="#7A6547" stroke-width="1.4"/>');
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.45).toFixed(1) + '" fill="#C84B31"/>');
      }
      return out.join('');
    }
    return null;
  }

  // --- 3. 分层权重 + 中心语优先 + 干扰词剥离精准蓝图匹配引擎（4H 零增负） ---

  var BLUEPRINT_CATALOG = [
    // 一、校园与日式日常
    { id: 'school_rooftop', label: '学校天台', mood: 'cool', keywords: ['天台', '楼顶', '屋顶天台'], suffixes: ['天台', '楼顶'] },
    { id: 'club_room', label: '社团活动室', mood: 'warm', keywords: ['社团', '部室', '学生会', '活动室', '委员会'], suffixes: ['部室', '活动室', '社团室', '学生会'] },
    { id: 'classroom', label: '教室 / 空教室', mood: 'warm', keywords: ['教室', '课堂', '讲堂', '旧校舍', '空教室', '阶梯教室', '自习室'], suffixes: ['教室', '讲堂', '校舍'] },
    { id: 'shoe_entrance', label: '学校鞋柜玄关', mood: 'neutral', keywords: ['鞋柜', '玄关', '升学口', '校舍入口'], suffixes: ['鞋柜', '玄关'] },
    { id: 'japanese_house', label: '日式和风老宅', mood: 'warm', keywords: ['和风老宅', '老宅', '和室', '古民家', '日式宅邸', '榻榻米', '被炉', '道场宅'], suffixes: ['老宅', '和室', '宅邸', '民家'] },
    { id: 'kendo_dojo', label: '剑道场 / 道场', mood: 'warm', keywords: ['剑道', '道场', '武道馆', '柔道', '弓道'], suffixes: ['道场', '武道馆'] },
    { id: 'karesansui_garden', label: '枯山水庭院', mood: 'neutral', keywords: ['枯山水', '日式庭院', '庭院', '回游庭园'], suffixes: ['庭院', '庭园'] },
    { id: 'arcade_shopping', label: '拱廊商店街', mood: 'warm', keywords: ['拱廊', '商店街', '商业街', '老街商铺', '步行街'], suffixes: ['商店街', '商业街', '步行街'] },
    { id: 'crepe_cafe', label: '甜品可丽饼店 / 咖啡馆', mood: 'warm', keywords: ['可丽饼', '甜品', '咖啡', '茶屋', '吃茶', '奶茶', '蛋糕', '轻食', '餐厅', '拉面', '居酒屋', '食堂'], suffixes: ['咖啡馆', '咖啡厅', '甜品店', '可丽饼店', '餐厅', '拉面馆', '茶屋', '食堂'] },
    { id: 'sento', label: '钱汤 / 公共澡堂', mood: 'warm', keywords: ['钱汤', '澡堂', '大浴场', '汤屋'], suffixes: ['钱汤', '澡堂', '浴场'] },
    { id: 'apartment_room', label: '主角公寓 / 卧室', mood: 'warm', keywords: ['公寓', '202', '卧室', '出租屋', '单身公寓', '宿舍', '主角住所', '家', '房间', '闺房'], suffixes: ['公寓', '202', '卧室', '宿舍', '住所', '房间'] },
    { id: 'library_bookstore', label: '图书馆 / 古书店', mood: 'warm', keywords: ['图书馆', '书店', '古书', '阅览室', '资料室', '书房'], suffixes: ['图书馆', '书店', '阅览室', '资料室'] },
    { id: 'convenience_store', label: '便利店 / 商铺', mood: 'neutral', keywords: ['便利店', '24h', '罗森', '全家', '超市', '药妆', '杂货铺', '小卖部'], suffixes: ['便利店', '超市', '药妆店', '杂货铺'] },

    // 二、商场与商业综合体
    { id: 'mall_atrium', label: '购物中心中庭', mood: 'neutral', keywords: ['购物中心', '商场中庭', '百货中庭', '商业综合体', '百货商厦', '商场'], suffixes: ['中庭', '购物中心', '综合体', '商场', '商厦'] },
    { id: 'mall_fashion', label: '百货服饰 / 精品店', mood: 'warm', keywords: ['服饰', '服装店', '精品店', '品牌店', '试衣间', '女装', '买手店'], suffixes: ['服饰', '精品店', '服装店', '品牌店'] },
    { id: 'mall_food_court', label: '商场美食广场', mood: 'warm', keywords: ['美食广场', '餐饮层', '美食街'], suffixes: ['美食广场', '美食街'] },
    { id: 'cinema_hall', label: '电影院放映厅', mood: 'cool', keywords: ['电影院', '影院', '放映厅', '影厅', '巨幕'], suffixes: ['放映厅', '影厅', '电影院', '影院'] },
    { id: 'game_arcade', label: '游戏厅 / 电玩城', mood: 'cool', keywords: ['游戏厅', '电玩城', '抓娃娃', '街机', '游艺厅'], suffixes: ['游戏厅', '电玩城', '游艺厅'] },
    { id: 'underground_mall', label: '地下商业街', mood: 'neutral', keywords: ['地下商业街', '地下街', '地下通道商铺'], suffixes: ['地下街', '地下商业街'] },
    { id: 'rooftop_terrace', label: '屋顶花园露台', mood: 'warm', keywords: ['屋顶花园', '空中花园', '露台', '观景台'], suffixes: ['花园', '露台'] },

    // 三、酒店与住宿场所
    { id: 'hotel_lobby', label: '酒店挑高大堂', mood: 'warm', keywords: ['酒店大堂', '挑高大堂', '酒店前台', '饭店大堂', '宾馆大堂'], suffixes: ['大堂', '前台'] },
    { id: 'hotel_standard', label: '商务酒店标间', mood: 'neutral', keywords: ['商务酒店', '标间', '标准间', '酒店客房', '宾馆房间'], suffixes: ['标间', '标准间', '客房'] },
    { id: 'hotel_suite', label: '高级酒店套房', mood: 'warm', keywords: ['高级套房', '总统套房', '行政套房', '酒店套房', '豪华套房'], suffixes: ['套房'] },
    { id: 'love_hotel', label: '情趣主题酒店房', mood: 'warm', keywords: ['情趣酒店', '爱情旅馆', '圆床', '主题房', '情侣酒店'], suffixes: ['情趣酒店', '主题房', '爱情旅馆'] },
    { id: 'onsen_room', label: '温泉旅馆客房', mood: 'warm', keywords: ['温泉旅馆', '旅馆客房', '汤宿', '和式旅馆'], suffixes: ['旅馆', '客房栋'] },
    { id: 'rotenburo', label: '露天风吕', mood: 'cool', keywords: ['露天风吕', '露天温泉', '秘汤', '雪景汤池'], suffixes: ['风吕', '汤池'] },
    { id: 'hotel_banquet', label: '酒店宴会厅', mood: 'warm', keywords: ['宴会厅', '舞会厅', '礼堂', '庆功宴'], suffixes: ['宴会厅', '舞会厅'] },
    { id: 'sky_bar', label: '高空景观酒吧', mood: 'cool', keywords: ['高空酒吧', '景观酒吧', '清吧', '爵士酒吧', '酒廊', '酒吧'], suffixes: ['酒吧', '酒廊'] },

    // 四、暗街与里世界街区
    { id: 'neon_street', label: '霓虹欢乐街', mood: 'cool', keywords: ['欢乐街', '不夜城', '霓虹街', '歌舞伎', '红灯区'], suffixes: ['欢乐街', '不夜城', '霓虹街'] },
    { id: 'back_alley', label: '狭窄后巷', mood: 'cool', keywords: ['后巷', '暗巷', '小巷', '死胡同', '窄巷'], suffixes: ['后巷', '暗巷', '小巷'] },
    { id: 'black_market', label: '地下黑市 / 情报屋', mood: 'cool', keywords: ['黑市', '情报屋', '暗网据点', '走私', '地下交易', '违禁品'], suffixes: ['黑市', '情报屋'] },
    { id: 'underground_casino', label: '地下赌场', mood: 'cool', keywords: ['赌场', '赌坊', '轮盘', '牌桌', '地下博弈'], suffixes: ['赌场', '赌坊'] },
    { id: 'nightclub', label: '夜店舞池', mood: 'cool', keywords: ['夜店', '舞池', '夜总会', 'dj', '俱乐部'], suffixes: ['夜店', '舞池', '夜总会'] },
    { id: 'yakuza_office', label: '极道事务所', mood: 'neutral', keywords: ['极道', '事务所', '帮派', '组办公室', '黑帮'], suffixes: ['事务所', '堂口'] },
    { id: 'ruined_building', label: '废弃烂尾楼 / 废弃工厂', mood: 'cool', keywords: ['烂尾楼', '废弃大楼', '废墟', '废弃工厂', '旧厂房', '拆迁楼'], suffixes: ['烂尾楼', '废墟', '废弃工厂', '旧厂房'] },
    { id: 'underground_clinic', label: '无证地下诊所 / 医院', mood: 'cool', keywords: ['地下诊所', '黑诊所', '诊所', '医院', '保健室', '医务室', '病房', '手术室'], suffixes: ['诊所', '医院', '保健室', '医务室', '手术室'] },

    // 五、特灾局与都市大型地标
    { id: 'mana_lab', label: '特灾局魔导解析实验室', mood: 'cool', keywords: ['解析实验室', '魔导实验', '实验室', '培养舱', '科研所', '研究院'], suffixes: ['实验室', '科研所', '研究院'] },
    { id: 'bureau_hangar', label: '特灾局地下整备库', mood: 'cool', keywords: ['整备库', '机库', '武装库', '装备库', '地下库'], suffixes: ['整备库', '机库', '装备库'] },
    { id: 'ferris_park', label: '海滨摩天轮公园', mood: 'warm', keywords: ['摩天轮', '游乐园', '海滨公园', '主题公园', '游乐场'], suffixes: ['摩天轮', '游乐园', '公园'] },
    { id: 'sea_bridge', label: '跨海大桥引桥', mood: 'cool', keywords: ['跨海大桥', '引桥', '高架桥', '大桥'], suffixes: ['大桥', '引桥', '高架桥'] },
    { id: 'container_warehouse', label: '集装箱码头仓库', mood: 'neutral', keywords: ['集装箱', '货场', '码头仓库', '物流库', '旧河港仓库', '仓库'], suffixes: ['货场', '仓库'] },
    { id: 'metro_platform', label: '地铁站台 / 电车站', mood: 'neutral', keywords: ['地铁', '站台', '检票', '电车站', '巴士站', '新干线站'], suffixes: ['站台', '地铁站', '电车站', '车站'] },

    // 七、海边与海岸设施
    { id: 'beach_swim', label: '海水浴场沙滩', mood: 'warm', keywords: ['海水浴场', '沙滩', '海滩', '阳光海岸', '海边浴场'], suffixes: ['沙滩', '海滩', '浴场'] },
    { id: 'beach_house', label: '海之家（海滨小卖部）', mood: 'warm', keywords: ['海之家', '海滨小卖部', '沙滩烧烤', '海边更衣', '淋浴间'], suffixes: ['海之家', '淋浴间'] },
    { id: 'seaside_boardwalk', label: '木栈道海滨步道', mood: 'warm', keywords: ['木栈道', '海滨步道', '海边栈道', '滨海长廊'], suffixes: ['栈道', '步道'] },
    { id: 'aquarium', label: '海滨水族馆 / 海底隧道', mood: 'cool', keywords: ['水族馆', '海底隧道', '海洋馆', '水槽'], suffixes: ['水族馆', '海底隧道', '海洋馆'] },
    { id: 'lighthouse_cliff', label: '灯塔 / 海边悬崖观景台', mood: 'cool', keywords: ['灯塔', '悬崖观景', '海边悬崖', '断崖', '礁石'], suffixes: ['灯塔', '观景台', '悬崖'] },
    { id: 'marina_pier', label: '渔港码头 / 游艇停泊港', mood: 'cool', keywords: ['渔港', '游艇港', '游艇码头', '停泊港', '码头', '栈桥', '防波堤', '消波块'], suffixes: ['渔港', '游艇港', '码头', '防波堤'] },
    { id: 'coastal_rest_stop', label: '沿海公路休息站', mood: 'warm', keywords: ['沿海公路', '休息站', '公路服务区', '海景停车区'], suffixes: ['休息站', '服务区'] }
  ];

  // 剥离“附近/旁边/对面/远眺/窗外/通往”等干扰修辞，防止简介误导匹配
  function cleanDistractionClauses(text) {
    return String(text || '')
      .replace(/(?:附近|旁边|隔壁|对面|远眺|窗外|望见|通往|前往|连接|毗邻|靠近|走向)[^，。；、！？\n]{0,18}/g, '');
  }

  // 提取地点名称的中心语（去除括号附注与“的”字前的修饰前缀）
  function extractHeadNoun(name) {
    var clean = String(name || '').replace(/[（(][^）)]*[）)]/g, '').trim();
    var idx = clean.lastIndexOf('的');
    if (idx !== -1 && idx < clean.length - 1) clean = clean.slice(idx + 1);
    var dotIdx = clean.lastIndexOf('·');
    if (dotIdx !== -1 && dotIdx < clean.length - 1) clean = clean.slice(dotIdx + 1);
    return clean.trim().toLowerCase();
  }

  // 检测可叠加的氛围/状态层（不覆盖原房间类型，直接叠在原场景上）
  function detectAtmosphereOverlays(text) {
    var s = String(text || '').toLowerCase();
    var overlays = [];
    if (/异变|深渊|裂隙|警戒线|封锁|灾害|魔物|结界/.test(s)) overlays.push('crisis');
    if (/深夜|午夜|霓虹|夜店|暗巷|黑市|不夜城/.test(s)) overlays.push('night');
    if (/樱花|落樱|春樱/.test(s)) overlays.push('sakura');
    if (/积雪|大雪|风雪|雪山|凛冬|极寒/.test(s)) overlays.push('snow');
    if (/废弃|破损|坍塌|烂尾|废墟|蛛网/.test(s)) overlays.push('abandoned');
    return overlays;
  }

  function matchBlueprintPrecision(loc, explicitHint) {
    var nameRaw = String((loc && loc.name) || '');
    var nameLow = nameRaw.toLowerCase();
    var headLow = extractHeadNoun(nameRaw);
    var hintLow = String(explicitHint || '').toLowerCase();
    var cleanBrief = cleanDistractionClauses((loc && loc.brief) || '').toLowerCase();

    var bestId = null;
    var bestScore = 0;

    for (var i = 0; i < BLUEPRINT_CATALOG.length; i++) {
      var item = BLUEPRINT_CATALOG[i];
      var score = 0;

      // 层 1：显式蓝图提示（+120）
      if (hintLow) {
        if (hintLow === item.id || item.label.toLowerCase().indexOf(hintLow) !== -1) score += 120;
        else {
          for (var hk = 0; hk < item.keywords.length; hk++) {
            if (hintLow.indexOf(item.keywords[hk]) !== -1) { score += 110; break; }
          }
        }
      }

      // 层 2：地点中心语尾词命中（+75，彻底压过“大学城旁边的拉面馆”这类修饰前缀）
      for (var sf = 0; sf < item.suffixes.length; sf++) {
        var suf = item.suffixes[sf];
        if (headLow === suf || (headLow.length >= suf.length && headLow.slice(-suf.length) === suf)) {
          score += 75 + Math.min(12, suf.length * 2);
          break;
        }
      }

      // 层 3：地点全名关键词命中（+40）
      for (var nk = 0; nk < item.keywords.length; nk++) {
        var kw = item.keywords[nk];
        if (nameLow.indexOf(kw) !== -1) {
          score += 40 + Math.min(10, kw.length * 2);
          break;
        }
      }

      // 层 4：剥离干扰词后的简介命中（+14）
      if (cleanBrief) {
        for (var bk = 0; bk < item.keywords.length; bk++) {
          if (cleanBrief.indexOf(item.keywords[bk]) !== -1) {
            score += 14;
            break;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestId = item.id;
      }
    }

    return {
      blueprintId: bestScore >= 14 ? bestId : null,
      score: bestScore,
      overlays: detectAtmosphereOverlays(nameRaw + ' ' + ((loc && loc.brief) || '') + ' ' + (explicitHint || ''))
    };
  }

  // --- 4. 模块化家具组装配器：为 45+ 套新增蓝图生成精细 2D 俯视室内/户外场景 ---

  function getBlueprintMeta(bpId) {
    for (var i = 0; i < BLUEPRINT_CATALOG.length; i++) {
      if (BLUEPRINT_CATALOG[i].id === bpId) return BLUEPRINT_CATALOG[i];
    }
    return null;
  }

  function buildModularScene(loc, bpId, overlays) {
    var meta = getBlueprintMeta(bpId);
    if (!meta) return null;

    var k = loc.key || 'loc';
    var v = hashStr(loc.name || k) % 2; // 轻量确定性微变体，避免同类型房间完全雷同
    var zones = [];
    var els = [];
    var indoor = true;
    var room = { x: 88, y: 74, w: 624, h: 372 };
    var mood = meta.mood || 'warm';

    function addR(id, cat, mat, detail, x, y, w, h, label) {
      els.push({ id: k + '_' + id, category: cat, shape: 'rect', material: mat, detail: detail, geometry: { x: x, y: y, w: w, h: h }, label: label });
    }
    function addC(id, cat, mat, detail, x, y, r, label) {
      els.push({ id: k + '_' + id, category: cat, shape: 'circle', material: mat, detail: detail, geometry: { x: x, y: y, r: r }, label: label });
    }
    function addZ(id, mat, x, y, w, h, stroke) {
      zones.push({ id: k + '_' + id, shape: 'rect', material: mat, geometry: { x: x, y: y, w: w, h: h }, stroke: stroke || '' });
    }

    // --- 按蓝图模块拼装 ---
    if (bpId === 'classroom') {
      addZ('floor', 'wood', room.x, room.y, room.w, room.h);
      addR('grid', 'furniture', 'wood', 'classroom-grid', 150, 96, 480, 290, '黑板讲台与课桌椅');
      addR('locker', 'furniture', 'wood', 'shoe-locker-wall', 120, 404, 210, 24, '教室后排储物柜');
      addR('win', 'wall', 'glass', 'glass-wall', 698, 110, 10, 280, '采光长窗');
    } else if (bpId === 'school_rooftop') {
      indoor = false;
      addZ('deck', 'concrete', 40, 40, 720, 440);
      addR('fence', 'terrain', 'concrete', 'rooftop-fence', 74, 68, 652, 384, '天台安全护栏与水塔');
      addR('bench', 'furniture', 'wood', 'low-tea-table', 210, 220, 150, 76, '天台休息长椅区');
      addR('vend', 'furniture', 'metal', 'vending-machine', 520, 340, 110, 34, '自动贩卖机');
    } else if (bpId === 'club_room') {
      addZ('floor', 'wood', room.x, room.y, room.w, room.h);
      addR('table', 'furniture', 'wood', 'conf-table', 240, 195, 220, 115, '社团会议长桌');
      addR('shelf', 'furniture', 'wood', 'bookshelf-aisle', 110, 95, 220, 58, '社团资料书架');
      addR('sofa', 'furniture', 'carpet', 'sofa-set', 515, 195, 165, 110, '部室沙发角');
      addR('rack', 'furniture', 'metal', 'open-wardrobe', 450, 95, 140, 34, '制服与道具衣架');
    } else if (bpId === 'shoe_entrance') {
      addZ('floor', 'tile', room.x, room.y, room.w, room.h);
      addR('lock1', 'furniture', 'wood', 'shoe-locker-wall', 140, 115, 510, 38, '学生鞋柜墙 A 排');
      addR('lock2', 'furniture', 'wood', 'shoe-locker-wall', 140, 225, 510, 38, '学生鞋柜墙 B 排');
      addR('vend', 'furniture', 'metal', 'vending-machine', 140, 365, 140, 36, '入口自动贩卖机');
      addR('trash', 'decoration', 'metal', 'trash-sorting', 520, 370, 110, 28, '分类垃圾箱');
    } else if (bpId === 'japanese_house') {
      addZ('floor', 'tatami', room.x, room.y, room.w, room.h);
      addR('kotatsu', 'furniture', 'tatami', 'tatami-kotatsu', 215, 165, 240, 175, '榻榻米与被炉');
      addR('kami', 'decoration', 'wood', 'kamidana-tokonoma', 120, 86, 220, 34, '神棚与壁龛');
      addR('garden', 'terrain', 'karesansui', 'karesansui', 505, 110, 185, 290, '缘侧庭院一角');
    } else if (bpId === 'kendo_dojo') {
      addZ('floor', 'wood', room.x, room.y, room.w, room.h);
      addR('dojo', 'terrain', 'wood', 'kendo-floor', 120, 118, 560, 295, '剑道木板演武场');
      addR('shrine', 'decoration', 'wood', 'kamidana-tokonoma', 300, 82, 200, 28, '道场正面神棚');
      addR('racks', 'furniture', 'wood', 'gear-racks', 110, 418, 190, 22, '竹剑与护具架');
    } else if (bpId === 'karesansui_garden') {
      indoor = false;
      addZ('ground', 'stone', 30, 30, 740, 460);
      addR('sand', 'terrain', 'karesansui', 'karesansui', 110, 95, 580, 320, '枯山水白砂与石组');
      addR('veranda', 'furniture', 'wood', 'low-tea-table', 150, 425, 200, 48, '木造缘侧茶座');
      addC('tree1', 'terrain', 'forest', 'tree-canopy', 92, 92, 34, '庭院老松');
      addC('tree2', 'terrain', 'forest', 'tree-canopy', 704, 102, 32, '庭院红枫');
    } else if (bpId === 'arcade_shopping' || bpId === 'underground_mall') {
      indoor = bpId === 'underground_mall';
      addZ('road', indoor ? 'tile' : 'stone', 45, 45, 710, 430);
      addR('shop1', 'furniture', 'terracotta', 'clothing-racks', 90, 76, 250, 115, '北侧联排商铺');
      addR('shop2', 'furniture', 'wood', 'crepe-counter', 460, 76, 250, 115, '甜品与轻食店铺');
      addR('shop3', 'furniture', 'concrete', 'shop-shelves', 90, 330, 250, 115, '生活杂货与药妆店');
      addR('shop4', 'furniture', 'wood', 'bookshelf-aisle', 460, 330, 250, 115, '书店与动漫周边铺');
      addR('dir', 'decoration', 'glass', 'mall-directory', 360, 232, 80, 46, '街区导览牌');
      if (bpId === 'underground_mall') addR('esc', 'furniture', 'metal', 'escalator-pair', 540, 218, 145, 72, '通往地面手扶梯');
    } else if (bpId === 'crepe_cafe') {
      addZ('floor', 'wood', room.x, room.y, room.w, room.h);
      addR('bar', 'furniture', 'wood', 'crepe-counter', 115, 96, 220, 108, '点单吧台与甜品柜');
      addR('tables', 'furniture', 'wood', 'cafe-booths', 385, 115, 295, 265, '卡座与餐桌区');
      addR('vend', 'furniture', 'glass', 'vending-machine', 115, 320, 120, 40, '冷饮展示柜');
      addC('lamp', 'decoration', 'glass', 'lamp-post', 360, 240, 13, '暖光吊灯');
    } else if (bpId === 'sento') {
      addZ('floor', 'bath-tile', room.x, room.y, room.w, room.h);
      addR('bath', 'terrain', 'bath-tile', 'sento-baths', 115, 92, 570, 260, '大浴池与冲洗位');
      addR('lock', 'furniture', 'wood', 'shoe-locker-wall', 120, 376, 240, 42, '更衣室储物柜');
      addR('vend', 'furniture', 'metal', 'vending-machine', 480, 376, 140, 42, '冰牛奶贩卖机');
    } else if (bpId === 'apartment_room') {
      addZ('floor', 'wood', room.x, room.y, room.w, room.h);
      addR('bed', 'furniture', 'carpet', 'apartment-kit', 115, 102, 172, 128, '单人床铺');
      addR('desk', 'furniture', 'wood', 'vanity-mirror', 345, 94, 155, 58, '书桌与全身穿衣镜');
      addR('ward', 'furniture', 'wood', 'open-wardrobe', 545, 94, 135, 42, '开放式衣架');
      addR('tea', 'furniture', 'tatami', 'low-tea-table', 345, 240, 175, 108, '客厅矮茶几与坐垫');
      addR('bath', 'furniture', 'bath-tile', 'jacuzzi-tub', 550, 250, 130, 110, '独立卫浴区');
      addC('pet', 'decoration', 'wood', 'familiar-nest', 175, 330, 22, '使魔小窝与食盆');
      addR('shoe', 'furniture', 'wood', 'shoe-locker-wall', 115, 408, 120, 22, '玄关鞋柜');
    } else if (bpId === 'library_bookstore') {
      addZ('floor', 'wood', room.x, room.y, room.w, room.h);
      addR('s1', 'furniture', 'wood', 'bookshelf-aisle', 112, 98, 235, 148, '北侧高书架区');
      addR('s2', 'furniture', 'wood', 'bookshelf-aisle', 452, 98, 235, 148, '特藏典籍书架区');
      addR('read', 'furniture', 'wood', 'conf-table', 255, 285, 285, 95, '阅览长桌与台灯');
      addR('cnt', 'furniture', 'wood', 'service-counter', 112, 310, 118, 92, v === 0 ? '借阅与收银台' : '手冲咖啡与结账台');
    } else if (bpId === 'convenience_store') {
      addZ('floor', 'tile', room.x, room.y, room.w, room.h);
      addR('cnt', 'furniture', 'concrete', 'service-counter', 112, 96, 175, 92, '收银台与热食柜');
      addR('sh1', 'furniture', 'tile', 'shop-shelves', 330, 110, 345, 128, '日用品与零食货架排');
      addR('sh2', 'furniture', 'tile', 'shop-shelves', 330, 275, 345, 110, '便当与杂志区');
      addR('frz', 'furniture', 'glass', 'vending-machine', 112, 235, 140, 150, '冷饮冰柜墙');
    } else if (bpId === 'mall_atrium') {
      addZ('floor', 'marble', room.x, room.y, room.w, room.h);
      addC('fnt', 'decoration', 'water', 'fountain-pool', 400, 260, 56, '中庭喷泉与环形护栏');
      addR('esc1', 'furniture', 'metal', 'escalator-pair', 120, 112, 165, 76, '西侧双向手扶梯');
      addR('esc2', 'furniture', 'metal', 'escalator-pair', 515, 330, 165, 76, '东侧双向手扶梯');
      addR('srv', 'furniture', 'marble', 'service-counter', 120, 338, 155, 70, '商场服务台');
      addR('dir', 'decoration', 'glass', 'mall-directory', 555, 125, 110, 44, '楼层导览牌');
    } else if (bpId === 'mall_fashion') {
      addZ('floor', 'marble', room.x, room.y, room.w, room.h);
      addR('r1', 'furniture', 'wood', 'clothing-racks', 118, 102, 260, 130, '女装与潮流展示架');
      addR('r2', 'furniture', 'wood', 'clothing-racks', 422, 102, 260, 130, '精品陈列与假人模特');
      addR('fit', 'furniture', 'carpet', 'fitting-rooms', 118, 326, 250, 88, '试衣间区域');
      addR('pay', 'furniture', 'marble', 'service-counter', 460, 326, 215, 84, '收银与包装柜台');
    } else if (bpId === 'mall_food_court') {
      addZ('floor', 'tile', room.x, room.y, room.w, room.h);
      addR('st1', 'furniture', 'terracotta', 'crepe-counter', 112, 92, 265, 84, '饮品与甜品档口');
      addR('st2', 'furniture', 'wood', 'service-counter', 420, 92, 265, 84, '拉面与简餐档口');
      addR('tb', 'furniture', 'wood', 'food-court-tables', 130, 215, 540, 200, '美食广场公共餐桌区');
    } else if (bpId === 'cinema_hall') {
      addZ('floor', 'velvet', room.x, room.y, room.w, room.h);
      addR('seats', 'furniture', 'velvet', 'cinema-seats', 125, 92, 550, 325, '大荧幕与阶梯观影座椅');
    } else if (bpId === 'game_arcade') {
      addZ('floor', 'club', room.x, room.y, room.w, room.h);
      addR('claw', 'furniture', 'glass', 'claw-machines', 115, 98, 565, 95, '抓娃娃机霓虹排');
      addR('arc1', 'furniture', 'metal', 'arcade-cabinets', 115, 232, 330, 95, '音游与格斗街机区');
      addR('arc2', 'furniture', 'metal', 'arcade-cabinets', 485, 232, 195, 95, '联机筐体区');
      addR('cnt', 'furniture', 'metal', 'service-counter', 115, 355, 180, 68, '代币兑换与奖品台');
    } else if (bpId === 'rooftop_terrace') {
      indoor = false;
      addZ('deck', 'deck', 50, 50, 700, 420);
      addC('fnt', 'decoration', 'water', 'fountain-pool', 400, 250, 46, '露台景观水池');
      addR('cafe', 'furniture', 'wood', 'cafe-booths', 105, 115, 210, 260, '露台户外雅座');
      addC('t1', 'terrain', 'forest', 'tree-canopy', 640, 120, 32, '屋顶花园树池');
      addC('t2', 'terrain', 'forest', 'tree-canopy', 640, 380, 32, '观景绿植花坛');
    } else if (bpId === 'hotel_lobby') {
      addZ('floor', 'marble', room.x, room.y, room.w, room.h);
      addR('rec', 'furniture', 'wood', 'hotel-reception', 120, 96, 300, 95, '挑高大堂接待前台与行李车');
      addR('lounge', 'furniture', 'carpet', 'sofa-set', 465, 115, 215, 130, '大堂休息沙发区');
      addC('fnt', 'decoration', 'marble', 'fountain-pool', 400, 315, 44, '中庭花艺景观台');
      addR('elv', 'furniture', 'metal', 'elevator', 125, 295, 125, 98, '客房观光电梯厅');
    } else if (bpId === 'hotel_standard' || bpId === 'hotel_suite') {
      addZ('floor', bpId === 'hotel_suite' ? 'velvet' : 'carpet', room.x, room.y, room.w, room.h);
      addR('bed', 'furniture', 'carpet', 'king-bed', 120, 102, 205, 160, '特大双人床');
      addR('sofa', 'furniture', 'carpet', 'sofa-set', 415, 108, 255, 135, '落地窗景观沙发组');
      addR('bar', 'furniture', 'wood', 'sky-bar-counter', 425, 295, 235, 84, '房间迷你吧台与茶饮区');
      addR('tub', 'furniture', 'bath-tile', 'jacuzzi-tub', 120, 295, 175, 115, bpId === 'hotel_suite' ? '景观按摩浴缸' : '独立卫浴间');
    } else if (bpId === 'love_hotel') {
      addZ('floor', 'velvet', room.x, room.y, room.w, room.h);
      addC('rbed', 'furniture', 'velvet', 'round-bed', 320, 220, 68, '圆形氛围大床');
      addR('jac', 'furniture', 'bath-tile', 'jacuzzi-tub', 505, 115, 180, 145, '双人发光按摩浴缸');
      addR('sofa', 'furniture', 'velvet', 'club-booths', 495, 305, 188, 105, '私密卡座与迷你吧');
      addR('mir', 'furniture', 'glass', 'vanity-mirror', 115, 330, 155, 65, '镜面梳妆台');
    } else if (bpId === 'onsen_room') {
      addZ('floor', 'tatami', room.x, room.y, room.w, room.h);
      addR('tea', 'furniture', 'tatami', 'tatami-kotatsu', 220, 155, 220, 170, '和室会客与矮茶几');
      addR('toko', 'decoration', 'wood', 'kamidana-tokonoma', 115, 88, 210, 32, '床之间壁龛');
      addR('tub', 'terrain', 'stone', 'jacuzzi-tub', 515, 135, 170, 220, '私汤半露天木池');
    } else if (bpId === 'rotenburo') {
      indoor = false;
      addZ('stone', 'stone', 45, 45, 710, 430);
      addR('pool', 'terrain', 'water', 'sento-baths', 120, 95, 560, 275, '露天风吕大温泉池');
      addC('t1', 'terrain', 'forest', 'tree-canopy', 100, 105, 34, '庭石与雪松');
      addC('t2', 'terrain', 'forest', 'tree-canopy', 700, 105, 34, '竹篱与红枫');
      addR('chg', 'furniture', 'wood', 'fitting-rooms', 220, 395, 360, 56, '木造脱衣廊');
    } else if (bpId === 'hotel_banquet') {
      addZ('floor', 'velvet', room.x, room.y, room.w, room.h);
      addR('stage', 'furniture', 'wood', 'conf-table', 250, 92, 300, 62, '主礼台与演讲幕布');
      addR('tbl', 'furniture', 'marble', 'banquet-tables', 125, 185, 550, 230, '宴会宾客圆桌群');
    } else if (bpId === 'sky_bar') {
      addZ('floor', 'club', room.x, room.y, room.w, room.h);
      addR('bar', 'furniture', 'wood', 'sky-bar-counter', 125, 105, 340, 105, '吧台高脚凳与发光酒柜');
      addR('win', 'wall', 'glass', 'glass-wall', 698, 95, 10, 330, '高空落地全景玻璃幕墙');
      addR('bth', 'furniture', 'velvet', 'club-booths', 450, 250, 225, 155, '窗边景观卡座');
    } else if (bpId === 'neon_street' || bpId === 'back_alley') {
      indoor = false;
      addZ('road', 'dark-asphalt', 40, 40, 720, 440);
      addR('neon1', 'decoration', 'metal', 'neon-signs', 95, 68, 220, 36, '密集霓虹招牌墙');
      addR('neon2', 'decoration', 'metal', 'neon-signs', 485, 68, 210, 36, '暗街闪烁灯牌');
      addR('ac', 'decoration', 'metal', 'ac-unit-row', 95, 128, 175, 42, '成排空调外机');
      addR('shutter', 'wall', 'metal', 'shutter-door', 485, 128, 200, 42, '拉下的卷帘门');
      addR('trash', 'decoration', 'metal', 'alley-trash', 110, 370, 140, 44, '铁皮垃圾桶与积水井盖');
      addR('fence', 'wall', 'metal', 'wire-fence', 460, 385, 220, 28, '后巷铁丝网隔断');
    } else if (bpId === 'black_market') {
      addZ('floor', 'dark-asphalt', room.x, room.y, room.w, room.h);
      addR('crates1', 'furniture', 'wood', 'contraband-crates', 115, 102, 165, 110, '违禁品木箱堆');
      addR('safe', 'furniture', 'metal', 'heavy-safe', 540, 102, 130, 105, '大型重型保险柜');
      addR('desk', 'furniture', 'wood', 'holo-sandtable', 295, 225, 210, 115, '情报终端与交易长桌');
      addR('fence', 'wall', 'metal', 'wire-fence', 115, 365, 555, 24, '铁丝网防线隔断');
    } else if (bpId === 'underground_casino') {
      addZ('floor', 'club', room.x, room.y, room.w, room.h);
      addR('c1', 'furniture', 'velvet', 'casino-tables', 120, 108, 250, 125, '轮盘与高额赌桌 A');
      addR('c2', 'furniture', 'velvet', 'casino-tables', 430, 108, 250, 125, '扑克牌桌 B');
      addR('bar', 'furniture', 'wood', 'sky-bar-counter', 120, 305, 260, 95, '贵宾酒水吧台');
      addR('safe', 'furniture', 'metal', 'heavy-safe', 545, 305, 130, 95, '筹码金库保险柜');
    } else if (bpId === 'nightclub') {
      addZ('floor', 'club', room.x, room.y, room.w, room.h);
      addR('dj', 'furniture', 'metal', 'dj-booth', 270, 94, 260, 82, 'DJ 控台与音响阵');
      addC('floor', 'decoration', 'glass', 'magic-circle', 400, 275, 72, '激光舞池中央');
      addR('b1', 'furniture', 'velvet', 'club-booths', 112, 195, 155, 195, '西侧 VIP 卡座');
      addR('b2', 'furniture', 'velvet', 'club-booths', 535, 195, 155, 195, '东侧酒水卡座');
    } else if (bpId === 'yakuza_office') {
      addZ('floor', 'tatami', room.x, room.y, room.w, room.h);
      addR('kami', 'decoration', 'wood', 'kamidana-tokonoma', 260, 88, 280, 36, '代纹挂轴与神棚');
      addR('sofa', 'furniture', 'carpet', 'sofa-set', 240, 195, 320, 140, '真皮会客沙发组');
      addR('safe', 'furniture', 'metal', 'heavy-safe', 115, 315, 105, 92, '重型铁皮保险柜');
    } else if (bpId === 'ruined_building') {
      indoor = false;
      addZ('floor', 'concrete', 55, 55, 690, 410);
      addR('cr1', 'furniture', 'wood', 'contraband-crates', 120, 110, 155, 96, '废弃建材与木箱');
      addR('fen', 'wall', 'metal', 'wire-fence', 100, 260, 600, 26, '锈蚀铁丝网与断墙');
      addC('rift', 'danger', 'glass', 'abyss-rift', 520, 175, 42, '残垣异变残迹');
      addR('sh', 'wall', 'metal', 'shutter-door', 460, 345, 200, 45, '半塌铁皮卷帘');
    } else if (bpId === 'underground_clinic') {
      addZ('floor', 'lab', room.x, room.y, room.w, room.h);
      addR('op', 'furniture', 'lab', 'clinic-op-table', 265, 120, 250, 165, '简易手术台与监护仪');
      addR('bed', 'furniture', 'lab', 'medical-bay', 110, 125, 128, 175, '观察病床与隔帘');
      addR('cab', 'furniture', 'metal', 'shop-shelves', 545, 125, 138, 170, '药剂与器械柜');
      addR('cnt', 'furniture', 'concrete', 'service-counter', 240, 338, 280, 74, '诊疗登记与配药台');
    } else if (bpId === 'mana_lab') {
      addZ('floor', 'lab', room.x, room.y, room.w, room.h);
      addR('pods', 'furniture', 'glass', 'mana-pods', 120, 102, 560, 96, '魔力样本培养舱阵列');
      addR('holo', 'furniture', 'glass', 'holo-sandtable', 245, 225, 310, 118, '战术全息沙盘桌');
      addR('b1', 'furniture', 'lab', 'mana-lab-bench', 120, 365, 240, 56, '魔导解析实验台 A');
      addR('b2', 'furniture', 'lab', 'mana-lab-bench', 440, 365, 240, 56, '魔导解析实验台 B');
    } else if (bpId === 'bureau_hangar') {
      addZ('floor', 'concrete', room.x, room.y, room.w, room.h);
      addR('gr1', 'furniture', 'metal', 'gear-racks', 112, 98, 220, 125, '特勤武装整备架');
      addR('gr2', 'furniture', 'metal', 'gear-racks', 468, 98, 220, 125, '防灾侦测装备库');
      addR('holo', 'furniture', 'glass', 'command-wall', 255, 260, 290, 110, '特勤载具检修坪与调度台');
      addR('crd', 'decoration', 'concrete', 'crisis-cordon', 140, 398, 520, 18, '地下整备区安全警戒线');
    } else if (bpId === 'ferris_park') {
      indoor = false;
      addZ('grass', 'grass', 35, 35, 730, 450);
      addC('fw', 'decoration', 'metal', 'ferris-wheel', 540, 220, 92, '海滨大摩天轮');
      addR('play', 'furniture', 'wood', 'park-playground', 105, 130, 220, 135, '滑梯与秋千游乐区');
      addC('fnt', 'decoration', 'water', 'fountain-pool', 235, 355, 48, '海景喷泉广场');
      addC('tr1', 'terrain', 'forest', 'tree-canopy', 105, 395, 30, '公园树荫');
    } else if (bpId === 'sea_bridge') {
      indoor = false;
      addZ('sea', 'ocean', 20, 20, 760, 480);
      addR('rd', 'terrain', 'asphalt', 'crosswalk', 40, 185, 720, 150, '跨海大桥双向行车道');
      addR('crd', 'decoration', 'concrete', 'crisis-cordon', 280, 175, 240, 14, '大桥防灾警戒栏');
    } else if (bpId === 'container_warehouse') {
      addZ('floor', 'concrete', room.x, room.y, room.w, room.h);
      addR('c1', 'furniture', 'metal', 'containers', 115, 102, 245, 112, '波纹铁皮集装箱堆 A');
      addR('c2', 'furniture', 'metal', 'containers', 440, 102, 245, 112, '波纹铁皮集装箱堆 B');
      addR('cr', 'furniture', 'wood', 'contraband-crates', 120, 295, 210, 110, '货运木箱与叉车区');
      addR('sh', 'wall', 'metal', 'shutter-door', 440, 375, 230, 34, '仓库装卸卷帘门');
    } else if (bpId === 'metro_platform') {
      addZ('floor', 'tile', room.x, room.y, room.w, room.h);
      addR('rail', 'terrain', 'rail', 'rail-track', 92, 82, 616, 86, '列车轨道与屏蔽门');
      addR('gate', 'furniture', 'metal', 'ticket-gates', 140, 330, 340, 78, '自动检票闸机排');
      addR('vend', 'furniture', 'metal', 'vending-machine', 540, 335, 130, 68, '站台贩卖机与导览');
    } else if (bpId === 'beach_swim') {
      indoor = false;
      addZ('sea', 'ocean', 20, 20, 760, 195);
      addZ('sand', 'beach', 20, 205, 760, 295);
      addR('umb', 'furniture', 'beach', 'beach-umbrella-set', 110, 245, 420, 135, '沙滩遮阳伞与躺椅群');
      addR('surf', 'decoration', 'beach', 'surfboard-gear', 565, 265, 155, 78, '冲浪板、泳圈与保温箱');
      addC('life', 'decoration', 'wood', 'lifeguard-tower', 645, 395, 26, '救生员瞭望塔与救生圈');
    } else if (bpId === 'beach_house') {
      indoor = false;
      addZ('sand', 'beach', 30, 30, 740, 460);
      addR('cnt', 'furniture', 'wood', 'crepe-counter', 125, 105, 265, 115, '海之家冷饮刨冰吧台');
      addR('bbq', 'furniture', 'metal', 'beach-bbq', 450, 115, 210, 95, '海滩烧烤架与露营桌');
      addR('shw', 'furniture', 'bath-tile', 'beach-showers', 125, 315, 280, 95, '海滩更衣淋浴间');
      addR('surf', 'decoration', 'beach', 'surfboard-gear', 470, 325, 190, 82, '冲浪板租借与泳圈架');
    } else if (bpId === 'seaside_boardwalk') {
      indoor = false;
      addZ('sea', 'ocean', 20, 20, 760, 215);
      addZ('deck', 'deck', 20, 220, 760, 165);
      addZ('sand', 'beach', 20, 385, 760, 115);
      addR('tb', 'furniture', 'wood', 'cafe-booths', 120, 245, 290, 110, '木栈道观海休憩座');
      addC('tel', 'decoration', 'metal', 'coin-telescope', 550, 255, 16, '投币观景望远镜');
      addR('vend', 'furniture', 'metal', 'vending-machine', 610, 275, 110, 56, '海滨自动贩卖机');
    } else if (bpId === 'aquarium') {
      addZ('floor', 'lab', room.x, room.y, room.w, room.h);
      addR('tank1', 'terrain', 'ocean', 'giant-aquarium', 115, 92, 570, 155, '巨型海洋主展示水槽');
      addR('tun', 'terrain', 'ocean', 'giant-aquarium', 190, 285, 420, 128, '海底全景玻璃隧道');
    } else if (bpId === 'lighthouse_cliff') {
      indoor = false;
      addZ('sea', 'ocean', 20, 20, 760, 225);
      addZ('cliff', 'cliff', 20, 220, 760, 280);
      addC('lh', 'decoration', 'concrete', 'lighthouse-tower', 235, 315, 42, '海岬白色灯塔');
      addC('tel', 'decoration', 'metal', 'coin-telescope', 530, 275, 18, '悬崖观景望远镜');
      addR('fence', 'wall', 'wood', 'wire-fence', 100, 226, 600, 18, '悬崖观景安全护栏');
    } else if (bpId === 'marina_pier') {
      indoor = false;
      addZ('sea', 'ocean', 20, 20, 760, 285);
      addZ('quay', 'deck', 20, 290, 760, 210);
      addR('y1', 'decoration', 'glass', 'yacht-berth', 105, 115, 220, 72, '停泊游艇 A 号泊位');
      addR('y2', 'decoration', 'glass', 'yacht-berth', 435, 115, 210, 68, '高速快艇 B 号泊位');
      addR('tet', 'terrain', 'concrete', 'tetrapods', 110, 240, 580, 36, '防波堤混凝土消波块列');
      addR('fish', 'furniture', 'wood', 'fishing-crates', 135, 345, 245, 92, '渔网、塑料鱼箱与系船柱');
    } else if (bpId === 'coastal_rest_stop') {
      indoor = false;
      addZ('sea', 'ocean', 20, 20, 760, 145);
      addZ('rd', 'asphalt', 20, 155, 760, 345);
      addR('house', 'furniture', 'wood', 'crepe-counter', 115, 215, 260, 120, '公路休息站小卖部');
      addR('vend', 'furniture', 'metal', 'vending-machine', 430, 225, 165, 58, '24H 自动贩卖机排');
      addC('tel', 'decoration', 'metal', 'coin-telescope', 655, 185, 16, '海景眺望望远镜');
    }

    // 叠加氛围/状态层（不破坏原房间布局，自动响应异变/警戒/樱花/雪天）
    var ov = Array.isArray(overlays) ? overlays : [];
    if (ov.indexOf('crisis') !== -1) {
      addC('ov_rift', 'danger', 'glass', 'abyss-rift', 400, 255, 34, '空间异变裂隙');
      addR('ov_cordon', 'decoration', 'concrete', 'crisis-cordon', 280, 396, 240, 14, '特灾局防灾警戒线');
    }
    if (ov.indexOf('sakura') !== -1) {
      addC('ov_sak', 'decoration', 'grass', 'tree-canopy', 130, 115, 22, '落樱树影');
    }

    return {
      blueprintId: bpId,
      blueprintLabel: meta.label,
      mood: mood,
      indoor: indoor,
      room: indoor ? room : null,
      zones: zones,
      elements: els
    };
  }

  // --- 5. 第 3 层「建筑图」多样化街区地貌与建筑群模板库 ---

  var DISTRICT_PRESETS = {
    riverside: {
      ground: 'riverside',
      buildings: [
        { name: '河畔慢跑与观景亭', roof: 'pitched-roof', mat: 'wood', w: 158, h: 82, pos: [265, 200], brief: '河川敷草坡旁的木构歇脚亭与长椅区。' },
        { name: '跨河铁桥桥头广场', roof: 'modern-roof', mat: 'stone', w: 164, h: 86, pos: [725, 210], brief: '电车与行人共用的跨河铁桥引道口。' },
        { name: '沿河运动球场', roof: 'glass-dome', mat: 'grass', w: 172, h: 90, pos: [305, 445], brief: '夕阳下少年们挥汗的河堤棒球与足球场。' }
      ]
    },
    overpass: {
      ground: 'overpass',
      buildings: [
        { name: '高架桥下暗街市集', roof: 'neon-roof', mat: 'concrete', w: 168, h: 86, pos: [265, 215], brief: '立体高架桥墩下方灯火杂陈的商铺与小摊。' },
        { name: '立体交通枢纽站', roof: 'modern-roof', mat: 'glass', w: 174, h: 90, pos: [720, 215], brief: '多层匝道交汇的都市公交与地铁换乘站。' },
        { name: '桥下应急防灾据点', roof: 'modern-roof', mat: 'metal', w: 160, h: 84, pos: [495, 450], brief: '特灾局设在高架路网核心节点的机动补给站。' }
      ]
    },
    detached_homes: {
      ground: 'detached_homes',
      buildings: [
        { name: '日式一户建和风老宅', roof: 'pitched-roof', mat: 'terracotta', w: 168, h: 88, pos: [265, 210], brief: '带庭院木门与枯山水小院的传统独栋民宅。' },
        { name: '街角24H便利店', roof: 'modern-roof', mat: 'concrete', w: 152, h: 80, pos: [720, 215], brief: '住宅区路口昼夜亮灯的社区便利店。' },
        { name: '下町钱汤澡堂', roof: 'pitched-roof', mat: 'wood', w: 162, h: 86, pos: [285, 445], brief: '高烟囱与暖帘飘扬的老字号社区钱汤。' },
        { name: '邻里小公园', roof: 'pitched-roof', mat: 'grass', w: 146, h: 78, pos: [715, 445], brief: '带滑梯秋千与自动贩卖机的安静街心公园。' }
      ]
    },
    arcade_street: {
      ground: 'arcade_street',
      buildings: [
        { name: '玻璃拱廊商店街', roof: 'glass-dome', mat: 'glass', w: 184, h: 90, pos: [270, 215], brief: '遮风挡雨的透明玻璃拱顶商业长街。' },
        { name: '甜品可丽饼店', roof: 'pitched-roof', mat: 'terracotta', w: 152, h: 82, pos: [715, 215], brief: '放学后最受欢迎的奶油水果可丽饼小店。' },
        { name: '星见古书店', roof: 'pitched-roof', mat: 'wood', w: 156, h: 84, pos: [285, 445], brief: '巷口挂着铜铃的木造旧书店与杂货铺。' },
        { name: '电玩城与抓娃娃机屋', roof: 'neon-roof', mat: 'metal', w: 158, h: 84, pos: [715, 445], brief: '霓虹闪耀的街机与抓娃娃机聚集地。' }
      ]
    },
    neon_district: {
      ground: 'neon_district',
      buildings: [
        { name: '霓虹夜店与舞池', roof: 'neon-roof', mat: 'dark-asphalt', w: 174, h: 90, pos: [265, 210], brief: '低音震动、霓虹灯牌林立的不夜城核心夜店。' },
        { name: '地下黑市与情报屋', roof: 'neon-roof', mat: 'metal', w: 164, h: 86, pos: [720, 210], brief: '卷帘门后隐藏着里世界交易与情报终端的暗室。' },
        { name: '狭窄后巷与无证诊所', roof: 'modern-roof', mat: 'concrete', w: 166, h: 84, pos: [280, 445], brief: '空调外机嗡鸣的暗巷尽头，亮着微弱白炽灯的地下诊所。' },
        { name: '极道事务所与地下赌场', roof: 'neon-roof', mat: 'dark-asphalt', w: 168, h: 86, pos: [715, 445], brief: '守卫森严的里世界地下博弈场所与事务所。' }
      ]
    },
    cbd_towers: {
      ground: 'cbd_towers',
      buildings: [
        { name: '大型购物中心中庭', roof: 'glass-dome', mat: 'glass', w: 184, h: 94, pos: [265, 210], brief: '含服饰层、美食广场与电影院的超大型综合体。' },
        { name: '高层观景酒店大厦', roof: 'modern-roof', mat: 'glass', w: 172, h: 92, pos: [720, 210], brief: '带挑高大堂、高级套房与顶层景观酒吧的摩天酒店。' },
        { name: '地下商业街入口', roof: 'modern-roof', mat: 'stone', w: 164, h: 82, pos: [285, 445], brief: '直通地铁站台与百货底层的繁华地下商业通道。' },
        { name: '屋顶花园与写字楼群', roof: 'modern-roof', mat: 'concrete', w: 168, h: 86, pos: [715, 445], brief: '金融商务大厦群与高空绿化露台。' }
      ]
    },
    beach_coast: {
      ground: 'beach_coast',
      buildings: [
        { name: '海水浴场阳光沙滩', roof: 'beach-hut', mat: 'beach', w: 184, h: 90, pos: [275, 225], brief: '遮阳伞林立、浪花轻拍的夏日海水浴场沙滩。' },
        { name: '海之家（海滨小卖部）', roof: 'beach-hut', mat: 'wood', w: 158, h: 84, pos: [715, 225], brief: '卖刨冰、炒面并附带海滩更衣淋浴间的木屋。' },
        { name: '海滨水族馆', roof: 'glass-dome', mat: 'glass', w: 174, h: 90, pos: [285, 450], brief: '拥有巨型展示水槽与海底玻璃隧道的人气水族馆。' },
        { name: '海滨摩天轮公园', roof: 'glass-dome', mat: 'metal', w: 168, h: 88, pos: [715, 450], brief: '傍晚能俯瞰整片无尽大海的摩天轮与木栈道。' }
      ]
    },
    cliff_coast: {
      ground: 'cliff_coast',
      buildings: [
        { name: '海岬白色灯塔', roof: 'modern-roof', mat: 'concrete', w: 156, h: 86, pos: [275, 225], brief: '矗立在礁石悬崖尽头、指引远洋航线的白色灯塔。' },
        { name: '海边悬崖观景台', roof: 'beach-hut', mat: 'deck', w: 168, h: 84, pos: [715, 230], brief: '配有投币望远镜与木护栏的绝佳观海平台。' },
        { name: '沿海公路休息站', roof: 'pitched-roof', mat: 'terracotta', w: 166, h: 84, pos: [495, 455], brief: '沿海弯道旁供旅人歇脚买冷饮的展望休息区。' }
      ]
    },
    marina_port: {
      ground: 'marina_port',
      buildings: [
        { name: '游艇停泊港与栈桥', roof: 'modern-roof', mat: 'glass', w: 176, h: 88, pos: [270, 230], brief: '停满白色游艇与快艇的现代化木制栈桥码头。' },
        { name: '渔港码头与鱼市库房', roof: 'modern-roof', mat: 'metal', w: 170, h: 88, pos: [715, 230], brief: '堆满渔网与塑料鱼箱、海鸥盘旋的热闹渔港。' },
        { name: '防波堤长堤与集装箱仓库', roof: 'modern-roof', mat: 'concrete', w: 184, h: 86, pos: [495, 455], brief: '外侧排满混凝土消波块的港口防波堤与铁皮货仓。' }
      ]
    }
  };

  function detectDistrictPreset(districtLoc) {
    var s = (((districtLoc && districtLoc.name) || '') + ' ' + ((districtLoc && districtLoc.brief) || '')).toLowerCase();
    if (/沙滩|浴场|海边|海滨|阳光海岸|水族馆|摩天轮/.test(s)) return 'beach_coast';
    if (/悬崖|礁石|灯塔|沿海公路/.test(s)) return 'cliff_coast';
    if (/渔港|游艇|港区|码头|防波堤|消波块|航运|群岛/.test(s)) return 'marina_port';
    if (/霓虹|不夜城|暗街|黑市|欢乐街|后巷|夜店|极道/.test(s)) return 'neon_district';
    if (/拱廊|拱顶|老街|商店街/.test(s)) return 'arcade_street';
    if (/写字楼|商圈|购物中心|百货|综合体|中央商业/.test(s)) return 'cbd_towers';
    if (/高架|立交|环线/.test(s)) return 'overpass';
    if (/河川敷|河堤|河畔/.test(s)) return 'riverside';
    if (/一户建|独栋|民宅|和风老宅/.test(s)) return 'detached_homes';
    return null;
  }

  // 渲染第 3 层「建筑图」的差异化街区地貌背景（告别每张片区千篇一律的十字马路）
  function renderDistrictTerrainBackdrop(groundType) {
    var out = [];
    out.push('<g aria-hidden="true">');

    if (groundType === 'beach_coast' || groundType === 'cliff_coast' || groundType === 'marina_port') {
      // 上方大海 + 下方沙滩/悬崖/港口岸线
      out.push('<rect x="44" y="48" width="912" height="162" rx="14" fill="url(#mat-ocean)" opacity="0.88"/>');
      out.push('<path d="M 48 188 Q 260 165 500 185 T 952 178" fill="none" stroke="#EAF8FB" stroke-width="4" opacity="0.72"/>');
      var landMat = groundType === 'beach_coast' ? 'url(#mat-beach)' : (groundType === 'cliff_coast' ? 'url(#mat-cliff)' : 'url(#mat-stone)');
      out.push('<rect x="44" y="196" width="912" height="376" rx="14" fill="' + landMat + '" opacity="0.78" stroke="#C5BBA8" stroke-width="2"/>');
      if (groundType === 'beach_coast') {
        out.push('<rect x="64" y="322" width="872" height="32" rx="4" fill="url(#mat-deck)" stroke="#8E6C48" stroke-width="1.2"/>');
      } else if (groundType === 'marina_port') {
        out.push('<rect x="190" y="110" width="22" height="96" fill="url(#mat-deck)" stroke="#7A5C3D" stroke-width="1"/>');
        out.push('<rect x="690" y="110" width="22" height="96" fill="url(#mat-deck)" stroke="#7A5C3D" stroke-width="1"/>');
      }
      out.push('</g>');
      return out.join('');
    }

    if (groundType === 'riverside' || groundType === 'canal') {
      // 绿坡河川敷 + 斜穿清澈河道 + 跨河铁桥
      out.push('<rect x="50" y="54" width="900" height="512" rx="18" fill="url(#mat-grass)" opacity="0.58" stroke="#B7C4A8" stroke-width="2"/>');
      out.push('<path d="M 52 332 Q 300 288 520 330 T 948 310" fill="none" stroke="url(#mat-water)" stroke-width="64" stroke-linecap="round"/>');
      out.push('<rect x="456" y="278" width="76" height="98" rx="4" fill="url(#mat-asphalt)" stroke="#68727A" stroke-width="2"/>');
      out.push('<line x1="494" y1="284" x2="494" y2="370" stroke="#FAF5EA" stroke-width="1.6" stroke-dasharray="10,8"/>');
      out.push('</g>');
      return out.join('');
    }

    if (groundType === 'neon_district') {
      // 暗街深色湿沥青 + 粉蓝霓虹街角光晕
      out.push('<rect x="50" y="54" width="900" height="512" rx="18" fill="url(#mat-dark-asphalt)" opacity="0.88" stroke="#5A637A" stroke-width="2"/>');
      out.push('<rect x="52" y="302" width="896" height="52" fill="#2E3440" opacity="0.9"/>');
      out.push('<line x1="68" y1="328" x2="932" y2="328" stroke="#E57399" stroke-width="1.6" stroke-dasharray="16,12" opacity="0.72"/>');
      out.push('<circle cx="240" cy="310" r="85" fill="url(#glow-neon-pink)" opacity="0.45"/>');
      out.push('<circle cx="750" cy="310" r="85" fill="url(#glow-cyan)" opacity="0.45"/>');
      out.push('</g>');
      return out.join('');
    }

    if (groundType === 'arcade_street') {
      // 玻璃拱顶商店街（贯穿中央的半透明玻璃拱廊）
      out.push('<rect x="50" y="54" width="900" height="512" rx="18" fill="url(#mat-stone)" opacity="0.62" stroke="#C5BBA8" stroke-width="2"/>');
      out.push('<rect x="70" y="286" width="860" height="86" rx="12" fill="url(#mat-glass)" opacity="0.58" stroke="#6E8E96" stroke-width="2"/>');
      for (var ax = 130; ax < 880; ax += 74) {
        out.push('<line x1="' + ax + '" y1="286" x2="' + ax + '" y2="372" stroke="#FFFFFF" stroke-width="1.6" opacity="0.62"/>');
      }
      out.push('</g>');
      return out.join('');
    }

    if (groundType === 'overpass' || groundType === 'cbd_towers') {
      // 高架路网 / 高层写字楼商圈（双向多车道 + 斑马线）
      out.push('<rect x="50" y="54" width="900" height="512" rx="18" fill="url(#mat-stone)" opacity="0.55" stroke="#B6BDC2" stroke-width="2"/>');
      out.push('<rect x="52" y="294" width="896" height="68" fill="url(#mat-asphalt)" opacity="0.86"/>');
      out.push('<rect x="460" y="56" width="74" height="508" fill="url(#mat-asphalt)" opacity="0.8"/>');
      out.push('<line x1="68" y1="328" x2="932" y2="328" stroke="#F0D88A" stroke-width="2"/>');
      for (var zb = 0; zb < 5; zb++) {
        out.push('<rect x="424" y="' + (302 + zb * 11) + '" width="22" height="6" fill="#FAF6EE" opacity="0.85"/>');
        out.push('<rect x="548" y="' + (302 + zb * 11) + '" width="22" height="6" fill="#FAF6EE" opacity="0.85"/>');
      }
      out.push('</g>');
      return out.join('');
    }

    if (groundType === 'campus') {
      // 大学城校园（左侧绿色操场跑道一角 + 树荫步道）
      out.push('<rect x="50" y="54" width="900" height="512" rx="18" fill="url(#mat-grass)" opacity="0.54" stroke="#B7C4A8" stroke-width="2"/>');
      out.push('<rect x="472" y="56" width="52" height="508" fill="url(#mat-stone)" opacity="0.78"/>');
      out.push('<rect x="52" y="302" width="896" height="48" fill="url(#mat-stone)" opacity="0.78"/>');
      out.push('<rect x="372" y="102" width="76" height="148" rx="36" fill="none" stroke="#C98A74" stroke-width="10" opacity="0.55"/>');
      out.push('</g>');
      return out.join('');
    }

    return null;
  }

  return {
    VERSION: '1.2.0',
    BLUEPRINT_CATALOG: BLUEPRINT_CATALOG,
    DISTRICT_PRESETS: DISTRICT_PRESETS,
    getExtraDefs: getExtraDefs,
    resolveExtraMaterial: resolveExtraMaterial,
    renderExtraRectDetail: renderExtraRectDetail,
    renderExtraCircleDetail: renderExtraCircleDetail,
    matchBlueprintPrecision: matchBlueprintPrecision,
    detectAtmosphereOverlays: detectAtmosphereOverlays,
    buildModularScene: buildModularScene,
    detectDistrictPreset: detectDistrictPreset,
    renderDistrictTerrainBackdrop: renderDistrictTerrainBackdrop
  };
});

}).call(__twMapAssetsScope, __twMapAssetsScope);
export const MapAssets = __twMapAssetsScope.MapAssets;
export default MapAssets;
