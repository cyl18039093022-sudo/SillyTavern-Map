// 由 sync-extension.mjs 从 d:\G写卡\map-core.js 自动同步生成，请勿手工分叉修改
import { MapAssets } from './map-assets.mjs';
const __twMapCoreScope = { MapAssets };
(function (self) {
/**
 * 2D 角色卡地图生成与渲染核心 (MapCore)
 * 零外部依赖，同时兼容本地浏览器双击运行 (window.MapCore)、Node 自动化校验与第二阶段酒馆助手内嵌复用。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.MapCore = factory(root);
  }
})(typeof self !== 'undefined' ? self : this, function (hostRoot) {
  'use strict';

  var SCHEMA_VERSION = 1;
  var _cachedAssets = null;

  function getAssets() {
    if (_cachedAssets) return _cachedAssets;
    if (hostRoot && hostRoot.MapAssets) {
      _cachedAssets = hostRoot.MapAssets;
      return _cachedAssets;
    }
    if (typeof self !== 'undefined' && self && self.MapAssets) {
      _cachedAssets = self.MapAssets;
      return _cachedAssets;
    }
    if (typeof window !== 'undefined' && window && window.MapAssets) {
      _cachedAssets = window.MapAssets;
      return _cachedAssets;
    }
    if (typeof globalThis !== 'undefined' && globalThis && globalThis.MapAssets) {
      _cachedAssets = globalThis.MapAssets;
      return _cachedAssets;
    }
    if (typeof require === 'function') {
      try {
        _cachedAssets = require('./map-assets.js');
        return _cachedAssets;
      } catch (e) { /* MapAssets 可选加载 */ }
    }
    return null;
  }

  // 地形视觉与文字配置（不依赖纯颜色表意，附带明确中文名与矢量符号）
  var TERRAINS = {
    urban:    { label: '聚落街区', fill: '#E8DCC8', stroke: '#8C6D46', accent: '#6E5233' },
    forest:   { label: '林地密林', fill: '#DCE8D6', stroke: '#4E7A51', accent: '#355938' },
    mountain: { label: '山脉岩岭', fill: '#E2E0DC', stroke: '#68645E', accent: '#494641' },
    water:    { label: '水域港湾', fill: '#D6E6EE', stroke: '#3F7691', accent: '#2A556B' },
    plain:    { label: '平原旷野', fill: '#EFE9D1', stroke: '#8E834B', accent: '#665D31' },
    desert:   { label: '荒漠废土', fill: '#F0DFC8', stroke: '#A66E38', accent: '#7D4F22' },
    snow:     { label: '雪原高地', fill: '#E8EEF2', stroke: '#5F798C', accent: '#3F5566' }
  };

  var LOCATION_SCALES = {
    city:     { label: '主城 / 核心区', indoor: false },
    district: { label: '街区 / 坊市',   indoor: false },
    building: { label: '建筑 / 场所',   indoor: true  },
    room:     { label: '室内 / 密室',   indoor: true  },
    outdoor:  { label: '野外 / 险地',   indoor: false }
  };

  var LINK_KINDS = {
    road:    { label: '主干道路', dash: '' },
    path:    { label: '小径通道', dash: '6,5' },
    door:    { label: '门户出入口', dash: '' },
    stairs:  { label: '阶梯升降', dash: '3,4' },
    portal:  { label: '传送秘径', dash: '8,4,2,4' },
    passage: { label: '暗道走廊', dash: '4,4' }
  };

  var SCENE_CATEGORIES = {
    wall:       { label: '墙体边界', fill: '#D8CFC0', stroke: '#5C5346' },
    road:       { label: '步道地面', fill: '#EAE2D3', stroke: '#B8AC99' },
    water:      { label: '水体池沼', fill: '#CFE3EC', stroke: '#4F8299' },
    terrain:    { label: '地貌植被', fill: '#D7E5D0', stroke: '#5B8258' },
    furniture:  { label: '家具陈设', fill: '#DFC9A6', stroke: '#7A5B37' },
    decoration: { label: '地标摆件', fill: '#E6D8C3', stroke: '#876E4C' },
    door:       { label: '出入口',   fill: '#C84B31', stroke: '#7D2918' },
    danger:     { label: '危险机关', fill: '#F2D0CB', stroke: '#B53D2A' },
    magic:      { label: '阵法奇物', fill: '#DFD7EE', stroke: '#685296' }
  };

  // 四套本土化写卡题材词库
  var THEMES = {
    fantasy: {
      name: '西幻冒险',
      worldNames: ['艾尔登边疆', '晨星诸郡', '灰冠大陆', '白银峡湾'],
      regions: [
        { name: '晨曦平原', terrain: 'plain',    brief: '农庄与驿道交错的开阔平原，商队往来频繁，治安相对稳定。' },
        { name: '迷雾林海', terrain: 'forest',   brief: '常年笼罩乳白浓雾的古老森林，深处散落着精灵旧址与猎人木屋。' },
        { name: '灰烬山脉', terrain: 'mountain', brief: '矿脉纵横的险峻山岭，矮人旧矿道与山巅哨塔扼守着南北关隘。' },
        { name: '碎星海湾', terrain: 'water',    brief: '礁石密布的天然良港，渔村、灯塔与走私船坞沿着海岸线铺开。' },
        { name: '凛冬高地', terrain: 'snow',     brief: '寒风呼啸的北方冻土，只有石砌堡垒与耐寒游牧营地在此驻留。' },
        { name: '赤砂古峡', terrain: 'desert',   brief: '风蚀岩柱林立的红砂峡谷，商旅驼队沿着地下水井缓缓前行。' },
        { name: '王冠城郊', terrain: 'urban',    brief: '高墙环绕的王都外城与手工作坊区，卫兵巡逻严密、市集繁盛。' },
        { name: '静水泽地', terrain: 'water',    brief: '芦苇与石桥纵横的浅水沼泽，隐居药师与旧时代遗迹藏身雾中。' }
      ],
      places: [
        { name: '白鹿旅店',   scale: 'building', terrain: 'urban',    brief: '炉火彻夜不熄的双层木石旅店，一楼供应麦酒与热汤，是打听传闻的首选落脚点。' },
        { name: '钟楼集市',   scale: 'district', terrain: 'urban',    brief: '围绕古钟楼铺开的露天集市，铁匠摊、草药铺与佣兵告示板挤满街道。' },
        { name: '苔痕哨塔',   scale: 'building', terrain: 'plain',    brief: '立在高坡上的石砌瞭望塔，可俯瞰整条驿道，塔底存有应急干粮与箭矢。' },
        { name: '低语林间空地', scale: 'outdoor', terrain: 'forest',  brief: '古树环抱的寂静林中空地，中央立着半截风化碑石，夜晚常有萤火聚集。' },
        { name: '废弃银矿洞', scale: 'room',     terrain: 'mountain', brief: '木梁半塌的旧矿坑入口，铁轨延伸进幽暗深处，隐约能听见滴水回声。' },
        { name: '潮汐灯塔',   scale: 'building', terrain: 'water',    brief: '矗立在海角岩壁上的白色灯塔，螺旋石阶直通顶层透镜室。' },
        { name: '风车磨坊',   scale: 'building', terrain: 'plain',    brief: '溪流旁的木翼磨坊，堆满麦袋的仓房后藏着通往河滩的小门。' },
        { name: '古神残殿',   scale: 'room',     terrain: 'forest',   brief: '藤蔓缠绕的石柱大厅，穹顶坍塌了一角，月光直照在干涸的祭坛上。' },
        { name: '铁砧堡垒',   scale: 'city',     terrain: 'mountain', brief: '依山凿建的边防要塞，厚重吊桥与瓮城把守着通往内陆的咽喉。' },
        { name: '雾港栈桥',   scale: 'district', terrain: 'water',    brief: '木桩支起的长长码头，停靠着远洋帆船与舢板，空气里满是咸腥海风。' }
      ],
      roadLabels: ['王家石板道', '林间猎径', '溪谷木桥', '山脊商道', '石阶暗门', '旧矿栈道'],
      indoorProps: ['橡木长桌', '石砌壁炉', '悬赏告示板', '储物木箱', '螺旋木阶', '药剂货架'],
      outdoorProps: ['风化路碑', '篝火营迹', '古树树冠', '溪流浅滩', '瞭望木台', '碎石矮墙'],
      defaultCompanion: '艾琳'
    },
    xianxia: {
      name: '修仙九州',
      worldNames: ['太虚云州', '沧澜仙域', '九曜灵境', '东华山海'],
      regions: [
        { name: '青云灵脉', terrain: 'mountain', brief: '云海翻涌的群峰灵脉，仙门主峰与外门坊市依山势层层排开。' },
        { name: '丹霞药谷', terrain: 'forest',   brief: '地火温润的幽深山谷，遍植灵草奇花，常有丹修在此闭关采药。' },
        { name: '沧溟剑泽', terrain: 'water',    brief: '烟波浩渺的大泽水乡，残剑孤岛星罗棋布，水雾中暗藏古剑意。' },
        { name: '坠星荒原', terrain: 'desert',   brief: '上古天星坠落留下的赤砂旷野，夜间常现罡风与古修遗迹残影。' },
        { name: '寒魄雪岭', terrain: 'snow',     brief: '终年积雪的极北冰峰，冰窟深处孕育寒玉，罕有凡人足迹。' },
        { name: '天工仙城', terrain: 'urban',    brief: '万商云集的浮空灵石大城，炼器阁、拍卖行与传送阵台日夜不息。' },
        { name: '碧落竹海', terrain: 'forest',   brief: '绵延百里的灵竹山海，阵法迷雾重重，隐修世家多结庐于此。' },
        { name: '赤焰火山带', terrain: 'mountain', brief: '地脉火煞喷涌的熔岩群峰，是炼器大师锻造法宝的绝佳秘地。' }
      ],
      places: [
        { name: '迎仙坊市', scale: 'district', terrain: 'urban',    brief: '山门脚下的热闹散修坊市，符箓摊、茶肆与拍卖阁鳞次栉比。' },
        { name: '太和议事殿', scale: 'building', terrain: 'mountain', brief: '飞檐斗拱的白玉主殿，殿前广场铺设青云石，供门人晨课与议事。' },
        { name: '百草丹房', scale: 'room',     terrain: 'forest',   brief: '药香氤氲的石室丹房，引地火入青铜丹炉，四壁玉格摆满丹瓶。' },
        { name: '听涛竹舍', scale: 'building', terrain: 'forest',   brief: '翠竹掩映的清幽小院，院外溪涧潺潺，设有一座静心石亭。' },
        { name: '藏剑石窟', scale: 'room',     terrain: 'mountain', brief: '峭壁半腰开凿的幽深石洞，岩壁上留有历代剑修试剑的刻痕。' },
        { name: '云渡飞舟台', scale: 'outdoor', terrain: 'plain',   brief: '悬于崖畔的巨石平台，刻有定风阵纹，供往来灵舟停泊装卸。' },
        { name: '芦花渡口', scale: 'outdoor',  terrain: 'water',    brief: '大泽边缘的浅水乌篷船渡，老渔翁常在此摆渡过往修士。' },
        { name: '残星古坛', scale: 'outdoor',  terrain: 'desert',   brief: '半掩在赤砂中的八角石坛，阵纹残缺，满月之夜偶有灵光闪烁。' },
        { name: '寒玉冰洞', scale: 'room',     terrain: 'snow',     brief: '寒气刺骨的天然冰晶溶洞，洞心有一眼不冻灵泉。' }
      ],
      roadLabels: ['青石山阶', '御剑灵道', '铁索云桥', '林间灵径', '传送阵台', '水泽栈道'],
      indoorProps: ['紫铜炼丹炉', '聚灵阵眼', '玉简书架', '打坐蒲团', '檀木香案', '青石剑架'],
      outdoorProps: ['镇山石碑', '灵泉水眼', '古松盘石', '护山阵旗', '石桌石凳', '悬崖栈栏'],
      defaultCompanion: '苏清寒'
    },
    modern: {
      name: '现代都市',
      worldNames: ['临海新城区', '云川都市圈', '江城中心区', '南湾生活圈'],
      regions: [
        { name: '旧城商业街区', terrain: 'urban',  brief: '骑楼老街与现代商场交织的繁华片区，烟火气十足，巷弄四通八达。' },
        { name: '滨江科教园',   terrain: 'water',  brief: '沿江修建的大学城与创客园区，步道宽敞，夜晚江风清爽。' },
        { name: '半山林荫社区', terrain: 'forest', brief: '依山坡而建的安静住宅与公园片区，绿树成荫，视野开阔。' },
        { name: '北站交通枢纽', terrain: 'plain',  brief: '地铁与城际列车交汇的繁忙门户，周边遍布快捷酒店与24小时餐饮。' },
        { name: '南湾金融港',   terrain: 'urban',  brief: '玻璃幕墙林立的摩天商务区，空中连廊连接写字楼与地下商业街。' },
        { name: '东郊文创园',   terrain: 'plain',  brief: '老红砖厂房改造的艺术街区，独立书店、画廊与小剧场扎堆。' },
        { name: '月牙海滨带',   terrain: 'water',  brief: '沿着细沙滩铺开的海岸公路与栈桥，黄昏时分游人络绎不绝。' },
        { name: '云顶植物园',   terrain: 'forest', brief: '环绕城市北麓的大型生态林区与玻璃温室，适合徒步与躲清静。' }
      ],
      places: [
        { name: '转角焙香咖啡馆', scale: 'building', terrain: 'urban',  brief: '落地窗正对街口的暖光咖啡馆，二楼靠窗卡座安静私密，适合等人与谈事。' },
        { name: '钟鼓巷夜市',     scale: 'district', terrain: 'urban',  brief: '傍晚亮灯的美食步行巷，烤串香气与霓虹灯牌混在一起，人流密集。' },
        { name: '江畔观景步道',   scale: 'outdoor',  terrain: 'water',  brief: '紧贴防洪堤的木质亲水平台，能远眺跨江大桥与对岸灯火。' },
        { name: '梧桐公寓302室',  scale: 'room',     terrain: 'urban',  brief: '采光良好的两居室公寓，开放式厨房连着小阳台，书桌正对林荫道。' },
        { name: '市立图书馆阅览厅', scale: 'building', terrain: 'urban', brief: '挑高明亮的安静场馆，成排木质书架间设有带台灯的自习长桌。' },
        { name: '山顶天文观景台', scale: 'outdoor',  terrain: 'forest', brief: '公园最高处的圆形露台，配有投币望远镜与长椅，夜间能俯瞰全城。' },
        { name: '中央地铁换乘厅', scale: 'building', terrain: 'plain',  brief: '多条线路交汇的地下大厅，便利店、储物柜与闸机口井然有序。' },
        { name: '24小时便利店',   scale: 'room',     terrain: 'urban',  brief: '深夜依然亮着白光的街角便利店，窗边有一排高脚凳与关东煮热锅。' }
      ],
      roadLabels: ['主干林荫道', '地铁换乘线', '跨街人行天桥', '老巷石板路', '沿江骑行道', '公寓电梯'],
      indoorProps: ['靠窗双人卡座', '手冲吧台', '自助储物柜', '书架隔断', '落地绿植', '收银台'],
      outdoorProps: ['公交站牌', '街角路灯', '露天休息椅', '花坛树池', '自动售货机', '斑马线口'],
      defaultCompanion: '林夏'
    },
    cyber: {
      name: '赛博废土',
      worldNames: ['第七环霓虹城', '锈带穹顶区', '新巴别港', '灰塔下城'],
      regions: [
        { name: '霓虹下城区', terrain: 'urban',    brief: '全息广告牌遮天蔽日的拥挤街谷，黑市诊所与面馆紧挨在酸雨屋檐下。' },
        { name: '锈铁废墟带', terrain: 'desert',   brief: '旧时代重工厂坍塌后的钢铁荒原，拾荒者营地散布在冷却塔阴影里。' },
        { name: '企业天际区', terrain: 'plain',    brief: '洁净森严的浮空连廊与摩天大楼群，出入皆需身份识别与安检无人机核验。' },
        { name: '船坞排污港', terrain: 'water',    brief: '停满改装货驳的暗黑水道，走私快艇常借着工业蒸汽掩护进出。' },
        { name: '磁轨中转环', terrain: 'urban',    brief: '多层立交与高速货运磁轨交错的交通枢纽，帮派与安保在此划界而治。' },
        { name: '穹顶农业区', terrain: 'forest',   brief: '巨大玻璃穹顶覆盖的水培作物区，由自动化农机与武装守卫看管。' },
        { name: '灰岩矿坑带', terrain: 'mountain', brief: '城外深达百米的露天矿区，履带钻机轰鸣，也是逃亡者的天然藏身处。' },
        { name: '冷冻数据坞', terrain: 'snow',     brief: '深埋在低温冷却液管网下的超算中心，空气里弥漫着刺骨白雾。' }
      ],
      places: [
        { name: '断路器地下酒吧', scale: 'room',     terrain: 'urban',  brief: '藏在洗衣店地下室的隔音酒吧，合成酒水便宜，卡座配有防窃听干扰器。' },
        { name: '老维克义体诊所', scale: 'room',     terrain: 'urban',  brief: '消毒水混着机油味的地下手术室，二手义体零件挂满金属网格墙。' },
        { name: '九号货运升降台', scale: 'outdoor',  terrain: 'plain',  brief: '连接下城区与高架平台的巨型液压升降机，四周布满监控探头。' },
        { name: '黑客安全屋',     scale: 'room',     terrain: 'urban',  brief: '拉满防辐射铝箔窗帘的隐蔽房间，三联屏服务器散热扇嗡嗡作响。' },
        { name: '三号冷却塔营地', scale: 'outdoor',  terrain: 'desert', brief: '拾荒者用集装箱围出的环形据点，中央燃着金属油桶火堆。' },
        { name: '天际全息广场',   scale: 'district', terrain: 'plain',  brief: '企业大厦底层的悬浮玻璃广场，巨型锦鲤全息投影在半空游弋。' },
        { name: '暗渠接驳码头',   scale: 'outdoor',  terrain: 'water',  brief: '深入地下的混凝土水闸码头，铁梯通向上方街巷的检修井盖。' },
        { name: '废弃自动机库',   scale: 'building', terrain: 'desert', brief: '停着半拆解装甲车的旧机库，备用发电机仍能勉强点亮应急红灯。' }
      ],
      roadLabels: ['高架磁轨线', '地下检修暗渠', '货运升降梯', '霓虹后巷', '防爆隔离门', '加密通行廊'],
      indoorProps: ['三联全息终端', '义体手术椅', '金属服务器柜', '防窃听卡座', '合成饮品吧台', '武器储藏柜'],
      outdoorProps: ['全息广告柱', '油桶篝火', '安检闸机', '集装箱掩体', '排风散热井', '无人机巡逻桩'],
      defaultCompanion: '零号'
    }
  };

  // --- 基础工具与确定性随机数 ---

  function hashSeed(seedInput) {
    var str = String(seedInput == null || seedInput === '' ? 'tavern-map-2026' : seedInput);
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createRng(seedInput) {
    var a = hashSeed(seedInput) || 123456789;
    return function () {
      var t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function pickOne(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffle(rng, list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function dist(a, b) {
    var dx = a[0] - b[0];
    var dy = a[1] - b[1];
    return Math.sqrt(dx * dx + dy * dy);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function escapeXml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // 检查两条线段 AB 与 CD 是否相交（用于避免地图连线大交叉）
  function segmentsIntersect(a, b, c, d) {
    function ccw(p1, p2, p3) {
      return (p3[1] - p1[1]) * (p2[0] - p1[0]) > (p2[1] - p1[1]) * (p3[0] - p1[0]);
    }
    return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
  }

  // 计算点 P 到线段 AB 的最短距离（防止路线紧贴或穿过无关节点圆盘）
  function pointToSegmentDist(p, a, b) {
    var l2 = (b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]);
    if (l2 === 0) return dist(p, a);
    var t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l2;
    t = clamp(t, 0, 1);
    return dist(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
  }

  // 生成均匀不重叠且拒绝三点共线的二维坐标点
  function placePoints(rng, count, bounds, minDist) {
    var points = [];
    var xMin = bounds[0], yMin = bounds[1], xMax = bounds[2], yMax = bounds[3];
    var w = xMax - xMin, h = yMax - yMin;

    if (count === 2) {
      var flip = rng() < 0.5 ? 1 : -1;
      return shuffle(rng, [
        [Math.round(xMin + w * (0.24 + rng() * 0.08)), Math.round(yMin + h * (0.5 - flip * 0.14))],
        [Math.round(xMin + w * (0.68 + rng() * 0.08)), Math.round(yMin + h * (0.5 + flip * 0.14))]
      ]);
    }
    if (count === 3) {
      var apexTop = rng() < 0.5;
      var tri = apexTop
        ? [
            [Math.round(xMin + w * (0.46 + rng() * 0.08)), Math.round(yMin + h * (0.14 + rng() * 0.08))],
            [Math.round(xMin + w * (0.16 + rng() * 0.09)), Math.round(yMin + h * (0.74 + rng() * 0.1))],
            [Math.round(xMin + w * (0.75 + rng() * 0.09)), Math.round(yMin + h * (0.72 + rng() * 0.1))]
          ]
        : [
            [Math.round(xMin + w * (0.16 + rng() * 0.09)), Math.round(yMin + h * (0.18 + rng() * 0.1))],
            [Math.round(xMin + w * (0.75 + rng() * 0.09)), Math.round(yMin + h * (0.2 + rng() * 0.1))],
            [Math.round(xMin + w * (0.46 + rng() * 0.08)), Math.round(yMin + h * (0.78 + rng() * 0.08))]
          ];
      return shuffle(rng, tri);
    }

    // 4 个及以上节点使用固定至少 2 行的交错网格抖动，避免排成单横排直线
    var rows = count <= 4 ? 2 : Math.max(2, Math.round(Math.sqrt(count)));
    var cols = Math.ceil(count / rows);
    var cellW = w / Math.max(1, cols);
    var cellH = h / Math.max(1, rows);
    var slots = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var staggerX = (r % 2 === 1 && cols > 1) ? 0.08 : -0.04;
        slots.push([
          Math.round(clamp(xMin + cellW * (c + 0.26 + staggerX + rng() * 0.44), xMin, xMax)),
          Math.round(clamp(yMin + cellH * (r + 0.24 + rng() * 0.48), yMin, yMax))
        ]);
      }
    }
    slots = shuffle(rng, slots);

    for (var i = 0; i < slots.length && points.length < count; i++) {
      var candidate = slots[i];
      var ok = true;
      for (var j = 0; j < points.length; j++) {
        if (dist(candidate, points[j]) < minDist * 0.85) {
          ok = false;
          break;
        }
      }
      if (ok) points.push(candidate);
    }

    var attempts = 0;
    var currentMin = minDist;
    while (points.length < count && attempts < 400) {
      attempts++;
      if (attempts % 100 === 0) currentMin *= 0.85;
      var pt = [
        randInt(rng, xMin, xMax),
        randInt(rng, yMin, yMax)
      ];
      var valid = true;
      for (var k = 0; k < points.length; k++) {
        if (dist(pt, points[k]) < currentMin) {
          valid = false;
          break;
        }
      }
      if (valid) points.push(pt);
    }
    return points;
  }

  // 构建保证 100% 连通且无交叉乱线的平面路线网（最小生成树 + 少量短环路）
  function buildPlanarLinks(rng, nodes, extraEdgesMax) {
    var n = nodes.length;
    if (n <= 1) return [];

    var inTree = { 0: true };
    var treeCount = 1;
    var pairs = [];
    var usedKey = {};

    while (treeCount < n) {
      var bestU = -1, bestV = -1, bestD = Infinity;
      for (var u = 0; u < n; u++) {
        if (!inTree[u]) continue;
        for (var v = 0; v < n; v++) {
          if (inTree[v]) continue;
          var d = dist(nodes[u].position, nodes[v].position);
          if (d < bestD) {
            bestD = d;
            bestU = u;
            bestV = v;
          }
        }
      }
      if (bestU === -1) break;
      inTree[bestV] = true;
      treeCount++;
      var k1 = Math.min(bestU, bestV) + ':' + Math.max(bestU, bestV);
      usedKey[k1] = true;
      pairs.push([bestU, bestV]);
    }

    // 收集所有未连接的短距离候选边，不与既有边相交时加入，形成有探索选择的小环路
    var candidates = [];
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) {
        var key = i + ':' + j;
        if (usedKey[key]) continue;
        candidates.push({ u: i, v: j, d: dist(nodes[i].position, nodes[j].position) });
      }
    }
    candidates.sort(function (a, b) { return a.d - b.d; });

    var addedExtra = 0;
    for (var c = 0; c < candidates.length && addedExtra < extraEdgesMax; c++) {
      var cand = candidates[c];
      var pA = nodes[cand.u].position;
      var pB = nodes[cand.v].position;
      var crosses = false;
      for (var e = 0; e < pairs.length; e++) {
        var exU = pairs[e][0], exV = pairs[e][1];
        if (exU === cand.u || exU === cand.v || exV === cand.u || exV === cand.v) continue;
        if (segmentsIntersect(pA, pB, nodes[exU].position, nodes[exV].position)) {
          crosses = true;
          break;
        }
      }
      if (!crosses) {
        // 额外检查候选连线是否擦过第三个节点圆盘，避免连线穿过其他节点背后
        for (var m = 0; m < n; m++) {
          if (m === cand.u || m === cand.v) continue;
          if (pointToSegmentDist(nodes[m].position, pA, pB) < 78) {
            crosses = true;
            break;
          }
        }
      }
      if (!crosses && rng() < 0.78) {
        pairs.push([cand.u, cand.v]);
        addedExtra++;
      }
    }
    return pairs;
  }

  // 11 套基础 2D 建筑俯视场景蓝图（与 MapAssets 49+ 套模块化蓝图自动融合）
  var SCENE_BLUEPRINTS = {
    campus:         { label: '校园 / 大学城' },
    residential:    { label: '住宅街区 / 公寓' },
    station:        { label: '车站 / 商业枢纽' },
    canal:          { label: '运河水街 / 旧街区' },
    harbor:         { label: '港区 / 海岸离岛' },
    hq_indoor:      { label: '特灾局 / 机构总部室内' },
    oldtown_shrine: { label: '古都街区 / 幽静社林' },
    industrial_obs: { label: '高山观测站 / 重工区' },
    onsen:          { label: '天然温泉乡' },
    wild_danger:    { label: '野外险境（森/雪/海）' },
    indoor_room:    { label: '室内场所（旅店/房间）' }
  };

  function getBlueprintInfo(bpId) {
    if (!bpId) return null;
    if (SCENE_BLUEPRINTS[bpId]) return SCENE_BLUEPRINTS[bpId];
    var assets = getAssets();
    if (assets && Array.isArray(assets.BLUEPRINT_CATALOG)) {
      for (var i = 0; i < assets.BLUEPRINT_CATALOG.length; i++) {
        if (assets.BLUEPRINT_CATALOG[i].id === bpId) {
          return { label: assets.BLUEPRINT_CATALOG[i].label };
        }
      }
    }
    return null;
  }

  function hasModularBlueprint(bpId) {
    if (!bpId) return false;
    var assets = getAssets();
    if (!assets || !Array.isArray(assets.BLUEPRINT_CATALOG)) return false;
    for (var i = 0; i < assets.BLUEPRINT_CATALOG.length; i++) {
      if (assets.BLUEPRINT_CATALOG[i].id === bpId) return true;
    }
    return false;
  }

  function matchBlueprintText(text) {
    if (!text) return null;
    if (/大学|学校|学院|校园|学园/.test(text)) return 'campus';
    if (/特灾局|总部|指挥|行政|机关|基地大堂/.test(text)) return 'hq_indoor';
    if (/温泉|汤池/.test(text)) return 'onsen';
    if (/观测站|重工|能源|矿坑|机库|工厂/.test(text)) return 'industrial_obs';
    if (/南港|港区|港口|码头|船坞|防波堤|灯塔|海湾|离岛/.test(text) && !/未探明|神秘岛/.test(text)) return 'harbor';
    if (/旧街|下町|运河|水街|铁桥|城东/.test(text)) return 'canal';
    if (/古都|古建筑|石板街|社林|神社|宗门|议事殿|残殿/.test(text)) return 'oldtown_shrine';
    if (/住宅|公寓|社区|小区|浅草/.test(text)) return 'residential';
    if (/车站|新干线|地铁|快线|轻轨|高铁|火车|线站|月台|换乘|商业区|集市|广场/.test(text)) return 'station';
    if (/险境|冰谷|雪山|原始森林|林间|神秘岛|荒原|裂隙|洞/.test(text)) return 'wild_danger';
    return null;
  }

  function detectSceneBlueprint(location) {
    // 优先按地点名称精准匹配，避免简介里提到“往返大学城/接入新干线”造成误判
    var byName = matchBlueprintText((location && location.name) || '');
    if (byName) return byName;
    var byBrief = matchBlueprintText((location && location.brief) || '');
    if (byBrief) return byBrief;
    if (location && location.scale === 'outdoor') return 'wild_danger';
    var scInfo = LOCATION_SCALES[location.scale] || LOCATION_SCALES.building;
    return scInfo.indoor ? 'indoor_room' : 'residential';
  }

  // 按 Atlas 中的真实方位角为场景分配东/南/西/北四向出入口锚点
  function pickDirectionalDoors(location, mapData, neighbors, isIndoor) {
    var slots = isIndoor
      ? {
          south: { x: 332, y: 454, w: 136, h: 30 },
          north: { x: 332, y: 36,  w: 136, h: 30 },
          west:  { x: 24,  y: 238, w: 132, h: 30 },
          east:  { x: 644, y: 238, w: 132, h: 30 }
        }
      : {
          south: { x: 326, y: 452, w: 148, h: 30 },
          north: { x: 326, y: 44,  w: 148, h: 30 },
          west:  { x: 36,  y: 244, w: 138, h: 30 },
          east:  { x: 626, y: 244, w: 138, h: 30 }
        };
    var fallbackOrder = ['south', 'east', 'west', 'north'];
    var used = {};
    var doors = [];

    for (var i = 0; i < Math.min(neighbors.length, 4); i++) {
      var nb = neighbors[i];
      var preferred = null;
      var srcPos = location.position;
      var dstPos = nb.target.position;
      // 跨区连接时使用所属地区的相对方位
      if (location.parent && nb.target.parent && location.parent !== nb.target.parent) {
        var srcReg = findLocation(mapData, location.parent);
        var dstReg = findLocation(mapData, nb.target.parent);
        if (srcReg && dstReg && srcReg.position && dstReg.position) {
          srcPos = srcReg.position;
          dstPos = dstReg.position;
        }
      }
      if (srcPos && dstPos) {
        var dx = dstPos[0] - srcPos[0];
        var dy = dstPos[1] - srcPos[1];
        if (Math.abs(dx) >= Math.abs(dy)) {
          preferred = dx >= 0 ? 'east' : 'west';
        } else {
          preferred = dy >= 0 ? 'south' : 'north';
        }
      }
      var chosen = (preferred && !used[preferred]) ? preferred : null;
      if (!chosen) {
        for (var f = 0; f < fallbackOrder.length; f++) {
          if (!used[fallbackOrder[f]]) {
            chosen = fallbackOrder[f];
            break;
          }
        }
      }
      used[chosen] = true;
      var anchor = slots[chosen];
      doors.push({
        side: chosen,
        geometry: { x: anchor.x, y: anchor.y, w: anchor.w, h: anchor.h },
        label: '通往 ' + nb.target.name,
        targetLocationKey: nb.target.key
      });
    }
    return doors;
  }

  // 为单个地点生成建筑俯视 2D 平面场景 (MapScene，融合基础 11 套 + MapAssets 49 套模块化蓝图与氛围叠层)
  function generateSceneForLocation(location, mapData, seedSuffix, forcedBlueprintId) {
    var themeKey = (mapData && mapData.meta && mapData.meta.theme) || 'fantasy';
    var theme = THEMES[themeKey] || THEMES.fantasy;
    var assets = getAssets();
    var legacyBp = detectSceneBlueprint(location);
    var bpId = null;
    var modularOverlays = [];
    var useModular = false;

    if (forcedBlueprintId === 'indoor_room') {
      bpId = 'indoor_room';
    } else if (forcedBlueprintId && hasModularBlueprint(forcedBlueprintId)) {
      bpId = forcedBlueprintId;
      useModular = true;
      if (assets && typeof assets.detectAtmosphereOverlays === 'function') {
        modularOverlays = assets.detectAtmosphereOverlays(((location && location.name) || '') + ' ' + ((location && location.brief) || ''));
      }
    } else if (forcedBlueprintId && SCENE_BLUEPRINTS[forcedBlueprintId]) {
      bpId = forcedBlueprintId;
    } else if (assets && typeof assets.matchBlueprintPrecision === 'function') {
      var precision = assets.matchBlueprintPrecision(location, forcedBlueprintId || '');
      modularOverlays = precision.overlays || [];
      var isMacroDistrict = location && location.scale === 'district' && legacyBp !== 'indoor_room';
      if (precision.blueprintId && (
        precision.score >= 75 ||
        (!isMacroDistrict && precision.score >= 40) ||
        (legacyBp === 'indoor_room' && precision.score >= 14)
      )) {
        bpId = precision.blueprintId;
        useModular = true;
      } else {
        bpId = legacyBp;
      }
    } else {
      bpId = legacyBp;
    }

    var baseSeed = ((mapData && mapData.meta && mapData.meta.seed) || 'seed') + ':' + location.key + ':' + bpId + ':' + (seedSuffix || '0');
    var rng = createRng(baseSeed);

    var elements = [];
    var elIdx = 1;
    function nextId(prefix) {
      return location.key + '_' + prefix + '_' + (elIdx++);
    }
    function pushEl(obj) {
      obj.id = nextId(obj.prefix || obj.category || 'el');
      delete obj.prefix;
      elements.push(obj);
    }

    var isIndoor = (bpId === 'hq_indoor' || bpId === 'indoor_room');
    var mood = 'daylight';
    var actorSpawn = [400, 265];

    if (useModular && assets && typeof assets.buildModularScene === 'function') {
      var mod = assets.buildModularScene(location, bpId, modularOverlays);
      if (mod) {
        isIndoor = !!mod.indoor;
        mood = mod.mood || 'warm';
        var zList = mod.zones || [];
        for (var zi = 0; zi < zList.length; zi++) {
          var zn = zList[zi];
          elements.push({
            id: zn.id || nextId('zone'),
            category: (zn.material === 'ocean' || zn.material === 'water') ? 'water' : 'terrain',
            shape: zn.shape || 'rect',
            material: zn.material || 'wood',
            locked: true,
            geometry: zn.geometry,
            label: ''
          });
        }
        if (mod.indoor && mod.room) {
          var rm = mod.room;
          var doorL = Math.round(rm.x + rm.w / 2 - 54);
          var doorR = Math.round(rm.x + rm.w / 2 + 54);
          pushEl({
            prefix: 'wall',
            category: 'wall',
            shape: 'path',
            closed: false,
            strokeWidth: 10,
            locked: true,
            geometry: {
              points: [
                [doorL, rm.y + rm.h],
                [rm.x, rm.y + rm.h],
                [rm.x, rm.y],
                [rm.x + rm.w, rm.y],
                [rm.x + rm.w, rm.y + rm.h],
                [doorR, rm.y + rm.h]
              ]
            },
            label: ''
          });
          pushEl({
            prefix: 'ds',
            category: 'decoration',
            shape: 'rect',
            detail: 'door-swing',
            geometry: { x: doorL + 4, y: rm.y + rm.h - 28, w: 28, h: 28 },
            label: ''
          });
        }
        var mEls = mod.elements || [];
        for (var mi = 0; mi < mEls.length; mi++) {
          elements.push(mEls[mi]);
        }
        actorSpawn = isIndoor ? [400, 386] : [400, 412];
      } else {
        useModular = false;
      }
    }

    if (useModular) {
      // 已由模块化蓝图引擎装配完成，直接进入下方统一出入口布置
    } else if (bpId === 'campus') {
      // 大学城 / 校园：绿茵草地 + 林荫主轴与斑马线 + 椭圆红白跑道操场 + U形教学主楼(现代天窗) + 图书馆 + 礼堂 + 多层受光树冠 + 路灯
      pushEl({ prefix: 'ground', category: 'terrain', shape: 'rect', material: 'grass', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
      pushEl({ prefix: 'plaza_bg', category: 'terrain', shape: 'rect', material: 'stone', locked: true, geometry: { x: 280, y: 228, w: 185, h: 98 }, label: '' });
      pushEl({ prefix: 'road1', category: 'road', shape: 'path', material: 'stone', closed: false, strokeWidth: 42, locked: true, geometry: { points: [[38, 274], [762, 274]] }, label: '' });
      pushEl({ prefix: 'road2', category: 'road', shape: 'path', material: 'stone', closed: false, strokeWidth: 36, locked: true, geometry: { points: [[372, 46], [372, 474]] }, label: '' });
      pushEl({ prefix: 'cw1', category: 'road', shape: 'rect', detail: 'crosswalk', locked: true, geometry: { x: 356, y: 318, w: 32, h: 16 }, label: '' });
      pushEl({ prefix: 'cw2', category: 'road', shape: 'rect', detail: 'crosswalk', locked: true, geometry: { x: 426, y: 256, w: 16, h: 36 }, label: '' });
      pushEl({ prefix: 'track', category: 'terrain', shape: 'rect', material: 'track', detail: 'track-field', geometry: { x: 452, y: 74, w: 282, h: 166 }, label: '田径操场' });
      pushEl({ prefix: 'teach1', category: 'wall', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 74, y: 72, w: 252, h: 72 }, label: '综合教学主楼' });
      pushEl({ prefix: 'teach2', category: 'wall', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 74, y: 144, w: 74, h: 96 }, label: '理化实验楼' });
      pushEl({ prefix: 'courtyard', category: 'terrain', shape: 'rect', material: 'sand', locked: true, geometry: { x: 158, y: 154, w: 156, h: 80 }, label: '' });
      pushEl({ prefix: 'fountain', category: 'water', shape: 'circle', material: 'stone', detail: 'fountain-pool', geometry: { x: 236, y: 194, r: 22 }, label: '' });
      pushEl({ prefix: 'lib', category: 'furniture', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 88, y: 332, w: 222, h: 112 }, label: '校园图书馆' });
      pushEl({ prefix: 'hall', category: 'decoration', shape: 'rect', material: 'terracotta', detail: 'pitched-roof', geometry: { x: 468, y: 336, w: 204, h: 98 }, label: '学生活动礼堂' });
      pushEl({ prefix: 'stairs', category: 'decoration', shape: 'rect', material: 'stone', detail: 'stairs', geometry: { x: 316, y: 362, w: 26, h: 48 }, label: '' });
      // 行道树冠与暖光路灯
      pushEl({ prefix: 't1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 336, y: 164, r: 24 }, label: '' });
      pushEl({ prefix: 't2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 336, y: 214, r: 20 }, label: '' });
      pushEl({ prefix: 't3', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 710, y: 368, r: 28 }, label: '' });
      pushEl({ prefix: 't4', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 694, y: 422, r: 24 }, label: '' });
      pushEl({ prefix: 't5', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 424, y: 102, r: 22 }, label: '' });
      pushEl({ prefix: 'lamp1', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 344, y: 246, r: 6 }, label: '' });
      pushEl({ prefix: 'lamp2', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 404, y: 304, r: 6 }, label: '' });
      actorSpawn = [372, 274];

    } else if (bpId === 'residential') {
      // 住宅街区 / 公寓202：柏油十字斜坡街 + 斑马线 + 带室内微缩隔间感的公寓主楼 + 日式坡顶民居群 + 绿荫小公园 + 便利店 + 路灯树影
      var aptMatch = (location.name || '').match(/公寓\d+|[\u4e00-\u9fa5]{1,4}公寓/);
      var aptLabel = aptMatch ? (aptMatch[0] + ' 所在栋') : '住宅公寓主楼';
      pushEl({ prefix: 'ground', category: 'terrain', shape: 'rect', material: 'tile', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
      pushEl({ prefix: 'road1', category: 'road', shape: 'path', material: 'asphalt', closed: false, strokeWidth: 46, locked: true, geometry: { points: [[34, 270], [766, 270]] }, label: '' });
      pushEl({ prefix: 'road2', category: 'road', shape: 'path', material: 'asphalt', closed: false, strokeWidth: 40, locked: true, geometry: { points: [[422, 44], [422, 476]] }, label: '' });
      pushEl({ prefix: 'cw1', category: 'road', shape: 'rect', detail: 'crosswalk', locked: true, geometry: { x: 378, y: 252, w: 16, h: 36 }, label: '' });
      pushEl({ prefix: 'cw2', category: 'road', shape: 'rect', detail: 'crosswalk', locked: true, geometry: { x: 404, y: 224, w: 36, h: 16 }, label: '' });
      // 主角公寓所在栋（剖面示意：外墙 + 202室床铺书桌沙发微缩家具）
      pushEl({ prefix: 'apt_bg', category: 'wall', shape: 'rect', material: 'wood', geometry: { x: 74, y: 74, w: 286, h: 146 }, label: '' });
      pushEl({ prefix: 'apt_wall', category: 'wall', shape: 'path', closed: false, strokeWidth: 7, locked: true, geometry: { points: [[202, 220], [74, 220], [74, 74], [360, 74], [360, 220], [244, 220]] }, label: '' });
      pushEl({ prefix: 'apt_div', category: 'wall', shape: 'path', closed: false, strokeWidth: 5, locked: true, geometry: { points: [[212, 74], [212, 178]] }, label: '' });
      pushEl({ prefix: 'apt_bed', category: 'furniture', shape: 'rect', material: 'wood', detail: 'bed', geometry: { x: 92, y: 88, w: 72, h: 86 }, label: aptLabel });
      pushEl({ prefix: 'apt_sofa', category: 'furniture', shape: 'rect', material: 'carpet', detail: 'sofa-set', geometry: { x: 230, y: 92, w: 112, h: 84 }, label: '' });
      pushEl({ prefix: 'apt_stair', category: 'decoration', shape: 'rect', material: 'stone', detail: 'stairs', geometry: { x: 168, y: 178, w: 32, h: 36 }, label: '' });
      pushEl({ prefix: 'apt_door', category: 'decoration', shape: 'rect', detail: 'door-swing', geometry: { x: 206, y: 196, w: 24, h: 24 }, label: '' });
      // 右上社区绿荫公园
      pushEl({ prefix: 'park', category: 'terrain', shape: 'rect', material: 'grass', geometry: { x: 472, y: 74, w: 262, h: 148 }, label: '浅草坂绿荫公园' });
      pushEl({ prefix: 'park_sand', category: 'terrain', shape: 'circle', material: 'sand', geometry: { x: 562, y: 152, r: 34 }, label: '' });
      pushEl({ prefix: 'park_pool', category: 'water', shape: 'circle', detail: 'fountain-pool', geometry: { x: 670, y: 168, r: 28 }, label: '' });
      pushEl({ prefix: 'pt1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 506, y: 108, r: 24 }, label: '' });
      pushEl({ prefix: 'pt2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 696, y: 106, r: 26 }, label: '' });
      pushEl({ prefix: 'pt3', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 632, y: 100, r: 20 }, label: '' });
      // 南侧日式坡顶民居与 24H 便利店
      pushEl({ prefix: 'h1', category: 'wall', shape: 'rect', material: 'terracotta', detail: 'pitched-roof', geometry: { x: 76, y: 322, w: 132, h: 112 }, label: '坡道一户建' });
      pushEl({ prefix: 'shop', category: 'decoration', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 232, y: 324, w: 142, h: 102 }, label: '24H 便利店' });
      pushEl({ prefix: 'h2', category: 'wall', shape: 'rect', material: 'wood', detail: 'pitched-roof', geometry: { x: 474, y: 324, w: 118, h: 108 }, label: '木质公寓楼' });
      pushEl({ prefix: 'h3', category: 'wall', shape: 'rect', material: 'terracotta', detail: 'pitched-roof', geometry: { x: 614, y: 324, w: 118, h: 108 }, label: '街角咖啡屋' });
      pushEl({ prefix: 'lamp1', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 392, y: 244, r: 6 }, label: '' });
      pushEl({ prefix: 'lamp2', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 452, y: 298, r: 6 }, label: '' });
      actorSpawn = [422, 270];

    } else if (bpId === 'station') {
      // 车站 / 商业枢纽：新干线双轨与流线型列车 + 高架站台 + 十字商业大道 + 斑马线 + 喷泉广场 + 百货商厦 + 有轨电车站
      pushEl({ prefix: 'ground', category: 'terrain', shape: 'rect', material: 'stone', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
      pushEl({ prefix: 'rail', category: 'road', shape: 'rect', material: 'rail', detail: 'rail-track', locked: true, geometry: { x: 32, y: 74, w: 736, h: 48 }, label: '' });
      pushEl({ prefix: 'plat', category: 'wall', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 118, y: 126, w: 564, h: 52 }, label: '城际新干线高架站台' });
      pushEl({ prefix: 'avenue', category: 'road', shape: 'path', material: 'asphalt', closed: false, strokeWidth: 46, locked: true, geometry: { points: [[400, 182], [400, 476]] }, label: '' });
      pushEl({ prefix: 'cross', category: 'road', shape: 'path', material: 'asphalt', closed: false, strokeWidth: 40, locked: true, geometry: { points: [[34, 298], [766, 298]] }, label: '' });
      pushEl({ prefix: 'cw1', category: 'road', shape: 'rect', detail: 'crosswalk', locked: true, geometry: { x: 382, y: 244, w: 36, h: 16 }, label: '' });
      pushEl({ prefix: 'cw2', category: 'road', shape: 'rect', detail: 'crosswalk', locked: true, geometry: { x: 332, y: 280, w: 16, h: 36 }, label: '' });
      pushEl({ prefix: 'cw3', category: 'road', shape: 'rect', detail: 'crosswalk', locked: true, geometry: { x: 452, y: 280, w: 16, h: 36 }, label: '' });
      pushEl({ prefix: 'plaza', category: 'water', shape: 'circle', material: 'stone', detail: 'fountain-pool', geometry: { x: 400, y: 298, r: 38 }, label: '站前喷泉广场' });
      pushEl({ prefix: 'tram', category: 'decoration', shape: 'rect', material: 'metal', detail: 'modern-roof', geometry: { x: 84, y: 204, w: 230, h: 54 }, label: '沿河有轨电车枢纽' });
      pushEl({ prefix: 'hotel', category: 'wall', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 486, y: 198, w: 244, h: 64 }, label: '商业连廊办公塔' });
      pushEl({ prefix: 'mall1', category: 'furniture', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 78, y: 344, w: 266, h: 108 }, label: '水岸百货商厦' });
      pushEl({ prefix: 'mall2', category: 'furniture', shape: 'rect', material: 'terracotta', detail: 'pitched-roof', geometry: { x: 462, y: 344, w: 266, h: 108 }, label: '霓虹步行商业街' });
      pushEl({ prefix: 't1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 356, y: 214, r: 19 }, label: '' });
      pushEl({ prefix: 't2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 444, y: 214, r: 19 }, label: '' });
      pushEl({ prefix: 'lamp1', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 360, y: 340, r: 6 }, label: '' });
      pushEl({ prefix: 'lamp2', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 440, y: 340, r: 6 }, label: '' });
      actorSpawn = [400, 220];

    } else if (bpId === 'canal') {
      // 城东旧街区 / 运河水街：弯曲青绿运河 + 停泊小舟 + 两座钢桁跨河铁桥 + 错落日式瓦顶下町老屋 + 窄巷 + 沿河暖光灯 + 垂柳树冠
      mood = 'warm';
      pushEl({ prefix: 'ground', category: 'terrain', shape: 'rect', material: 'stone', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
      pushEl({ prefix: 'canal', category: 'water', shape: 'curve', material: 'water', closed: true, locked: true, geometry: { points: [[34, 174], [250, 150], [528, 224], [768, 202], [768, 306], [516, 330], [244, 256], [34, 282]] }, label: '潮汐运河水道' });
      pushEl({ prefix: 'alley1', category: 'road', shape: 'path', material: 'stone', closed: false, strokeWidth: 28, locked: true, geometry: { points: [[224, 48], [224, 474]] }, label: '' });
      pushEl({ prefix: 'alley2', category: 'road', shape: 'path', material: 'stone', closed: false, strokeWidth: 28, locked: true, geometry: { points: [[564, 48], [564, 474]] }, label: '' });
      pushEl({ prefix: 'bridge1', category: 'road', shape: 'rect', material: 'wood', detail: 'bridge', geometry: { x: 194, y: 148, w: 60, h: 118 }, label: '西跨河铁桥' });
      pushEl({ prefix: 'bridge2', category: 'road', shape: 'rect', material: 'wood', detail: 'bridge', geometry: { x: 534, y: 214, w: 60, h: 122 }, label: '东跨河铁桥' });
      pushEl({ prefix: 'boat1', category: 'decoration', shape: 'rect', detail: 'boat', geometry: { x: 356, y: 222, w: 72, h: 24 }, label: '' });
      pushEl({ prefix: 'old1', category: 'wall', shape: 'rect', material: 'terracotta', detail: 'pitched-roof', geometry: { x: 64, y: 68, w: 126, h: 78 }, label: '下町老铺' });
      pushEl({ prefix: 'old2', category: 'furniture', shape: 'rect', material: 'wood', detail: 'pitched-roof', geometry: { x: 266, y: 66, w: 124, h: 70 }, label: '古旧书屋' });
      pushEl({ prefix: 'old3', category: 'furniture', shape: 'rect', material: 'terracotta', detail: 'pitched-roof', geometry: { x: 406, y: 74, w: 122, h: 78 }, label: '老街商店街' });
      pushEl({ prefix: 'old4', category: 'wall', shape: 'rect', material: 'wood', detail: 'shrine-roof', geometry: { x: 608, y: 72, w: 132, h: 102 }, label: '河畔茶屋' });
      pushEl({ prefix: 'old5', category: 'wall', shape: 'rect', material: 'wood', detail: 'pitched-roof', geometry: { x: 64, y: 326, w: 126, h: 118 }, label: '旧式町屋群' });
      pushEl({ prefix: 'old6', category: 'furniture', shape: 'rect', material: 'terracotta', detail: 'pitched-roof', geometry: { x: 268, y: 334, w: 132, h: 104 }, label: '南岸酒肆' });
      pushEl({ prefix: 'old7', category: 'wall', shape: 'rect', material: 'wood', detail: 'pitched-roof', geometry: { x: 414, y: 354, w: 116, h: 86 }, label: '窄巷民居' });
      pushEl({ prefix: 't1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 676, y: 382, r: 28 }, label: '' });
      pushEl({ prefix: 't2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 722, y: 422, r: 22 }, label: '' });
      pushEl({ prefix: 'lamp1', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 258, y: 274, r: 6 }, label: '' });
      pushEl({ prefix: 'lamp2', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 526, y: 344, r: 6 }, label: '' });
      actorSpawn = [224, 304];

    } else if (bpId === 'harbor') {
      // 南港港区 / 海岸港口：波纹青绿海域 + 斜向海岸防波堤 + 双木质栈桥 + 停泊货轮小艇 + 集装箱堆场 + 旧仓库 + 暖光灯塔
      pushEl({ prefix: 'sea', category: 'water', shape: 'rect', material: 'water', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
      pushEl({ prefix: 'land', category: 'terrain', shape: 'path', material: 'stone', closed: true, locked: true, geometry: { points: [[28, 38], [772, 38], [772, 168], [502, 206], [362, 314], [254, 482], [28, 482]] }, label: '' });
      pushEl({ prefix: 'seawall', category: 'wall', shape: 'path', closed: false, strokeWidth: 9, locked: true, geometry: { points: [[768, 168], [502, 206], [362, 314], [254, 478]] }, label: '' });
      pushEl({ prefix: 'pier1', category: 'road', shape: 'rect', material: 'wood', detail: 'pier', geometry: { x: 522, y: 202, w: 42, h: 174 }, label: '一号栈桥码头' });
      pushEl({ prefix: 'pier2', category: 'road', shape: 'rect', material: 'wood', detail: 'pier', geometry: { x: 354, y: 320, w: 156, h: 40 }, label: '二号货运栈桥' });
      pushEl({ prefix: 'boat1', category: 'decoration', shape: 'rect', detail: 'boat', geometry: { x: 576, y: 248, w: 30, h: 86 }, label: '' });
      pushEl({ prefix: 'boat2', category: 'decoration', shape: 'rect', detail: 'boat', geometry: { x: 388, y: 374, w: 86, h: 28 }, label: '' });
      pushEl({ prefix: 'breakwater', category: 'wall', shape: 'rect', material: 'concrete', geometry: { x: 662, y: 262, w: 28, h: 184 }, label: '海滨防波堤' });
      pushEl({ prefix: 'wh1', category: 'furniture', shape: 'rect', material: 'metal', detail: 'modern-roof', geometry: { x: 72, y: 78, w: 214, h: 92 }, label: '旧河港一号仓库' });
      pushEl({ prefix: 'cont', category: 'furniture', shape: 'rect', material: 'concrete', detail: 'containers', geometry: { x: 344, y: 94, w: 234, h: 86 }, label: '临港集装箱堆场' });
      pushEl({ prefix: 'wh3', category: 'decoration', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 74, y: 218, w: 162, h: 132 }, label: '港务调度站' });
      pushEl({ prefix: 'lighthouse', category: 'magic', shape: 'circle', material: 'concrete', detail: 'lamp-post', geometry: { x: 676, y: 248, r: 16 }, label: '防波堤灯塔' });
      pushEl({ prefix: 'rock1', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 718, y: 418, r: 22 }, label: '' });
      pushEl({ prefix: 't1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 108, y: 416, r: 24 }, label: '' });
      actorSpawn = [318, 224];

    } else if (bpId === 'hq_indoor') {
      // 特灾局总部大楼室内：真实开口厚混凝土墙 + 大理石中央大厅 + 全息魔力雷达圆桌(6席指挥座) + 四大科室玻璃隔断+真实工位/会议桌椅/沙发/楼梯/双联电梯/门扇弧线
      mood = 'cool';
      pushEl({ prefix: 'floor', category: 'terrain', shape: 'rect', material: 'marble', locked: true, geometry: { x: 66, y: 54, w: 668, h: 412 }, label: '' });
      // 四角科室铺浅灰地毯/砖面区分功能区
      pushEl({ prefix: 'z1', category: 'terrain', shape: 'rect', material: 'tile', locked: true, geometry: { x: 74, y: 62, w: 210, h: 146 }, label: '' });
      pushEl({ prefix: 'z2', category: 'terrain', shape: 'rect', material: 'tile', locked: true, geometry: { x: 516, y: 62, w: 210, h: 146 }, label: '' });
      pushEl({ prefix: 'z3', category: 'terrain', shape: 'rect', material: 'carpet', locked: true, geometry: { x: 74, y: 312, w: 210, h: 146 }, label: '' });
      pushEl({ prefix: 'z4', category: 'terrain', shape: 'rect', material: 'tile', locked: true, geometry: { x: 516, y: 312, w: 210, h: 146 }, label: '' });
      // 厚混凝土外墙（南门、北门、东侧通道真实留出缺口）
      pushEl({ prefix: 'wall_nw', category: 'wall', shape: 'path', closed: false, strokeWidth: 10, locked: true, geometry: { points: [[346, 466], [66, 466], [66, 54], [346, 54]] }, label: '' });
      pushEl({ prefix: 'wall_ne', category: 'wall', shape: 'path', closed: false, strokeWidth: 10, locked: true, geometry: { points: [[454, 54], [734, 54], [734, 224]] }, label: '' });
      pushEl({ prefix: 'wall_se', category: 'wall', shape: 'path', closed: false, strokeWidth: 10, locked: true, geometry: { points: [[734, 296], [734, 466], [454, 466]] }, label: '' });
      // 科室半开放玻璃隔断墙
      pushEl({ prefix: 'gw1', category: 'wall', shape: 'path', detail: 'glass-wall', closed: false, strokeWidth: 5, locked: true, geometry: { points: [[284, 62], [284, 158], [284, 208], [132, 208]] }, label: '' });
      pushEl({ prefix: 'gw2', category: 'wall', shape: 'path', detail: 'glass-wall', closed: false, strokeWidth: 5, locked: true, geometry: { points: [[516, 62], [516, 208], [668, 208]] }, label: '' });
      pushEl({ prefix: 'gw3', category: 'wall', shape: 'path', detail: 'glass-wall', closed: false, strokeWidth: 5, locked: true, geometry: { points: [[284, 458], [284, 312], [132, 312]] }, label: '' });
      pushEl({ prefix: 'gw4', category: 'wall', shape: 'path', detail: 'glass-wall', closed: false, strokeWidth: 5, locked: true, geometry: { points: [[516, 458], [516, 312], [668, 312]] }, label: '' });
      // 门扇开合弧线
      pushEl({ prefix: 'ds1', category: 'decoration', shape: 'rect', detail: 'door-swing', geometry: { x: 96, y: 208, w: 28, h: 28 }, label: '' });
      pushEl({ prefix: 'ds2', category: 'decoration', shape: 'rect', detail: 'door-swing', geometry: { x: 676, y: 208, w: 28, h: 28 }, label: '' });
      // 中央全息监测圆桌（带 6 席座椅与淡青扫描光晕）
      pushEl({ prefix: 'holo', category: 'magic', shape: 'circle', material: 'glass', detail: 'holo-radar', geometry: { x: 400, y: 260, r: 54 }, label: '全域魔力监测台' });
      // 左上：对策指挥室（会议长桌围椅）
      pushEl({ prefix: 'd1_tbl', category: 'furniture', shape: 'rect', material: 'wood', detail: 'conf-table', geometry: { x: 102, y: 98, w: 152, h: 74 }, label: '对策指挥室' });
      // 右上：情报监测科（双排工位+显示器+办公椅）
      pushEl({ prefix: 'd2_w1', category: 'furniture', shape: 'rect', material: 'stone', detail: 'workstation-row', geometry: { x: 540, y: 86, w: 162, h: 48 }, label: '情报监测科' });
      pushEl({ prefix: 'd2_w2', category: 'furniture', shape: 'rect', material: 'stone', detail: 'workstation-row', geometry: { x: 540, y: 146, w: 162, h: 48 }, label: '' });
      // 左下：特勤小队整备区（沙发休憩区 + 装备架）
      pushEl({ prefix: 'd3_sofa', category: 'furniture', shape: 'rect', material: 'carpet', detail: 'sofa-set', geometry: { x: 94, y: 344, w: 118, h: 92 }, label: '特勤小队整备区' });
      pushEl({ prefix: 'd3_rack', category: 'furniture', shape: 'rect', material: 'metal', detail: 'shelf', geometry: { x: 226, y: 336, w: 42, h: 104 }, label: '' });
      // 右下：内查与后勤科（工位 + 档案柜）
      pushEl({ prefix: 'd4_w1', category: 'furniture', shape: 'rect', material: 'stone', detail: 'workstation-row', geometry: { x: 542, y: 344, w: 154, h: 52 }, label: '内查与后勤科' });
      pushEl({ prefix: 'd4_sh', category: 'furniture', shape: 'rect', material: 'wood', detail: 'shelf', geometry: { x: 542, y: 412, w: 154, h: 28 }, label: '' });
      // 北侧电梯井与应急楼梯
      pushEl({ prefix: 'elev', category: 'decoration', shape: 'rect', material: 'metal', detail: 'elevator', geometry: { x: 326, y: 74, w: 94, h: 54 }, label: '高速电梯' });
      pushEl({ prefix: 'stair', category: 'decoration', shape: 'rect', material: 'stone', detail: 'stairs', geometry: { x: 430, y: 74, w: 56, h: 54 }, label: '' });
      // 角落绿植盆栽
      pushEl({ prefix: 'p1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 312, y: 196, r: 14 }, label: '' });
      pushEl({ prefix: 'p2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 488, y: 326, r: 14 }, label: '' });
      actorSpawn = [400, 386];

    } else if (bpId === 'oldtown_shrine') {
      // 西绫古都 / 幽静社林：苍翠林海 + 曲折石板参道 + 朱红鸟居 + 日式古殿坡顶 + 枯山水荷池 + 町屋庭院 + 石灯笼
      mood = 'warm';
      pushEl({ prefix: 'ground', category: 'terrain', shape: 'rect', material: 'grass', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
      pushEl({ prefix: 'woods1', category: 'terrain', shape: 'curve', material: 'forest', closed: true, locked: true, geometry: { points: [[32, 42], [296, 42], [248, 212], [148, 246], [32, 212]] }, label: '' });
      pushEl({ prefix: 'woods2', category: 'terrain', shape: 'curve', material: 'forest', closed: true, locked: true, geometry: { points: [[516, 42], [768, 42], [768, 250], [576, 224]] }, label: '' });
      pushEl({ prefix: 'path1', category: 'road', shape: 'path', material: 'stone', closed: false, strokeWidth: 42, locked: true, geometry: { points: [[400, 474], [400, 266], [368, 216], [400, 152]] }, label: '' });
      pushEl({ prefix: 'garden', category: 'terrain', shape: 'rect', material: 'sand', locked: true, geometry: { x: 482, y: 294, w: 236, h: 152 }, label: '' });
      pushEl({ prefix: 'shrine', category: 'furniture', shape: 'rect', material: 'terracotta', detail: 'shrine-roof', geometry: { x: 292, y: 74, w: 216, h: 102 }, label: '古都主殿 / 拜殿' });
      pushEl({ prefix: 'torii', category: 'decoration', shape: 'rect', detail: 'torii', geometry: { x: 348, y: 318, w: 104, h: 22 }, label: '朱红鸟居' });
      pushEl({ prefix: 'pond', category: 'water', shape: 'circle', material: 'water', detail: 'fountain-pool', geometry: { x: 598, y: 368, r: 52 }, label: '庭院荷池' });
      pushEl({ prefix: 'machiya1', category: 'wall', shape: 'rect', material: 'wood', detail: 'pitched-roof', geometry: { x: 76, y: 314, w: 196, h: 118 }, label: '传统町屋庭院' });
      pushEl({ prefix: 't1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 152, y: 128, r: 34 }, label: '' });
      pushEl({ prefix: 't2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 224, y: 162, r: 26 }, label: '' });
      pushEl({ prefix: 't3', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 646, y: 126, r: 34 }, label: '' });
      pushEl({ prefix: 't4', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 576, y: 168, r: 24 }, label: '' });
      pushEl({ prefix: 'rock1', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 514, y: 332, r: 18 }, label: '' });
      pushEl({ prefix: 'lamp1', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 360, y: 282, r: 6 }, label: '' });
      pushEl({ prefix: 'lamp2', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 440, y: 282, r: 6 }, label: '' });
      actorSpawn = [400, 268];

    } else if (bpId === 'industrial_obs') {
      // 高山观测站 / 重工区：雪岭岩石高原 + 白色观测穹顶 + 重工能源主厂房 + 输送管线 + 特勤起降坪 + 岩峰
      mood = 'cool';
      pushEl({ prefix: 'ground', category: 'terrain', shape: 'rect', material: 'snow', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
      pushEl({ prefix: 'road', category: 'road', shape: 'path', material: 'asphalt', closed: false, strokeWidth: 42, locked: true, geometry: { points: [[40, 330], [434, 330], [434, 174], [760, 174]] }, label: '' });
      pushEl({ prefix: 'pipe', category: 'danger', shape: 'path', closed: false, strokeWidth: 9, geometry: { points: [[224, 174], [546, 174]] }, label: '' });
      pushEl({ prefix: 'dome', category: 'magic', shape: 'circle', material: 'concrete', detail: 'dome', geometry: { x: 604, y: 174, r: 64 }, label: '高山魔力观测穹顶' });
      pushEl({ prefix: 'plant', category: 'wall', shape: 'rect', material: 'metal', detail: 'modern-roof', geometry: { x: 76, y: 84, w: 254, h: 156 }, label: '重工能源主厂房' });
      pushEl({ prefix: 'heli', category: 'decoration', shape: 'circle', material: 'asphalt', detail: 'heli-pad', geometry: { x: 602, y: 366, r: 54 }, label: '特勤起降坪' });
      pushEl({ prefix: 'depot', category: 'furniture', shape: 'rect', material: 'concrete', detail: 'modern-roof', geometry: { x: 94, y: 374, w: 228, h: 76 }, label: '监测哨所与机房' });
      pushEl({ prefix: 'r1', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 374, y: 98, r: 24 }, label: '' });
      pushEl({ prefix: 'r2', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 718, y: 294, r: 22 }, label: '' });
      pushEl({ prefix: 'lamp1', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 468, y: 332, r: 6 }, label: '' });
      actorSpawn = [434, 330];

    } else if (bpId === 'onsen') {
      // 天然温泉乡：雪原石板温泉街 + 冒蒸汽的露天岩石风吕 + 和式温泉旅馆 + 暖光灯笼 + 雪松树冠
      mood = 'warm';
      pushEl({ prefix: 'ground', category: 'terrain', shape: 'rect', material: 'snow', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
      pushEl({ prefix: 'street', category: 'road', shape: 'path', material: 'stone', closed: false, strokeWidth: 44, locked: true, geometry: { points: [[38, 266], [762, 266]] }, label: '' });
      pushEl({ prefix: 'bath_bg', category: 'terrain', shape: 'curve', material: 'stone', closed: true, locked: true, geometry: { points: [[462, 74], [662, 68], [684, 212], [468, 216]] }, label: '' });
      pushEl({ prefix: 'bath1', category: 'water', shape: 'circle', material: 'water', detail: 'onsen-pool', geometry: { x: 568, y: 146, r: 58 }, label: '露天岩石风吕' });
      pushEl({ prefix: 'r1', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 492, y: 112, r: 20 }, label: '' });
      pushEl({ prefix: 'r2', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 644, y: 184, r: 18 }, label: '' });
      pushEl({ prefix: 'ryokan', category: 'furniture', shape: 'rect', material: 'wood', detail: 'shrine-roof', geometry: { x: 84, y: 74, w: 312, h: 134 }, label: '和式温泉旅馆主栋' });
      pushEl({ prefix: 'shop1', category: 'decoration', shape: 'rect', material: 'terracotta', detail: 'pitched-roof', geometry: { x: 88, y: 326, w: 234, h: 110 }, label: '温泉商店街与足汤' });
      pushEl({ prefix: 'shop2', category: 'wall', shape: 'rect', material: 'wood', detail: 'pitched-roof', geometry: { x: 422, y: 326, w: 248, h: 110 }, label: '汤屋别馆' });
      pushEl({ prefix: 't1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 716, y: 118, r: 28 }, label: '' });
      pushEl({ prefix: 't2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 718, y: 382, r: 26 }, label: '' });
      pushEl({ prefix: 'lamp1', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 356, y: 236, r: 6 }, label: '' });
      pushEl({ prefix: 'lamp2', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 454, y: 296, r: 6 }, label: '' });
      actorSpawn = [392, 266];

    } else if (bpId === 'wild_danger') {
      // 野外险境：按地形细分 神秘岛群(water) / 极寒雪山(snow) / 原始森林(forest)
      if (location.terrain === 'water') {
        pushEl({ prefix: 'ocean', category: 'water', shape: 'rect', material: 'water', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
        pushEl({ prefix: 'beach_ring', category: 'terrain', shape: 'curve', material: 'sand', closed: true, locked: true, geometry: { points: [[154, 174], [386, 94], [612, 158], [642, 326], [448, 422], [198, 378]] }, label: '' });
        pushEl({ prefix: 'isle_main', category: 'terrain', shape: 'curve', material: 'grass', closed: true, locked: true, geometry: { points: [[192, 186], [386, 122], [576, 176], [598, 306], [444, 386], [234, 350]] }, label: '' });
        pushEl({ prefix: 'isle_sub', category: 'terrain', shape: 'curve', material: 'stone', closed: true, geometry: { points: [[644, 86], [734, 114], [716, 194], [634, 168]] }, label: '外围礁石' });
        pushEl({ prefix: 'trail', category: 'road', shape: 'curve', material: 'sand', closed: false, strokeWidth: 20, geometry: { points: [[236, 336], [358, 276], [472, 218]] }, label: '' });
        pushEl({ prefix: 'ruin', category: 'danger', shape: 'circle', material: 'stone', detail: 'holo-radar', geometry: { x: 472, y: 212, r: 44 }, label: '未知异变遗迹' });
        pushEl({ prefix: 'pier', category: 'decoration', shape: 'rect', material: 'wood', detail: 'pier', geometry: { x: 158, y: 332, w: 94, h: 28 }, label: '临时登陆浅滩' });
        pushEl({ prefix: 'boat', category: 'decoration', shape: 'rect', detail: 'boat', geometry: { x: 76, y: 334, w: 68, h: 24 }, label: '' });
        pushEl({ prefix: 't1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 292, y: 202, r: 32 }, label: '' });
        pushEl({ prefix: 't2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 344, y: 170, r: 24 }, label: '' });
        pushEl({ prefix: 'r1', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 546, y: 304, r: 22 }, label: '' });
        actorSpawn = [355, 278];
      } else if (location.terrain === 'snow') {
        mood = 'cool';
        pushEl({ prefix: 'snow', category: 'terrain', shape: 'rect', material: 'snow', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
        pushEl({ prefix: 'ridge1', category: 'wall', shape: 'path', material: 'concrete', closed: true, locked: true, geometry: { points: [[32, 42], [326, 42], [254, 198], [140, 232], [32, 266]] }, label: '西侧冰崖高岭' });
        pushEl({ prefix: 'ridge2', category: 'wall', shape: 'path', material: 'concrete', closed: true, locked: true, geometry: { points: [[492, 42], [768, 42], [768, 294], [602, 224], [536, 144]] }, label: '东侧雪峰峭壁' });
        pushEl({ prefix: 'pass', category: 'road', shape: 'curve', material: 'stone', closed: false, strokeWidth: 32, geometry: { points: [[396, 470], [374, 336], [420, 220], [390, 68]] }, label: '' });
        pushEl({ prefix: 'rift', category: 'danger', shape: 'curve', material: 'water', closed: true, geometry: { points: [[512, 328], [652, 304], [692, 390], [548, 428]] }, label: '极寒冰裂深渊' });
        pushEl({ prefix: 'r1', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 266, y: 264, r: 24 }, label: '' });
        pushEl({ prefix: 'r2', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 162, y: 384, r: 28 }, label: '' });
        pushEl({ prefix: 'beacon', category: 'magic', shape: 'circle', material: 'concrete', detail: 'lamp-post', geometry: { x: 254, y: 364, r: 16 }, label: '应急观测信标' });
        actorSpawn = [398, 286];
      } else {
        pushEl({ prefix: 'forest_bg', category: 'terrain', shape: 'rect', material: 'grass', locked: true, geometry: { x: 28, y: 38, w: 744, h: 444 }, label: '' });
        pushEl({ prefix: 'canopy1', category: 'terrain', shape: 'curve', material: 'forest', closed: true, locked: true, geometry: { points: [[32, 42], [344, 42], [292, 186], [156, 218], [32, 198]] }, label: '' });
        pushEl({ prefix: 'canopy2', category: 'terrain', shape: 'curve', material: 'forest', closed: true, locked: true, geometry: { points: [[482, 42], [768, 42], [768, 258], [596, 232], [532, 128]] }, label: '' });
        pushEl({ prefix: 'canopy3', category: 'terrain', shape: 'curve', material: 'forest', closed: true, locked: true, geometry: { points: [[32, 320], [238, 344], [282, 478], [32, 478]] }, label: '' });
        pushEl({ prefix: 'trail', category: 'road', shape: 'curve', material: 'sand', closed: false, strokeWidth: 26, geometry: { points: [[756, 290], [510, 316], [375, 252], [208, 268]] }, label: '' });
        pushEl({ prefix: 'danger_zone', category: 'danger', shape: 'circle', material: 'stone', detail: 'holo-radar', geometry: { x: 218, y: 266, r: 50 }, label: '魔力异常深渊区' });
        pushEl({ prefix: 't1', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 176, y: 122, r: 36 }, label: '' });
        pushEl({ prefix: 't2', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 644, y: 138, r: 34 }, label: '' });
        pushEl({ prefix: 't3', category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: 562, y: 396, r: 32 }, label: '' });
        pushEl({ prefix: 'r1', category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: 454, y: 186, r: 22 }, label: '' });
        actorSpawn = [432, 286];
      }

    } else {
      // 精致室内房间通用模板（开口厚石墙 + 温暖木地板 + 门扇弧线 + 吧台 + 会议桌围椅 + 沙发区 + 书架 + 暖光落地灯）
      mood = 'warm';
      var props = shuffle(rng, theme.indoorProps);
      pushEl({ prefix: 'floor', category: 'terrain', shape: 'rect', material: 'wood', locked: true, geometry: { x: 94, y: 66, w: 612, h: 388 }, label: '' });
      pushEl({ prefix: 'rug', category: 'terrain', shape: 'rect', material: 'carpet', locked: true, geometry: { x: 468, y: 218, w: 196, h: 158 }, label: '' });
      pushEl({ prefix: 'wall', category: 'wall', shape: 'path', closed: false, strokeWidth: 11, locked: true, geometry: { points: [[346, 454], [94, 454], [94, 66], [706, 66], [706, 454], [454, 454]] }, label: '' });
      pushEl({ prefix: 'ds', category: 'decoration', shape: 'rect', detail: 'door-swing', geometry: { x: 350, y: 422, w: 32, h: 32 }, label: '' });
      pushEl({ prefix: 'counter', category: 'furniture', shape: 'rect', material: 'wood', detail: 'workstation-row', geometry: { x: 244, y: 90, w: 300, h: 52 }, label: props[0] || '接待长台' });
      pushEl({ prefix: 'table1', category: 'furniture', shape: 'rect', material: 'wood', detail: 'conf-table', geometry: { x: 132, y: 212, w: 162, h: 86 }, label: props[1] || '木质长桌' });
      pushEl({ prefix: 'sofa1', category: 'furniture', shape: 'rect', material: 'carpet', detail: 'sofa-set', geometry: { x: 492, y: 244, w: 148, h: 108 }, label: props[2] || '卡座休憩区' });
      pushEl({ prefix: 'shelf', category: 'furniture', shape: 'rect', material: 'wood', detail: 'shelf', geometry: { x: 114, y: 344, w: 160, h: 32 }, label: '' });
      pushEl({ prefix: 'lamp', category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: 422, y: 212, r: 11 }, label: '暖光落地灯' });
      actorSpawn = [392, 354];
    }

    // 根据 Atlas 实际方位布置出入口
    var neighbors = getConnectedNeighbors(mapData, location.key);
    var doors = pickDirectionalDoors(location, mapData, neighbors, isIndoor);
    if (doors.length === 0) {
      pushEl({
        prefix: 'door',
        category: 'door',
        shape: 'rect',
        geometry: isIndoor ? { x: 332, y: 422, w: 136, h: 30 } : { x: 326, y: 452, w: 148, h: 30 },
        label: '主出入口'
      });
    } else {
      for (var d = 0; d < doors.length; d++) {
        pushEl({
          prefix: 'door',
          category: 'door',
          shape: 'rect',
          geometry: doors[d].geometry,
          label: doors[d].label,
          targetLocationKey: doors[d].targetLocationKey
        });
      }
    }

    return {
      key: 'scene_' + location.key,
      locationKey: location.key,
      blueprintId: bpId,
      name: location.name + ' · 平面图',
      status: 'active',
      viewBox: [0, 0, 800, 520],
      mood: mood,
      isIndoor: isIndoor,
      actorSpawn: actorSpawn,
      elements: elements
    };
  }

  // 查询某个地点连接的全部相邻地点
  function getConnectedNeighbors(mapData, locationKey) {
    if (!mapData || !mapData.atlas) return [];
    var locMap = {};
    var locs = mapData.atlas.locations || [];
    for (var i = 0; i < locs.length; i++) {
      locMap[locs[i].key] = locs[i];
    }
    var links = mapData.atlas.links || [];
    var result = [];
    for (var j = 0; j < links.length; j++) {
      var lk = links[j];
      if (lk.from === locationKey && locMap[lk.to] && locMap[lk.to].scale !== 'region') {
        result.push({ link: lk, target: locMap[lk.to], direction: 'out' });
      } else if (lk.bidirectional && lk.to === locationKey && locMap[lk.from] && locMap[lk.from].scale !== 'region') {
        result.push({ link: lk, target: locMap[lk.from], direction: 'in' });
      }
    }
    return result;
  }

  // --- 生成整套世界地图 (World -> Regions -> Locations -> Scenes) ---

  function generateMap(options) {
    var opts = options || {};
    var themeKey = THEMES[opts.theme] ? opts.theme : 'fantasy';
    var theme = THEMES[themeKey];
    var seed = String(opts.seed != null && opts.seed !== '' ? opts.seed : ('种子-' + Math.floor(100000 + Math.random() * 900000)));
    var rng = createRng(themeKey + '::' + seed);

    var sizePreset = opts.size || 'standard';
    var regionCount = sizePreset === 'compact' ? 2
      : (sizePreset === 'large' ? 4
      : (sizePreset === 'vast' ? 6
      : (sizePreset === 'epic' ? 8 : 3)));
    var locsPerRegionMin = sizePreset === 'compact' ? 3 : 4;
    var locsPerRegionMax = (sizePreset === 'vast' || sizePreset === 'epic') ? 6 : 5;

    var worldName = opts.worldName && opts.worldName.trim()
      ? opts.worldName.trim()
      : pickOne(rng, theme.worldNames);

    var locations = [];
    var links = [];

    // 1. 顶层世界容器（对齐小白X MapDomainV1 层级语义）
    locations.push({
      key: 'world_root',
      name: worldName,
      scale: 'world',
      status: 'visited',
      brief: theme.name + '世界总览地图。'
    });

    // 2. 生成地区 (scale: 'region') —— 地区越多自动使用更宽阔的坐标空间，避免拥挤
    var chosenRegions = shuffle(rng, theme.regions).slice(0, regionCount);
    var regionBounds = regionCount <= 3
      ? [170, 145, 830, 475]
      : (regionCount === 4
        ? [120, 110, 960, 540]
        : (regionCount <= 6 ? [60, 60, 1340, 760] : [-40, 20, 1640, 920]));
    var regionCoords = placePoints(rng, regionCount, regionBounds, 250);
    var regionNodes = [];

    for (var r = 0; r < regionCount; r++) {
      var rTpl = chosenRegions[r];
      var rNode = {
        key: 'reg_' + (r + 1),
        name: rTpl.name,
        scale: 'region',
        status: r === 0 ? 'visited' : 'mentioned',
        parent: 'world_root',
        brief: rTpl.brief,
        position: regionCoords[r],
        terrain: rTpl.terrain
      };
      locations.push(rNode);
      regionNodes.push(rNode);
    }

    // 地区之间的连通干线（洗牌轮换道路名，避免相邻重复）
    var regionRoadPool = shuffle(rng, theme.roadLabels);
    var regionPairs = buildPlanarLinks(rng, regionNodes, regionCount >= 6 ? 3 : (regionCount >= 3 ? 1 : 0));
    for (var rp = 0; rp < regionPairs.length; rp++) {
      var ru = regionNodes[regionPairs[rp][0]];
      var rv = regionNodes[regionPairs[rp][1]];
      links.push({
        id: 'rlink_' + (rp + 1),
        from: ru.key,
        to: rv.key,
        kind: 'road',
        label: regionRoadPool[rp % regionRoadPool.length],
        bidirectional: true,
        scope: 'world'
      });
    }

    // 3. 为每个地区生成具体地点 (scale != 'region') 与地区内路线
    var placePool = shuffle(rng, theme.places);
    var poolCursor = 0;
    var locsByRegion = {};
    var linkSeq = 1;

    for (var ri = 0; ri < regionNodes.length; ri++) {
      var reg = regionNodes[ri];
      var count = randInt(rng, locsPerRegionMin, locsPerRegionMax);
      var locBounds = count >= 6 ? [70, 75, 1180, 670] : [130, 115, 870, 505];
      var coords = placePoints(rng, count, locBounds, 185);
      var regLocs = [];

      for (var li = 0; li < count; li++) {
        var tpl = placePool[poolCursor % placePool.length];
        var suffix = poolCursor >= placePool.length ? ('·' + ['东区', '西区', '北侧', '旧址'][li % 4]) : '';
        poolCursor++;

        var locKey = 'loc_' + (ri + 1) + '_' + (li + 1);
        var isStart = (ri === 0 && li === 0);
        var isSecondVisited = (ri === 0 && li === 1);
        var locObj = {
          key: locKey,
          name: tpl.name + suffix,
          scale: tpl.scale,
          status: (isStart || isSecondVisited) ? 'visited' : 'mentioned',
          parent: reg.key,
          sceneKey: 'scene_' + locKey,
          brief: tpl.brief,
          position: coords[li],
          terrain: tpl.terrain || reg.terrain
        };
        locations.push(locObj);
        regLocs.push(locObj);
      }
      locsByRegion[reg.key] = regLocs;

      var regRoadPool = shuffle(rng, theme.roadLabels);
      var locPairs = buildPlanarLinks(rng, regLocs, count >= 4 ? 1 : 0);
      for (var lp = 0; lp < locPairs.length; lp++) {
        var lu = regLocs[locPairs[lp][0]];
        var lv = regLocs[locPairs[lp][1]];
        var kindKeys = ['road', 'path', 'door', 'passage'];
        var chosenKind = (LOCATION_SCALES[lu.scale].indoor && LOCATION_SCALES[lv.scale].indoor)
          ? 'door'
          : kindKeys[lp % 2];
        links.push({
          id: 'link_' + (linkSeq++),
          from: lu.key,
          to: lv.key,
          kind: chosenKind,
          label: regRoadPool[lp % regRoadPool.length],
          bidirectional: true,
          scope: 'region'
        });
      }
    }

    // 4. 在相连地区的门户地点之间建立跨区连接，保证玩家能从地区 A 步行跨入地区 B
    for (var x = 0; x < regionPairs.length; x++) {
      var regA = regionNodes[regionPairs[x][0]];
      var regB = regionNodes[regionPairs[x][1]];
      var listA = locsByRegion[regA.key] || [];
      var listB = locsByRegion[regB.key] || [];
      if (listA.length && listB.length) {
        var gateA = listA[listA.length - 1];
        var gateB = listB[0];
        links.push({
          id: 'xlink_' + (x + 1),
          from: gateA.key,
          to: gateB.key,
          kind: 'road',
          label: '跨区：' + regA.name + ' ⇄ ' + regB.name,
          bidirectional: true,
          scope: 'cross'
        });
      }
    }

    var startLocation = locsByRegion[regionNodes[0].key][0];
    var companionLocation = locsByRegion[regionNodes[0].key][1] || startLocation;

    var mapData = {
      schemaVersion: SCHEMA_VERSION,
      revision: 1,
      meta: {
        title: worldName,
        theme: themeKey,
        size: sizePreset,
        seed: seed,
        updatedAt: new Date().toISOString()
      },
      atlas: {
        locations: locations,
        links: links,
        actors: [
          { actorKey: 'player', displayName: '玩家', locationKey: startLocation.key },
          { actorKey: 'npc_1',  displayName: theme.defaultCompanion, locationKey: companionLocation.key }
        ]
      },
      scenes: {}
    };

    // 5. 为每个具体地点生成 2D 俯视场景图
    for (var s = 0; s < locations.length; s++) {
      if (locations[s].scale !== 'world' && locations[s].scale !== 'region') {
        var sc = generateSceneForLocation(locations[s], mapData, 'init');
        mapData.scenes[sc.key] = sc;
        locations[s].sceneKey = sc.key;
      }
    }

    syncHierarchyVisited(mapData);
    return mapData;
  }

  // 派生同步多层级到访状态（建筑 -> 片区 -> 地区 逐级向上点亮）
  function syncHierarchyVisited(mapData) {
    if (!mapData || !mapData.atlas) return;
    var locs = mapData.atlas.locations || [];
    var playerLocKey = getPlayerLocationKey(mapData);
    var byKey = {};
    for (var k = 0; k < locs.length; k++) {
      byKey[locs[k].key] = locs[k];
    }

    for (var i = 0; i < locs.length; i++) {
      var loc = locs[i];
      if (loc.key === playerLocKey) {
        loc.status = 'visited';
      }
      if (loc.status === 'visited') {
        var curParentKey = loc.parent;
        var guard = 0;
        while (curParentKey && byKey[curParentKey] && guard < 6) {
          var pNode = byKey[curParentKey];
          if (pNode.scale !== 'world') pNode.status = 'visited';
          curParentKey = pNode.parent;
          guard++;
        }
      }
    }
  }

  function getPlayerLocationKey(mapData) {
    var actors = (mapData && mapData.atlas && mapData.atlas.actors) || [];
    for (var i = 0; i < actors.length; i++) {
      if (actors[i].actorKey === 'player') return actors[i].locationKey;
    }
    return '';
  }

  function findLocation(mapData, key) {
    var locs = (mapData && mapData.atlas && mapData.atlas.locations) || [];
    for (var i = 0; i < locs.length; i++) {
      if (locs[i].key === key) return locs[i];
    }
    return null;
  }

  function getRegions(mapData) {
    var locs = (mapData && mapData.atlas && mapData.atlas.locations) || [];
    return locs.filter(function (l) { return l.scale === 'region'; });
  }

  function getLocationsInRegion(mapData, regionKey) {
    var locs = (mapData && mapData.atlas && mapData.atlas.locations) || [];
    return locs.filter(function (l) {
      return l.scale !== 'world' && l.scale !== 'region' && l.parent === regionKey;
    });
  }

  // 获取某片区（地区图下的地点）内部的全部具体建筑节点（用于第 3 层「建筑图」）
  function getBuildingsInDistrict(mapData, districtKey) {
    if (!districtKey) return [];
    var locs = (mapData && mapData.atlas && mapData.atlas.locations) || [];
    return locs.filter(function (l) {
      return l.scale !== 'world' && l.scale !== 'region' && l.parent === districtKey;
    });
  }

  // 解析任意节点在四层体系中的归属：{ regionKey, districtKey, buildingKey }
  function resolveHierarchyForKey(mapData, locationKey) {
    var regs = getRegions(mapData);
    var fallbackReg = (regs[0] && regs[0].key) || '';
    var loc = findLocation(mapData, locationKey);
    if (!loc || loc.scale === 'world') {
      var d0 = getLocationsInRegion(mapData, fallbackReg)[0];
      var b0 = d0 ? getBuildingsInDistrict(mapData, d0.key)[0] : null;
      return {
        regionKey: fallbackReg,
        districtKey: d0 ? d0.key : '',
        buildingKey: b0 ? b0.key : (d0 ? d0.key : '')
      };
    }
    if (loc.scale === 'region') {
      var d1 = getLocationsInRegion(mapData, loc.key)[0];
      var b1 = d1 ? getBuildingsInDistrict(mapData, d1.key)[0] : null;
      return {
        regionKey: loc.key,
        districtKey: d1 ? d1.key : '',
        buildingKey: b1 ? b1.key : (d1 ? d1.key : '')
      };
    }
    var parent = findLocation(mapData, loc.parent);
    if (parent && parent.scale === 'region') {
      // 该节点位于第 2 层（片区/地标）
      var subB = getBuildingsInDistrict(mapData, loc.key)[0];
      return {
        regionKey: parent.key,
        districtKey: loc.key,
        buildingKey: subB ? subB.key : loc.key
      };
    }
    if (parent && parent.scale !== 'world') {
      // 该节点位于第 3 层（具体建筑，其父级为片区，祖父级为地区）
      var grand = findLocation(mapData, parent.parent);
      return {
        regionKey: (grand && grand.scale === 'region') ? grand.key : fallbackReg,
        districtKey: parent.key,
        buildingKey: loc.key
      };
    }
    return { regionKey: fallbackReg, districtKey: loc.key, buildingKey: loc.key };
  }

  // 蓝图对应的默认片区建筑群模板（懒生成，保证旧地图无缝升级为四层结构）
  var DISTRICT_BUILDING_TEMPLATES = {
    campus: [
      { name: '主教学楼', roof: 'modern-roof', mat: 'concrete', w: 176, h: 92, pos: [265, 220], brief: '教学课堂与走廊主楼，日常活动最集中的场所。' },
      { name: '校园图书馆', roof: 'modern-roof', mat: 'glass', w: 148, h: 86, pos: [710, 210], brief: '藏书与资料查询馆，高窗采光明亮安静。' },
      { name: '社团与体育馆', roof: 'modern-roof', mat: 'concrete', w: 162, h: 90, pos: [285, 445], brief: '社团活动室、更衣间与室内球馆所在楼。' },
      { name: '校门电车站', roof: 'pitched-roof', mat: 'terracotta', w: 140, h: 74, pos: [720, 445], brief: '通往市区各片区的通勤电车站与校门广场。' }
    ],
    residential: [
      { name: '浅草坂公寓楼', roof: 'modern-roof', mat: 'concrete', w: 170, h: 92, pos: [265, 215], brief: '整洁的阶梯式居民公寓楼，主角住所 202 室所在。' },
      { name: '街角24H便利店', roof: 'pitched-roof', mat: 'terracotta', w: 146, h: 80, pos: [715, 215], brief: '灯火通明的社区便利店与日常补给点。' },
      { name: '社区坡道公园', roof: 'pitched-roof', mat: 'stone', w: 152, h: 82, pos: [280, 445], brief: '栽满樱树与长椅的安静街心小公园。' },
      { name: '住宅区巴士站', roof: 'modern-roof', mat: 'glass', w: 142, h: 74, pos: [715, 445], brief: '连接大学城与车站商圈的通勤站台。' }
    ],
    canal: [
      { name: '老街商店街', roof: 'pitched-roof', mat: 'terracotta', w: 170, h: 88, pos: [265, 215], brief: '烟火气浓郁的下町老商铺与木造骑楼街。' },
      { name: '旧河港仓库', roof: 'modern-roof', mat: 'metal', w: 158, h: 88, pos: [715, 215], brief: '沿河砖混旧仓库，夜间少有人迹。' },
      { name: '运河拱桥茶屋', roof: 'pitched-roof', mat: 'wood', w: 152, h: 82, pos: [285, 445], brief: '临水石板路旁的老字号茶馆与望河台。' },
      { name: '水岸电车停靠站', roof: 'modern-roof', mat: 'concrete', w: 144, h: 74, pos: [710, 445], brief: '跨河铁桥旁的复古有轨电车站。' }
    ],
    station: [
      { name: '中央车站大厅', roof: 'modern-roof', mat: 'glass', w: 184, h: 94, pos: [275, 215], brief: '城际新干线与市内轨道交汇的枢纽站厅。' },
      { name: '站前百货商厦', roof: 'modern-roof', mat: 'concrete', w: 162, h: 90, pos: [715, 215], brief: '多层商业综合体、咖啡厅与观景露台。' },
      { name: '地下商业步行街', roof: 'modern-roof', mat: 'stone', w: 160, h: 82, pos: [495, 450], brief: '贯穿站前广场地下的霓虹餐饮与药妆长廊。' }
    ],
    harbor: [
      { name: '客运码头候船楼', roof: 'modern-roof', mat: 'glass', w: 172, h: 88, pos: [270, 215], brief: '开往外海离岛的渡轮检票与海景候船厅。' },
      { name: '港区集装箱货场', roof: 'modern-roof', mat: 'metal', w: 168, h: 90, pos: [715, 215], brief: '龙门吊林立的物流堆场与临海库房。' },
      { name: '防波堤观测灯塔', roof: 'modern-roof', mat: 'concrete', w: 146, h: 80, pos: [500, 450], brief: '伸向海域的白色防波堤尽头灯塔与巡防哨。' }
    ],
    hq: [
      { name: '魔力监测主大厅', roof: 'modern-roof', mat: 'glass', w: 184, h: 94, pos: [270, 215], brief: '统筹全国魔力异常预警与实时星图调度中枢。' },
      { name: '特勤作战指挥部', roof: 'modern-roof', mat: 'concrete', w: 168, h: 90, pos: [715, 215], brief: '高层会议室、四大科室办公区与任务简报厅。' },
      { name: '武装整备与医务栋', roof: 'modern-roof', mat: 'metal', w: 164, h: 84, pos: [495, 450], brief: '高速特勤载具机库、装备检修室与恢复病房。' }
    ],
    shrine: [
      { name: '古社本殿主祠', roof: 'shrine-roof', mat: 'terracotta', w: 174, h: 92, pos: [275, 215], brief: '朱红檐柱与古杉环抱的千年神社正殿。' },
      { name: '石板古街茶寮', roof: 'pitched-roof', mat: 'wood', w: 154, h: 84, pos: [715, 215], brief: '古都传统木构庭院与点心茶屋。' },
      { name: '社林鸟居参道', roof: 'shrine-roof', mat: 'stone', w: 158, h: 80, pos: [495, 450], brief: '通往西侧山林险境边缘的静谧石阶入口。' }
    ],
    observatory: [
      { name: '高岭魔力观测主楼', roof: 'modern-roof', mat: 'glass', w: 176, h: 92, pos: [270, 215], brief: '穹顶雷达与极寒防线监测核心建筑。' },
      { name: '重工能源调度站', roof: 'modern-roof', mat: 'metal', w: 164, h: 88, pos: [715, 215], brief: '维持北方重镇供暖与结界供能的重工设施。' },
      { name: '雪原防灾前哨所', roof: 'modern-roof', mat: 'concrete', w: 154, h: 80, pos: [495, 450], brief: '面向北方雪山险境的驻勤警戒哨楼。' }
    ],
    onsen: [
      { name: '露天温泉本馆', roof: 'pitched-roof', mat: 'wood', w: 174, h: 90, pos: [270, 215], brief: '雾气氤氲的天然雪景露天汤池与木廊。' },
      { name: '松风旅馆客房栋', roof: 'pitched-roof', mat: 'terracotta', w: 160, h: 86, pos: [715, 215], brief: '榻榻米和室客房与宴会大厅。' },
      { name: '山谷汤街小铺', roof: 'pitched-roof', mat: 'stone', w: 150, h: 78, pos: [495, 450], brief: '挂满暖色灯笼的温泉馒头与特产街。' }
    ],
    wilderness: [
      { name: '前沿防灾营地', roof: 'pitched-roof', mat: 'concrete', w: 162, h: 84, pos: [270, 220], brief: '进入无人险境前的最后补给与通讯营站。' },
      { name: '深处观测哨点', roof: 'modern-roof', mat: 'metal', w: 156, h: 82, pos: [715, 220], brief: '布设魔力传感器的高地临时观测点。' },
      { name: '异变腹地遗迹', roof: 'shrine-roof', mat: 'stone', w: 166, h: 86, pos: [495, 450], brief: '魔力沉积异常浓厚的古老危险腹地。' }
    ],
    indoor_room: [
      { name: '核心主建筑', roof: 'pitched-roof', mat: 'wood', w: 170, h: 88, pos: [280, 225], brief: '该片区最主要的核心室内场所。' },
      { name: '邻街商铺与厅堂', roof: 'modern-roof', mat: 'concrete', w: 158, h: 84, pos: [710, 225], brief: '相邻的日常交流与补给建筑。' },
      { name: '街口广场出入口', roof: 'modern-roof', mat: 'stone', w: 152, h: 78, pos: [495, 450], brief: '连通周边街区的主要道路出入口。' }
    ]
  };

  function ensureBuildingsForDistrict(mapData, districtKey) {
    if (!mapData || !mapData.atlas || !districtKey) return [];
    var existing = getBuildingsInDistrict(mapData, districtKey);
    if (existing.length > 0) return existing;

    var district = findLocation(mapData, districtKey);
    if (!district || district.scale === 'world' || district.scale === 'region') return [];

    // 若本身已是挂在某个片区下的建筑节点，直接返回其所属片区的建筑群
    var parent = findLocation(mapData, district.parent);
    if (parent && parent.scale !== 'region' && parent.scale !== 'world') {
      return getBuildingsInDistrict(mapData, parent.key);
    }

    // 纯世界图/AI 有机生长模式下，不强行塞入预制假建筑，留给 AI 或玩家手动按需创建
    if (mapData.meta && mapData.meta.aiOrganic) {
      return [];
    }

    var assets = getAssets();
    var presetKey = (assets && typeof assets.detectDistrictPreset === 'function')
      ? assets.detectDistrictPreset(district)
      : null;
    var bp = detectSceneBlueprint(district);
    var templates = (presetKey && assets.DISTRICT_PRESETS && assets.DISTRICT_PRESETS[presetKey] && assets.DISTRICT_PRESETS[presetKey].buildings)
      ? assets.DISTRICT_PRESETS[presetKey].buildings
      : (DISTRICT_BUILDING_TEMPLATES[bp] || DISTRICT_BUILDING_TEMPLATES.indoor_room);
    var created = [];

    for (var i = 0; i < templates.length; i++) {
      var tpl = templates[i];
      var bKey = district.key + '_bld_' + (i + 1);
      var bName = tpl.name;
      // 特殊贴合用户设定的名称（例如主角住所公寓202、特定通用片区主建筑）
      if (!presetKey && bp === 'indoor_room' && i === 0) {
        bName = district.name + ' · 主楼';
      } else if (!presetKey && bp === 'residential' && i === 0 && /公寓\s*202/.test(district.name + ' ' + (district.brief || ''))) {
        bName = '浅草坂公寓（202室）';
      }

      var bNode = {
        key: bKey,
        name: bName,
        scale: 'building',
        status: (i === 0 && district.status === 'visited') ? 'visited' : (district.status || 'mentioned'),
        parent: district.key,
        sceneKey: 'scene_' + bKey,
        brief: tpl.brief,
        position: [tpl.pos[0], tpl.pos[1]],
        terrain: district.terrain || 'urban',
        roofStyle: tpl.roof,
        roofMaterial: tpl.mat,
        footprint: [tpl.w, tpl.h]
      };
      mapData.atlas.locations.push(bNode);
      created.push(bNode);
    }

    // 建筑群之间建立清晰步行通道
    mapData.atlas.links = mapData.atlas.links || [];
    for (var li = 0; li < created.length - 1; li++) {
      mapData.atlas.links.push({
        id: 'blink_' + hashSeed(created[li].key + ':' + created[li + 1].key).toString(36),
        from: created[li].key,
        to: created[li + 1].key,
        kind: 'path',
        label: '街区步道',
        bidirectional: true,
        scope: 'building'
      });
    }
    if (created.length >= 4) {
      mapData.atlas.links.push({
        id: 'blink_' + hashSeed(created[0].key + ':' + created[2].key).toString(36),
        from: created[0].key,
        to: created[2].key,
        kind: 'path',
        label: '连廊小径',
        bidirectional: true,
        scope: 'building'
      });
    }

    // 为每栋新建筑生成独立的第 4 层室内 2D 平面图
    mapData.scenes = mapData.scenes || {};
    for (var s = 0; s < created.length; s++) {
      var sc = generateSceneForLocation(created[s], mapData, 'bld');
      mapData.scenes[sc.key] = sc;
      created[s].sceneKey = sc.key;
    }

    return created;
  }

  // 校验外部导入的 JSON 数据包，拒绝脏数据或缺失核心字段的输入
  function validateMapData(raw) {
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: '文件内容不是有效的 JSON 对象。' };
    }
    if (!raw.atlas || !Array.isArray(raw.atlas.locations) || !Array.isArray(raw.atlas.links)) {
      return { ok: false, error: '缺少 atlas.locations 或 atlas.links 地图核心数组。' };
    }
    var regions = raw.atlas.locations.filter(function (l) { return l && l.scale === 'region'; });
    if (regions.length === 0) {
      return { ok: false, error: '地图中至少需要包含 1 个地区（scale: "region"）。' };
    }
    var normalized = deepClone(raw);
    normalized.schemaVersion = SCHEMA_VERSION;
    normalized.revision = Number(normalized.revision || 1);
    normalized.meta = normalized.meta || {
      title: (normalized.atlas.locations[0] && normalized.atlas.locations[0].name) || '导入的世界地图',
      theme: 'fantasy',
      size: 'standard',
      seed: 'imported'
    };
    normalized.atlas.actors = Array.isArray(normalized.atlas.actors) ? normalized.atlas.actors : [];
    normalized.scenes = normalized.scenes && typeof normalized.scenes === 'object' ? normalized.scenes : {};

    // 确保所有地点坐标与场景完整
    var places = normalized.atlas.locations.filter(function (l) {
      return l.scale !== 'world' && l.scale !== 'region';
    });
    if (places.length > 0 && !getPlayerLocationKey(normalized)) {
      normalized.atlas.actors.unshift({
        actorKey: 'player',
        displayName: '玩家',
        locationKey: places[0].key
      });
    }
    for (var i = 0; i < places.length; i++) {
      var p = places[i];
      if (!Array.isArray(p.position) || p.position.length < 2) {
        p.position = [200 + (i % 4) * 160, 180 + Math.floor(i / 4) * 150];
      }
      if (!p.sceneKey || !normalized.scenes[p.sceneKey]) {
        var sc = generateSceneForLocation(p, normalized, 'repair');
        p.sceneKey = sc.key;
        normalized.scenes[sc.key] = sc;
      }
    }
    syncHierarchyVisited(normalized);
    return { ok: true, data: normalized };
  }

  // --- SVG 矢量绘图辅助 ---

  function renderTerrainGlyph(terrain, cx, cy, color) {
    var stroke = escapeXml(color || '#494641');
    if (terrain === 'mountain') {
      return '<path d="M ' + (cx - 9) + ' ' + (cy + 6) + ' L ' + (cx - 2) + ' ' + (cy - 6) + ' L ' + (cx + 3) + ' ' + (cy + 1) + ' L ' + (cx + 7) + ' ' + (cy - 4) + ' L ' + (cx + 11) + ' ' + (cy + 6) + ' Z" fill="none" stroke="' + stroke + '" stroke-width="1.8" stroke-linejoin="round"/>';
    }
    if (terrain === 'forest') {
      return '<path d="M ' + cx + ' ' + (cy - 8) + ' L ' + (cx - 7) + ' ' + (cy + 3) + ' L ' + (cx + 7) + ' ' + (cy + 3) + ' Z M ' + cx + ' ' + (cy + 3) + ' L ' + cx + ' ' + (cy + 8) + '" fill="none" stroke="' + stroke + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    if (terrain === 'water') {
      return '<path d="M ' + (cx - 8) + ' ' + (cy - 2) + ' Q ' + (cx - 4) + ' ' + (cy - 6) + ' ' + cx + ' ' + (cy - 2) + ' T ' + (cx + 8) + ' ' + (cy - 2) + ' M ' + (cx - 8) + ' ' + (cy + 4) + ' Q ' + (cx - 4) + ' ' + cy + ' ' + cx + ' ' + (cy + 4) + ' T ' + (cx + 8) + ' ' + (cy + 4) + '" fill="none" stroke="' + stroke + '" stroke-width="1.8" stroke-linecap="round"/>';
    }
    if (terrain === 'urban') {
      return '<rect x="' + (cx - 7) + '" y="' + (cy - 5) + '" width="6" height="11" fill="none" stroke="' + stroke + '" stroke-width="1.7"/><rect x="' + (cx - 1) + '" y="' + (cy - 8) + '" width="8" height="14" fill="none" stroke="' + stroke + '" stroke-width="1.7"/>';
    }
    if (terrain === 'snow') {
      return '<path d="M ' + cx + ' ' + (cy - 7) + ' L ' + cx + ' ' + (cy + 7) + ' M ' + (cx - 6) + ' ' + (cy - 4) + ' L ' + (cx + 6) + ' ' + (cy + 4) + ' M ' + (cx + 6) + ' ' + (cy - 4) + ' L ' + (cx - 6) + ' ' + (cy + 4) + '" stroke="' + stroke + '" stroke-width="1.7" stroke-linecap="round"/>';
    }
    // plain / desert 默认罗盘菱形点
    return '<polygon points="' + cx + ',' + (cy - 7) + ' ' + (cx + 7) + ',' + cy + ' ' + cx + ',' + (cy + 7) + ' ' + (cx - 7) + ',' + cy + '" fill="none" stroke="' + stroke + '" stroke-width="1.7"/>';
  }

  // 无限延伸网格与自适应视口方位的背景层（跟随当前 camera viewBox 无缝铺满全屏）
  function renderGridAndCompass(vb, baseWidth, subtitle) {
    var vbX = vb[0], vbY = vb[1], vbW = vb[2], vbH = vb[3];
    var scale = vbW / (baseWidth || 1000);
    var pad = 40 * scale;

    var lines = [];
    lines.push('<defs>');
    lines.push('<pattern id="map-grid-minor" width="40" height="40" patternUnits="userSpaceOnUse">');
    lines.push('<path d="M 40 0 L 0 0 0 40" fill="none" stroke="#DFD5C3" stroke-width="' + (0.75 * Math.max(0.7, Math.min(2.2, scale))).toFixed(2) + '" opacity="0.68"/>');
    lines.push('</pattern>');
    lines.push('<pattern id="map-grid-major" width="200" height="200" patternUnits="userSpaceOnUse">');
    lines.push('<rect width="200" height="200" fill="url(#map-grid-minor)"/>');
    lines.push('<path d="M 200 0 L 0 0 0 200" fill="none" stroke="#CBBCA4" stroke-width="' + (1.15 * Math.max(0.75, Math.min(2.4, scale))).toFixed(2) + '" opacity="0.82"/>');
    lines.push('</pattern>');
    lines.push('</defs>');

    // 无限铺满当前视口（不再被锁在 1000x620 边框里）
    lines.push('<rect x="' + (vbX - pad) + '" y="' + (vbY - pad) + '" width="' + (vbW + pad * 2) + '" height="' + (vbH + pad * 2) + '" fill="#F6F0E4"/>');
    lines.push('<rect x="' + (vbX - pad) + '" y="' + (vbY - pad) + '" width="' + (vbW + pad * 2) + '" height="' + (vbH + pad * 2) + '" fill="url(#map-grid-major)"/>');

    // 右上角方位标：始终按当前视口比例锚定在右上角，拉远拉近都清晰
    var cx = vbX + vbW - 48 * scale;
    var cy = vbY + 48 * scale;
    lines.push('<g aria-hidden="true" opacity="0.84" transform="translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ') scale(' + scale.toFixed(3) + ')">');
    lines.push('<circle cx="0" cy="0" r="19" fill="#FAF6EE" stroke="#9C8B70" stroke-width="1.2"/>');
    lines.push('<polygon points="0,-14 5,0 0,-3 -5,0" fill="#C84B31"/>');
    lines.push('<polygon points="0,14 5,0 0,3 -5,0" fill="#8C7B63"/>');
    lines.push('<text x="0" y="-22" text-anchor="middle" font-size="11" font-weight="700" fill="#5A4D3B">北</text>');
    lines.push('</g>');

    if (subtitle) {
      var tx = vbX + 22 * scale;
      var ty = vbY + 34 * scale;
      lines.push('<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" font-size="' + (13.5 * scale).toFixed(1) + '" font-weight="600" fill="#6E5F4B" pointer-events="none">' + escapeXml(subtitle) + '</text>');
    }
    return lines.join('');
  }

  function resolveViewBox(customVb, fallbackVb) {
    if (Array.isArray(customVb) && customVb.length === 4 && customVb[2] > 0 && customVb[3] > 0) {
      return customVb;
    }
    return fallbackVb;
  }

  // 1) 渲染世界图 SVG (支持无限网格视口与紧凑区域节点)
  function renderWorldSvg(mapData, uiState) {
    var state = uiState || {};
    var vb = resolveViewBox(state.viewBox, [0, 0, 1000, 620]);
    var regions = getRegions(mapData);
    var regMap = {};
    for (var i = 0; i < regions.length; i++) regMap[regions[i].key] = regions[i];

    var playerHier = resolveHierarchyForKey(mapData, getPlayerLocationKey(mapData));
    var playerRegionKey = playerHier.regionKey || '';
    var fogEnabled = !!state.playerMode && !!state.fogOfWar;

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(function (v) { return Number(v).toFixed(1); }).join(' ') + '" role="img" aria-label="' + escapeXml((mapData.meta && mapData.meta.title) || '世界地图') + '">');
    svg.push(renderGridAndCompass(vb, 1000, ((mapData.meta && mapData.meta.title) || '世界总览') + ' · 世界图（共 ' + regions.length + ' 个地区）'));

    // 精简紧凑的地区疆域底块，腾出更多空间摆放多区域
    for (var r = 0; r < regions.length; r++) {
      var reg = regions[r];
      var tInfo = TERRAINS[reg.terrain] || TERRAINS.plain;
      var rx = reg.position[0], ry = reg.position[1];
      var isHidden = fogEnabled && reg.status !== 'visited';
      svg.push('<ellipse cx="' + rx + '" cy="' + ry + '" rx="78" ry="56" fill="' + (isHidden ? '#E5DFD3' : tInfo.fill) + '" opacity="0.55" stroke="' + (isHidden ? '#B8B0A2' : tInfo.stroke) + '" stroke-width="1.2" stroke-dasharray="5,5"/>');
    }

    // 跨区干线
    var links = (mapData.atlas && mapData.atlas.links) || [];
    for (var l = 0; l < links.length; l++) {
      var lk = links[l];
      var fromReg = regMap[lk.from];
      var toReg = regMap[lk.to];
      if (!fromReg || !toReg) continue;
      var x1 = fromReg.position[0], y1 = fromReg.position[1];
      var x2 = toReg.position[0], y2 = toReg.position[1];
      var mx = Math.round((x1 + x2) / 2), my = Math.round((y1 + y2) / 2);
      var bothVisited = fromReg.status === 'visited' && toReg.status === 'visited';

      svg.push('<g class="map-link-group" data-link-id="' + escapeXml(lk.id) + '">');
      svg.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (bothVisited || !fogEnabled ? '#6F5E48' : '#ABA293') + '" stroke-width="2.8" stroke-dasharray="' + (bothVisited || !fogEnabled ? '9,5' : '4,6') + '" stroke-linecap="round"/>');
      if (lk.label) {
        var tagW = Math.max(58, lk.label.length * 12 + 16);
        svg.push('<rect x="' + (mx - tagW / 2) + '" y="' + (my - 11) + '" width="' + tagW + '" height="20" rx="10" fill="#FAF6EE" stroke="#C8BBA6" stroke-width="1"/>');
        svg.push('<text x="' + mx + '" y="' + (my + 3) + '" text-anchor="middle" font-size="11" fill="#5A4D3C">' + escapeXml(lk.label) + '</text>');
      }
      svg.push('</g>');
    }

    // 地区节点（紧凑比例，方便同屏容纳 10+ 区域）
    for (var k = 0; k < regions.length; k++) {
      var node = regions[k];
      var nx = node.position[0], ny = node.position[1];
      var ter = TERRAINS[node.terrain] || TERRAINS.plain;
      var selected = state.selectedKey === node.key;
      var hasPlayer = playerRegionKey === node.key;
      var subLocs = getLocationsInRegion(mapData, node.key);
      var visitedCount = subLocs.filter(function (s) { return s.status === 'visited'; }).length;
      var obscured = fogEnabled && node.status !== 'visited';

      svg.push('<g class="map-node region-node' + (selected ? ' is-selected' : '') + '" data-node-key="' + escapeXml(node.key) + '" data-node-scale="region" tabindex="0" role="button" aria-label="地区：' + escapeXml(node.name) + '">');
      if (selected) {
        svg.push('<circle cx="' + nx + '" cy="' + ny + '" r="37" fill="none" stroke="#C84B31" stroke-width="2.4" stroke-dasharray="5,3"/>');
      }
      svg.push('<circle cx="' + nx + '" cy="' + ny + '" r="30" fill="' + (obscured ? '#ECE7DD' : '#FFFDF9') + '" stroke="' + (selected ? '#C84B31' : ter.stroke) + '" stroke-width="' + (selected ? '2.8' : '2.2') + '"/>');
      svg.push('<circle cx="' + nx + '" cy="' + ny + '" r="24" fill="' + (obscured ? '#E2DDD2' : ter.fill) + '"/>');
      svg.push(renderTerrainGlyph(node.terrain, nx, ny - 1, obscured ? '#8E877B' : ter.accent));

      // 紧凑铭牌
      var boxW = Math.max(106, node.name.length * 14.5 + 26);
      svg.push('<rect x="' + (nx - boxW / 2) + '" y="' + (ny + 35) + '" width="' + boxW + '" height="34" rx="7" fill="#22272E" opacity="0.93"/>');
      svg.push('<text x="' + nx + '" y="' + (ny + 50) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#FAF6EE">' + escapeXml(node.name) + '</text>');
      svg.push('<text x="' + nx + '" y="' + (ny + 64) + '" text-anchor="middle" font-size="10.5" fill="#D5C9B6">' + escapeXml(ter.label) + ' · ' + visitedCount + '/' + subLocs.length + ' 已探</text>');

      if (hasPlayer) {
        svg.push('<g transform="translate(' + (nx + 24) + ',' + (ny - 24) + ')">');
        svg.push('<rect x="-22" y="-10" width="44" height="20" rx="10" fill="#C84B31" stroke="#FFFDF9" stroke-width="1.6"/>');
        svg.push('<text x="0" y="3" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">当前</text>');
        svg.push('</g>');
      } else if (node.status !== 'visited') {
        svg.push('<g transform="translate(' + (nx + 24) + ',' + (ny - 24) + ')">');
        svg.push('<rect x="-21" y="-10" width="42" height="18" rx="9" fill="#7D7466"/>');
        svg.push('<text x="0" y="3" text-anchor="middle" font-size="10" fill="#FAF6EE">传闻</text>');
        svg.push('</g>');
      }
      svg.push('</g>');
    }

    svg.push('</svg>');
    return svg.join('');
  }

  // 2) 渲染地区图 SVG (支持无限网格视口与跨区出口)
  function renderRegionSvg(mapData, regionKey, uiState) {
    var state = uiState || {};
    var vb = resolveViewBox(state.viewBox, [0, 0, 1000, 620]);
    var region = findLocation(mapData, regionKey) || getRegions(mapData)[0];
    if (!region) return renderWorldSvg(mapData, uiState);

    var locs = getLocationsInRegion(mapData, region.key);
    var locMap = {};
    for (var i = 0; i < locs.length; i++) locMap[locs[i].key] = locs[i];

    var allLocsMap = {};
    var allLocs = (mapData.atlas && mapData.atlas.locations) || [];
    for (var a = 0; a < allLocs.length; a++) allLocsMap[allLocs[a].key] = allLocs[a];

    var playerKey = getPlayerLocationKey(mapData);
    var playerHier = resolveHierarchyForKey(mapData, playerKey);
    var playerDistrictKey = playerHier.districtKey || playerKey;
    var fogEnabled = !!state.playerMode && !!state.fogOfWar;

    // 计算玩家当前可一步直达的相邻片区（用于试玩模式高亮，支持玩家位于第 3 层建筑内）
    var reachableMap = {};
    if (playerDistrictKey) {
      var nbs = getConnectedNeighbors(mapData, playerDistrictKey);
      for (var n = 0; n < nbs.length; n++) reachableMap[nbs[n].target.key] = nbs[n].link;
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(function (v) { return Number(v).toFixed(1); }).join(' ') + '" role="img" aria-label="' + escapeXml(region.name) + ' 地区地图">');
    var rTerrain = TERRAINS[region.terrain] || TERRAINS.plain;
    svg.push(renderGridAndCompass(vb, 1000, region.name + '（' + rTerrain.label + '） · 地区路线图（' + locs.length + ' 处地点）'));

    // 地区内部路线 + 跨区出口虚线指引
    var links = (mapData.atlas && mapData.atlas.links) || [];
    var crossExits = [];

    for (var l = 0; l < links.length; l++) {
      var lk = links[l];
      var inFrom = locMap[lk.from];
      var inTo = locMap[lk.to];

      if (inFrom && inTo) {
        var x1 = inFrom.position[0], y1 = inFrom.position[1];
        var x2 = inTo.position[0], y2 = inTo.position[1];
        var mx = Math.round((x1 + x2) / 2), my = Math.round((y1 + y2) / 2);
        var kindInfo = LINK_KINDS[lk.kind] || LINK_KINDS.road;
        var isHighlighted = (playerDistrictKey === inFrom.key && reachableMap[inTo.key]) || (playerDistrictKey === inTo.key && reachableMap[inFrom.key]);
        var knownEdge = !fogEnabled || inFrom.status === 'visited' || inTo.status === 'visited';

        svg.push('<g class="map-link-group" data-link-id="' + escapeXml(lk.id) + '">');
        svg.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (isHighlighted ? '#C84B31' : (knownEdge ? '#6B5B45' : '#BDB4A5')) + '" stroke-width="' + (isHighlighted ? '3.4' : '2.5') + '" stroke-dasharray="' + (kindInfo.dash || (knownEdge ? '' : '4,5')) + '" stroke-linecap="round"/>');

        if (!lk.bidirectional) {
          // 单向箭头指示
          var ang = Math.atan2(y2 - y1, x2 - x1);
          var ax = Math.round(x2 - Math.cos(ang) * 34);
          var ay = Math.round(y2 - Math.sin(ang) * 34);
          var p1x = Math.round(ax - Math.cos(ang - 0.45) * 10);
          var p1y = Math.round(ay - Math.sin(ang - 0.45) * 10);
          var p2x = Math.round(ax - Math.cos(ang + 0.45) * 10);
          var p2y = Math.round(ay - Math.sin(ang + 0.45) * 10);
          svg.push('<polygon points="' + ax + ',' + ay + ' ' + p1x + ',' + p1y + ' ' + p2x + ',' + p2y + '" fill="#6B5B45"/>');
        }

        if (lk.label && knownEdge) {
          var lw = Math.max(58, lk.label.length * 12 + 16);
          svg.push('<rect x="' + (mx - lw / 2) + '" y="' + (my - 11) + '" width="' + lw + '" height="20" rx="10" fill="#FAF6EE" stroke="' + (isHighlighted ? '#D97F6C' : '#CFC2AC') + '" stroke-width="1"/>');
          svg.push('<text x="' + mx + '" y="' + (my + 3) + '" text-anchor="middle" font-size="11" fill="#5A4D3C">' + escapeXml(lk.label) + '</text>');
        }
        svg.push('</g>');
      } else if ((inFrom && allLocsMap[lk.to] && allLocsMap[lk.to].scale !== 'region') ||
                 (inTo && lk.bidirectional && allLocsMap[lk.from] && allLocsMap[lk.from].scale !== 'region')) {
        var localLoc = inFrom || inTo;
        var remoteLoc = inFrom ? allLocsMap[lk.to] : allLocsMap[lk.from];
        var remoteReg = allLocsMap[remoteLoc.parent];
        if (remoteReg && remoteReg.scale === 'region' && remoteReg.key !== region.key) {
          crossExits.push({ local: localLoc, remote: remoteLoc, remoteRegion: remoteReg, link: lk });
        }
      }
    }

    // 绘制跨区门户提示标牌（不强锁 65..935，跟着大画布门户节点坐标走）
    for (var c = 0; c < crossExits.length; c++) {
      var ce = crossExits[c];
      var lx = ce.local.position[0];
      var ly = ce.local.position[1];
      var edgeX = lx >= 500 ? lx + 122 : lx - 122;
      var edgeY = ly + (c % 2 === 0 ? -56 : 56);
      var gateText = '⇄ ' + (ce.remoteRegion ? ce.remoteRegion.name + '·' : '') + ce.remote.name;
      var gw = Math.max(106, gateText.length * 11.5 + 20);

      svg.push('<g class="cross-region-exit" data-node-key="' + escapeXml(ce.remote.key) + '" data-cross-region="' + escapeXml(ce.remote.parent || '') + '" role="button" tabindex="0">');
      svg.push('<line x1="' + lx + '" y1="' + ly + '" x2="' + edgeX + '" y2="' + edgeY + '" stroke="#3F7691" stroke-width="2" stroke-dasharray="5,4"/>');
      svg.push('<rect x="' + (edgeX - gw / 2) + '" y="' + (edgeY - 13) + '" width="' + gw + '" height="26" rx="13" fill="#EBF3F7" stroke="#3F7691" stroke-width="1.4"/>');
      svg.push('<text x="' + edgeX + '" y="' + (edgeY + 4) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#264D61">' + escapeXml(gateText) + '</text>');
      svg.push('</g>');
    }

    // 统计每个片区上的角色（位于某片区建筑内的角色自动汇总显示在该片区节点上）
    var actorsByLoc = {};
    var actors = (mapData.atlas && mapData.atlas.actors) || [];
    for (var ac = 0; ac < actors.length; ac++) {
      var actor = actors[ac];
      var aHier = resolveHierarchyForKey(mapData, actor.locationKey);
      var bucketKey = aHier.districtKey || actor.locationKey;
      if (!actorsByLoc[bucketKey]) actorsByLoc[bucketKey] = [];
      actorsByLoc[bucketKey].push(actor);
    }

    // 绘制地点节点
    for (var idx = 0; idx < locs.length; idx++) {
      var loc = locs[idx];
      var px = loc.position[0], py = loc.position[1];
      var terInfo = TERRAINS[loc.terrain] || rTerrain;
      var scInfo = LOCATION_SCALES[loc.scale] || LOCATION_SCALES.building;
      var isSel = state.selectedKey === loc.key;
      var isPlayerHere = playerDistrictKey === loc.key;
      var isReachable = !!reachableMap[loc.key];
      var isObscured = fogEnabled && loc.status !== 'visited' && !isReachable;

      svg.push('<g class="map-node location-node' + (isSel ? ' is-selected' : '') + (isReachable && state.playerMode ? ' is-reachable' : '') + '" data-node-key="' + escapeXml(loc.key) + '" data-node-scale="' + escapeXml(loc.scale) + '" tabindex="0" role="button" aria-label="地点：' + escapeXml(loc.name) + '">');

      var regAssets = getAssets();
      if (regAssets && typeof regAssets.renderLocationLogo === 'function') {
        svg.push(regAssets.renderLocationLogo(loc, px, py, {
          tier: 'region',
          isSelected: isSel,
          isPlayerHere: isPlayerHere,
          isReachable: !!(state.playerMode && isReachable),
          isObscured: isObscured
        }));
      } else {
        if (isSel || (state.playerMode && isReachable)) {
          svg.push('<circle cx="' + px + '" cy="' + py + '" r="34" fill="none" stroke="' + (isSel ? '#C84B31' : '#3F7691') + '" stroke-width="2.2" stroke-dasharray="4,3"/>');
        }
        if (scInfo.indoor) {
          svg.push('<rect x="' + (px - 25) + '" y="' + (py - 25) + '" width="50" height="50" rx="12" fill="' + (isObscured ? '#E6E0D4' : '#FFFDF9') + '" stroke="' + (isPlayerHere ? '#C84B31' : terInfo.stroke) + '" stroke-width="' + (isPlayerHere ? '3' : '2.2') + '"/>');
          svg.push('<rect x="' + (px - 19) + '" y="' + (py - 19) + '" width="38" height="38" rx="8" fill="' + (isObscured ? '#DDD6C8' : terInfo.fill) + '"/>');
        } else {
          svg.push('<circle cx="' + px + '" cy="' + py + '" r="26" fill="' + (isObscured ? '#E6E0D4' : '#FFFDF9') + '" stroke="' + (isPlayerHere ? '#C84B31' : terInfo.stroke) + '" stroke-width="' + (isPlayerHere ? '3' : '2.2') + '"/>');
          svg.push('<circle cx="' + px + '" cy="' + py + '" r="20" fill="' + (isObscured ? '#DDD6C8' : terInfo.fill) + '"/>');
        }
        svg.push(renderTerrainGlyph(loc.terrain, px, py - 1, isObscured ? '#968E80' : terInfo.accent));
      }

      // 地点名称牌
      var displayName = isObscured ? '未知地点（未探明）' : loc.name;
      var nw = Math.max(92, displayName.length * 13.5 + 24);
      svg.push('<rect x="' + (px - nw / 2) + '" y="' + (py + 31) + '" width="' + nw + '" height="26" rx="7" fill="' + (isPlayerHere ? '#C84B31' : '#252A32') + '" opacity="0.93"/>');
      svg.push('<text x="' + px + '" y="' + (py + 48) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="#FAF6EE">' + escapeXml(displayName) + '</text>');

      // 未到访标记
      if (loc.status !== 'visited' && !isObscured) {
        svg.push('<rect x="' + (px + 14) + '" y="' + (py - 33) + '" width="38" height="17" rx="8.5" fill="#7D7466"/>');
        svg.push('<text x="' + (px + 33) + '" y="' + (py - 21) + '" text-anchor="middle" font-size="10" fill="#FAF6EE">未访</text>');
      }

      // 角色位置徽章（玩家 + 同行 NPC）
      var hereActors = actorsByLoc[loc.key] || [];
      for (var ha = 0; ha < hereActors.length; ha++) {
        var act = hereActors[ha];
        var isP = act.actorKey === 'player';
        if (!isP && isObscured) continue;
        var badgeY = py - 38 - ha * 22;
        var bw = Math.max(48, act.displayName.length * 12 + 20);
    var isEnemy = act.faction === 'enemy';
        var actorBg = isP ? '#C84B31' : (isEnemy ? '#8B2E5A' : '#2F6680');
        svg.push('<g class="actor-token">');
        svg.push('<rect x="' + (px - bw / 2) + '" y="' + (badgeY - 10) + '" width="' + bw + '" height="20" rx="10" fill="' + actorBg + '" stroke="#FFFDF9" stroke-width="1.5"/>');
        svg.push('<text x="' + px + '" y="' + (badgeY + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">' + escapeXml(act.displayName) + '</text>');
        svg.push('</g>');
      }

      svg.push('</g>');
    }

    if (locs.length === 0) {
      var cxE = Math.round(vb[0] + vb[2] / 2);
      var cyE = Math.round(vb[1] + vb[3] / 2);
      svg.push('<g class="map-empty-hint" pointer-events="none">');
      svg.push('<rect x="' + (cxE - 230) + '" y="' + (cyE - 52) + '" width="460" height="104" rx="14" fill="#FFFDF9" opacity="0.94" stroke="#CBBCA4" stroke-width="1.5" stroke-dasharray="6,4"/>');
      svg.push('<text x="' + cxE + '" y="' + (cyE - 12) + '" text-anchor="middle" font-size="15.5" font-weight="700" fill="#3D3831">' + escapeXml(region.name) + ' · 尚未展开细化片区</text>');
      svg.push('<text x="' + cxE + '" y="' + (cyE + 15) + '" text-anchor="middle" font-size="12.5" fill="#6E6454">点击上方「更新地图」由 AI 随剧情自动长出地点，或点「编辑」手动新增</text>');
      svg.push('</g>');
    }

    svg.push('</svg>');
    return svg.join('');
  }

  // 微缩建筑俯视材质纹理、四层光影与环境光晕定义（零外部依赖，低饱和复古建筑色板）
  function renderSceneDefsAndBackdrop(vb, baseWidth, subtitle, mood) {
    var vbX = vb[0], vbY = vb[1], vbW = vb[2], vbH = vb[3];
    var scale = vbW / (baseWidth || 800);
    var pad = 40 * scale;
    var bgTone = mood === 'cool' ? '#E5EAEF' : (mood === 'warm' ? '#EDE6DA' : '#ECE9E1');

    var d = [];
    d.push('<defs>');
    d.push('<filter id="scene-shadow" x="-15%" y="-15%" width="140%" height="140%"><feDropShadow dx="2.4" dy="3.4" stdDeviation="2.4" flood-color="#1E232A" flood-opacity="0.17"/></filter>');
    d.push('<filter id="soft-shadow" x="-15%" y="-15%" width="140%" height="140%"><feDropShadow dx="1.4" dy="2.2" stdDeviation="1.6" flood-color="#1E232A" flood-opacity="0.13"/></filter>');
    d.push('<radialGradient id="glow-warm" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#F2D492" stop-opacity="0.72"/><stop offset="55%" stop-color="#F2D492" stop-opacity="0.24"/><stop offset="100%" stop-color="#F2D492" stop-opacity="0"/></radialGradient>');
    d.push('<radialGradient id="glow-cyan" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#7CD3E6" stop-opacity="0.55"/><stop offset="60%" stop-color="#7CD3E6" stop-opacity="0.18"/><stop offset="100%" stop-color="#7CD3E6" stop-opacity="0"/></radialGradient>');
    d.push('<radialGradient id="glow-steam" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>');

    // 低饱和自然建筑材质图案
    d.push('<pattern id="mat-wood" width="28" height="14" patternUnits="userSpaceOnUse"><rect width="28" height="14" fill="#CBB087"/><path d="M0 14H28M14 0V14" stroke="#B6996E" stroke-width="0.75" opacity="0.75"/><path d="M2 7H12M16 4H26" stroke="#DEC7A2" stroke-width="0.6" opacity="0.55"/></pattern>');
    d.push('<pattern id="mat-grass" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#C6D4B0"/><circle cx="7" cy="9" r="1.1" fill="#A9BC8E" opacity="0.7"/><circle cx="20" cy="19" r="1.3" fill="#A9BC8E" opacity="0.6"/><path d="M13 6 L14 4 M24 12 L25 10" stroke="#99AE7E" stroke-width="0.8" opacity="0.5"/></pattern>');
    d.push('<pattern id="mat-forest" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#98B184"/><circle cx="10" cy="10" r="9" fill="#88A374" opacity="0.65"/><circle cx="24" cy="23" r="10" fill="#7D9969" opacity="0.55"/><path d="M6 7 Q10 4 14 7" fill="none" stroke="#B8CEA6" stroke-width="1" opacity="0.6"/></pattern>');
    d.push('<pattern id="mat-water" width="42" height="20" patternUnits="userSpaceOnUse"><rect width="42" height="20" fill="#8FBEC2"/><path d="M2 10 Q11 6 21 10 T40 10" fill="none" stroke="#78ACB0" stroke-width="1.2" opacity="0.85"/><path d="M8 5 Q14 3 20 5" fill="none" stroke="#D2ECEE" stroke-width="0.9" opacity="0.55"/></pattern>');
    d.push('<pattern id="mat-asphalt" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#B9BFC5"/><circle cx="5" cy="7" r="0.8" fill="#A3ABB3" opacity="0.7"/><circle cx="16" cy="15" r="0.8" fill="#CFD5DB" opacity="0.6"/></pattern>');
    d.push('<pattern id="mat-stone" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#CFD2C7"/><path d="M24 0H0V24" fill="none" stroke="#BCC0B3" stroke-width="0.85"/><path d="M2 2H22" stroke="#E2E5DC" stroke-width="0.6" opacity="0.6"/></pattern>');
    d.push('<pattern id="mat-tile" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#D5DACF"/><path d="M20 0H0V20" fill="none" stroke="#C0C7B8" stroke-width="0.75"/></pattern>');
    d.push('<pattern id="mat-marble" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#DDE1DA"/><path d="M32 0H0V32" fill="none" stroke="#CAD0C5" stroke-width="0.8"/><path d="M4 26 Q14 20 26 8" fill="none" stroke="#ECEFE9" stroke-width="1" opacity="0.65"/></pattern>');
    d.push('<pattern id="mat-concrete" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#CACCC6"/><path d="M0 22L22 0" stroke="#BABDB6" stroke-width="0.6" opacity="0.55"/></pattern>');
    d.push('<pattern id="mat-glass" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#B6D3D6"/><path d="M0 16L16 0" stroke="#E4F2F4" stroke-width="1.2" opacity="0.65"/></pattern>');
    d.push('<pattern id="mat-snow" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#E4ECEA"/><path d="M4 16 Q13 13 22 16" fill="none" stroke="#CBD8D8" stroke-width="1.1"/><circle cx="24" cy="8" r="1" fill="#FFFFFF" opacity="0.8"/></pattern>');
    d.push('<pattern id="mat-metal" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#ABBBC0"/><path d="M0 9H18" stroke="#96A8AE" stroke-width="0.8"/><path d="M0 1H18" stroke="#C7D5D9" stroke-width="0.6" opacity="0.7"/></pattern>');
    d.push('<pattern id="mat-terracotta" width="16" height="10" patternUnits="userSpaceOnUse"><rect width="16" height="10" fill="#C98F79"/><path d="M0 10H16M8 0V10" stroke="#B27660" stroke-width="0.7" opacity="0.65"/></pattern>');
    d.push('<pattern id="mat-sand" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#DCD0AC"/><circle cx="6" cy="6" r="0.8" fill="#C4B68C"/><circle cx="15" cy="14" r="0.9" fill="#C4B68C"/></pattern>');
    d.push('<pattern id="mat-carpet" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#B8A296"/><path d="M0 7H14M7 0V14" stroke="#A68F82" stroke-width="0.5" opacity="0.45"/></pattern>');
    d.push('<pattern id="mat-track" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#C6D4B0"/></pattern>');
    d.push('<pattern id="mat-rail" width="16" height="24" patternUnits="userSpaceOnUse"><rect width="16" height="24" fill="#C9C5BB"/><rect x="6" y="2" width="4" height="20" fill="#8E8477" opacity="0.75"/></pattern>');
    var extraAssets = getAssets();
    if (extraAssets && typeof extraAssets.getExtraDefs === 'function') {
      d.push(extraAssets.getExtraDefs());
    }
    d.push('</defs>');

    // 素雅微缩建筑底纸（不铺工程方格，视觉全留给建筑、河流与家具）
    d.push('<rect x="' + (vbX - pad) + '" y="' + (vbY - pad) + '" width="' + (vbW + pad * 2) + '" height="' + (vbH + pad * 2) + '" fill="' + bgTone + '"/>');
    return d.join('');
  }

  function renderSceneHudOverlay(vb, baseWidth, subtitle) {
    var vbX = vb[0], vbY = vb[1], vbW = vb[2];
    var scale = vbW / (baseWidth || 800);
    var d = [];
    // 右上角方位标与左上角标题置于最上层，绝不被户外地貌边角遮挡
    var cx = vbX + vbW - 34 * scale;
    var cy = vbY + 32 * scale;
    d.push('<g aria-hidden="true" opacity="0.9" pointer-events="none" transform="translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ') scale(' + scale.toFixed(3) + ')">');
    d.push('<circle cx="0" cy="0" r="15" fill="#FAF8F3" stroke="#8F877B" stroke-width="1.1"/>');
    d.push('<polygon points="0,-10 3.8,0 0,-2.2 -3.8,0" fill="#B84B36"/>');
    d.push('<polygon points="0,10 3.8,0 0,2.2 -3.8,0" fill="#8C8376"/>');
    d.push('<text x="0" y="-17" text-anchor="middle" font-size="10" font-weight="700" fill="#524B42">北</text>');
    d.push('</g>');

    if (subtitle) {
      var pillW = Math.max(120, subtitle.length * 12.2 + 24) * scale;
      d.push('<g pointer-events="none">');
      d.push('<rect x="' + (vbX + 14 * scale).toFixed(1) + '" y="' + (vbY + 10 * scale).toFixed(1) + '" width="' + pillW.toFixed(1) + '" height="' + (24 * scale).toFixed(1) + '" rx="' + (12 * scale).toFixed(1) + '" fill="#FAF8F3" opacity="0.88" stroke="#C5BEB0" stroke-width="' + (1 * scale).toFixed(2) + '"/>');
      d.push('<text x="' + (vbX + 24 * scale).toFixed(1) + '" y="' + (vbY + 26 * scale).toFixed(1) + '" font-size="' + (12 * scale).toFixed(1) + '" font-weight="700" fill="#3D3831">' + escapeXml(subtitle) + '</text>');
      d.push('</g>');
    }
    return d.join('');
  }

  // 第 3 层：片区「建筑图」无限网格路线网渲染（与地区图同源逻辑，支持建筑/楼层无限延伸、可复用语义 LOGO 与跨片区出口）
  function renderBuildingSvg(mapData, districtKey, opts) {
    opts = opts || {};
    var selectedKey = opts.selectedKey || '';
    var fogOfWar = opts.fogOfWar !== false;
    var mode = opts.mode || 'play';
    var fogEnabled = (mode === 'play' || !!opts.playerMode) && !!fogOfWar;
    var vb = resolveViewBox(opts.viewBox, [0, 0, 1000, 620]);

    var district = findLocation(mapData, districtKey);
    if (!district) {
      var emptySvg = [];
      emptySvg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(function (v) { return Number(v).toFixed(1); }).join(' ') + '" role="img" aria-label="建筑图（暂无片区）">');
      emptySvg.push(renderGridAndCompass(vb, 1000, '建筑与楼层路线图 · 尚未选定片区'));
      var ex0 = Math.round(vb[0] + vb[2] / 2), ey0 = Math.round(vb[1] + vb[3] / 2);
      emptySvg.push('<g class="map-empty-hint" pointer-events="none">');
      emptySvg.push('<rect x="' + (ex0 - 220) + '" y="' + (ey0 - 48) + '" width="440" height="96" rx="14" fill="#FFFDF9" opacity="0.94" stroke="#CBBCA4" stroke-width="1.5" stroke-dasharray="6,4"/>');
      emptySvg.push('<text x="' + ex0 + '" y="' + (ey0 - 8) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#3D3831">当前地区还没有细化片区与建筑</text>');
      emptySvg.push('<text x="' + ex0 + '" y="' + (ey0 + 18) + '" text-anchor="middle" font-size="12.5" fill="#6E6454">点击「更新地图」由 AI 随剧情生成，或切回「地区图」手动新增</text>');
      emptySvg.push('</g></svg>');
      return emptySvg.join('');
    }
    var reg = findLocation(mapData, district.parent);
    var buildings = ensureBuildingsForDistrict(mapData, district.key);
    var bMap = {};
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (var bi = 0; bi < buildings.length; bi++) {
      bMap[buildings[bi].key] = buildings[bi];
      var bpPos = buildings[bi].position || [500, 310];
      if (bpPos[0] < minX) minX = bpPos[0];
      if (bpPos[0] > maxX) maxX = bpPos[0];
      if (bpPos[1] < minY) minY = bpPos[1];
      if (bpPos[1] > maxY) maxY = bpPos[1];
    }
    if (!Number.isFinite(minX)) { minX = 240; maxX = 760; minY = 180; maxY = 440; }

    var playerLocKey = getPlayerLocationKey(mapData);
    var actors = (mapData.atlas && mapData.atlas.actors) || [];
    var links = (mapData.atlas && mapData.atlas.links) || [];
    var bLinks = links.filter(function (lk) { return bMap[lk.from] && bMap[lk.to]; });

    // 统计站在每个建筑/楼层上的角色
    var actorsByBld = {};
    for (var ai = 0; ai < actors.length; ai++) {
      var ac = actors[ai];
      var ak = bMap[ac.locationKey] ? ac.locationKey : (ac.locationKey === district.key && buildings[0] ? buildings[0].key : '');
      if (ak) {
        if (!actorsByBld[ak]) actorsByBld[ak] = [];
        actorsByBld[ak].push(ac);
      }
    }

    // 计算玩家当前一步可达的相邻建筑/楼层
    var activePlayerBldKey = bMap[playerLocKey] ? playerLocKey : (playerLocKey === district.key && buildings[0] ? buildings[0].key : '');
    var reachableMap = {};
    if (activePlayerBldKey) {
      for (var rl = 0; rl < bLinks.length; rl++) {
        var rlk = bLinks[rl];
        if (rlk.from === activePlayerBldKey) reachableMap[rlk.to] = rlk;
        else if (rlk.bidirectional && rlk.to === activePlayerBldKey) reachableMap[rlk.from] = rlk;
      }
    }

    // 与本片区相连的相邻片区（动态挂在建筑网外围，双击可跨片区切换）
    var neighborDistricts = [];
    for (var nl = 0; nl < links.length; nl++) {
      var lkD = links[nl];
      if (lkD.from === district.key || lkD.to === district.key) {
        var otherKey = lkD.from === district.key ? lkD.to : lkD.from;
        var otherLoc = findLocation(mapData, otherKey);
        if (otherLoc && otherLoc.scale !== 'region' && otherLoc.scale !== 'world' && !bMap[otherLoc.key]) {
          neighborDistricts.push({ target: otherLoc, label: lkD.label || '邻近片区' });
        }
      }
    }

    var titleText = (reg ? reg.name + ' · ' : '') + district.name + ' · 建筑与楼层路线图（' + buildings.length + ' 处）';
    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(function (v) { return Number(v).toFixed(1); }).join(' ') + '" role="img" aria-label="' + escapeXml(district.name) + ' 建筑与楼层路线图">');
    svg.push(renderGridAndCompass(vb, 1000, titleText));

    // 1. 建筑与楼层间的路线/楼梯/连廊连线（同地区图清晰路线语义）
    svg.push('<g class="layer-building-links">');
    for (var li = 0; li < bLinks.length; li++) {
      var lk = bLinks[li];
      var a = bMap[lk.from], b = bMap[lk.to];
      var x1 = a.position[0], y1 = a.position[1];
      var x2 = b.position[0], y2 = b.position[1];
      var mx = Math.round((x1 + x2) / 2), my = Math.round((y1 + y2) / 2);
      var kindInfo = LINK_KINDS[lk.kind] || LINK_KINDS.path;
      var isHighlighted = (activePlayerBldKey === a.key && reachableMap[b.key]) || (activePlayerBldKey === b.key && reachableMap[a.key]);
      var knownEdge = !fogEnabled || a.status === 'visited' || b.status === 'visited';
      var isStair = lk.kind === 'stairs' || /楼梯|电梯|楼层|上楼|下楼/.test(lk.label || '');

      svg.push('<g class="map-link-group" data-link-id="' + escapeXml(lk.id) + '">');
      svg.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (isHighlighted ? '#C84B31' : (isStair ? '#3F7691' : (knownEdge ? '#6B5B45' : '#BDB4A5'))) + '" stroke-width="' + (isHighlighted ? '3.4' : '2.6') + '" stroke-dasharray="' + (isStair ? '4,4' : (kindInfo.dash || (knownEdge ? '' : '4,5'))) + '" stroke-linecap="round"/>');
      if (lk.label && knownEdge) {
        var lw = Math.max(48, lk.label.length * 11.5 + 16);
        svg.push('<rect x="' + (mx - lw / 2) + '" y="' + (my - 11) + '" width="' + lw + '" height="20" rx="10" fill="#FAF6EE" stroke="' + (isHighlighted ? '#D97F6C' : (isStair ? '#7BA5B8' : '#CFC2AC')) + '" stroke-width="1"/>');
        svg.push('<text x="' + mx + '" y="' + (my + 3) + '" text-anchor="middle" font-size="11" fill="' + (isStair ? '#264D61' : '#5A4D3C') + '">' + escapeXml(lk.label) + '</text>');
      }
      svg.push('</g>');
    }
    svg.push('</g>');

    // 2. 动态外围跨片区出口标牌（跟随建筑网包围盒自动避让，双击跨片区跳转）
    svg.push('<g class="layer-cross-districts">');
    var midX = Math.round((minX + maxX) / 2);
    var edgeSlots = [
      [Math.round(minX - 95), Math.round(maxY + 86)],
      [Math.round(maxX + 95), Math.round(maxY + 86)],
      [Math.round(maxX + 95), Math.round(minY - 76)],
      [Math.round(minX - 95), Math.round(minY - 76)],
      [midX, Math.round(maxY + 102)]
    ];
    for (var nd = 0; nd < Math.min(4, neighborDistricts.length); nd++) {
      var nItem = neighborDistricts[nd];
      var ep = edgeSlots[nd];
      var cTxt = '⇄ ' + nItem.target.name;
      var cw = Math.max(92, cTxt.length * 11.5 + 22);
      svg.push('<g class="cross-district-exit" data-node-key="' + escapeXml(nItem.target.key) + '" data-cross-district="' + escapeXml(nItem.target.key) + '" role="button" tabindex="0" style="cursor:pointer;">');
      svg.push('<rect x="' + (ep[0] - cw / 2).toFixed(1) + '" y="' + (ep[1] - 13).toFixed(1) + '" width="' + cw + '" height="26" rx="13" fill="#EBF3F7" stroke="#3F7691" stroke-width="1.4"/>');
      svg.push('<text x="' + ep[0] + '" y="' + (ep[1] + 4) + '" text-anchor="middle" font-size="11.2" font-weight="600" fill="#264D61">' + escapeXml(cTxt) + '</text>');
      svg.push('</g>');
    }
    svg.push('</g>');

    // 3. 每栋建筑 / 楼层节点（用可复用语义矢量 LOGO 徽章代替圆圈 + 名称牌 + 人物徽章）
    var bldAssets = getAssets();
    svg.push('<g class="layer-building-nodes">');
    for (var n = 0; n < buildings.length; n++) {
      var bld = buildings[n];
      var bx = bld.position[0], by = bld.position[1];
      var isSelected = bld.key === selectedKey;
      var isPlayerHere = bld.key === activePlayerBldKey;
      var isReachable = !!reachableMap[bld.key];
      var isVisited = bld.status === 'visited' || isPlayerHere;
      var isObscured = fogEnabled && !isVisited && !isReachable;

      svg.push('<g class="map-node map-building-node' + (isSelected ? ' is-selected' : '') + (isReachable ? ' is-reachable' : '') + '" data-node-key="' + escapeXml(bld.key) + '" data-scale="building" tabindex="0" role="button" aria-label="建筑：' + escapeXml(bld.name) + '" style="cursor:pointer;">');

      if (bldAssets && typeof bldAssets.renderLocationLogo === 'function') {
        svg.push(bldAssets.renderLocationLogo(bld, bx, by, {
          tier: 'building',
          isSelected: isSelected,
          isPlayerHere: isPlayerHere,
          isReachable: isReachable,
          isObscured: isObscured
        }));
      } else {
        svg.push('<rect x="' + (bx - 25) + '" y="' + (by - 25) + '" width="50" height="50" rx="12" fill="#FFFDF9" stroke="' + (isPlayerHere ? '#C84B31' : '#6E5233') + '" stroke-width="2.2"/>');
        svg.push(renderTerrainGlyph(bld.terrain || 'urban', bx, by - 1, '#5A4D3C'));
      }

      // 底部建筑名称铭牌
      var displayName = isObscured ? '未知建筑（未探明）' : bld.name;
      var tagW = Math.max(96, displayName.length * 13 + 24);
      svg.push('<rect x="' + (bx - tagW / 2).toFixed(1) + '" y="' + (by + 31) + '" width="' + tagW + '" height="26" rx="7" fill="' + (isPlayerHere ? '#C84B31' : '#252A32') + '" opacity="0.93"/>');
      svg.push('<text x="' + bx + '" y="' + (by + 48) + '" text-anchor="middle" font-size="12.2" font-weight="600" fill="#FAF6EE">' + escapeXml(displayName) + '</text>');

      // 未访标记（仅在未探索时显示，已探全部简洁清爽）
      if (!isVisited && !isObscured) {
        svg.push('<rect x="' + (bx + 15) + '" y="' + (by - 33) + '" width="36" height="17" rx="8.5" fill="#7D7466"/>');
        svg.push('<text x="' + (bx + 33) + '" y="' + (by - 21) + '" text-anchor="middle" font-size="10" fill="#FAF6EE">未访</text>');
      }

      // 站在此建筑/楼层的主角与 NPC 徽章（与地区图样式完全统一）
      var hereActors = actorsByBld[bld.key] || [];
      for (var ha = 0; ha < hereActors.length; ha++) {
        var act = hereActors[ha];
        var isP = act.actorKey === 'player';
        if (!isP && isObscured) continue;
        var badgeY = by - 38 - ha * 22;
        var bw = Math.max(48, (act.displayName || '人').length * 12 + 20);
        var isEnemyB = act.faction === 'enemy';
        var actorBgB = isP ? '#C84B31' : (isEnemyB ? '#8B2E5A' : '#2F6680');
        svg.push('<g class="actor-token">');
        svg.push('<rect x="' + (bx - bw / 2) + '" y="' + (badgeY - 10) + '" width="' + bw + '" height="20" rx="10" fill="' + actorBgB + '" stroke="#FFFDF9" stroke-width="1.5"/>');
        svg.push('<text x="' + bx + '" y="' + (badgeY + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">' + escapeXml(act.displayName || '角色') + '</text>');
        svg.push('</g>');
      }

      svg.push('</g>');
    }
    svg.push('</g>');

    if (buildings.length === 0) {
      var bcx = Math.round(vb[0] + vb[2] / 2);
      var bcy = Math.round(vb[1] + vb[3] / 2);
      svg.push('<g class="map-empty-hint" pointer-events="none">');
      svg.push('<rect x="' + (bcx - 225) + '" y="' + (bcy - 48) + '" width="450" height="96" rx="14" fill="#FFFDF9" opacity="0.94" stroke="#CBBCA4" stroke-width="1.5" stroke-dasharray="6,4"/>');
      svg.push('<text x="' + bcx + '" y="' + (bcy - 8) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#3D3831">' + escapeXml(district.name) + ' · 暂无细化建筑/楼层</text>');
      svg.push('<text x="' + bcx + '" y="' + (bcy + 18) + '" text-anchor="middle" font-size="12.5" fill="#6E6454">随剧情推进 AI 会自动展开室内建筑，也可点「编辑」手动添加</text>');
      svg.push('</g>');
    }

    svg.push('</svg>');
    return svg.join('');
  }

  function pointsToPolylinePath(pts, closed) {
    if (!Array.isArray(pts) || pts.length < 2) return '';
    var parts = ['M ' + pts[0][0] + ' ' + pts[0][1]];
    for (var i = 1; i < pts.length; i++) {
      parts.push('L ' + pts[i][0] + ' ' + pts[i][1]);
    }
    if (closed) parts.push('Z');
    return parts.join(' ');
  }

  function pointsToSmoothCurvePath(pts, closed) {
    if (!Array.isArray(pts) || pts.length < 2) return '';
    if (pts.length === 2) return pointsToPolylinePath(pts, closed);
    var parts = [];
    if (closed) {
      var last = pts[pts.length - 1];
      var startMidX = (last[0] + pts[0][0]) / 2;
      var startMidY = (last[1] + pts[0][1]) / 2;
      parts.push('M ' + startMidX.toFixed(1) + ' ' + startMidY.toFixed(1));
      for (var i = 0; i < pts.length; i++) {
        var next = pts[(i + 1) % pts.length];
        var mx = (pts[i][0] + next[0]) / 2;
        var my = (pts[i][1] + next[1]) / 2;
        parts.push('Q ' + pts[i][0] + ' ' + pts[i][1] + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1));
      }
      parts.push('Z');
    } else {
      parts.push('M ' + pts[0][0] + ' ' + pts[0][1]);
      for (var j = 1; j < pts.length - 1; j++) {
        var nx = (pts[j][0] + pts[j + 1][0]) / 2;
        var ny = (pts[j][1] + pts[j + 1][1]) / 2;
        parts.push('Q ' + pts[j][0] + ' ' + pts[j][1] + ' ' + nx.toFixed(1) + ' ' + ny.toFixed(1));
      }
      var end = pts[pts.length - 1];
      parts.push('L ' + end[0] + ' ' + end[1]);
    }
    return parts.join(' ');
  }

  function resolveMaterialFill(material, fallbackFill) {
    if (material && /^(wood|grass|forest|water|asphalt|stone|tile|marble|concrete|glass|snow|metal|terracotta|sand|carpet|track|rail)$/.test(material)) {
      return 'url(#mat-' + material + ')';
    }
    var extraAssets = getAssets();
    if (extraAssets && typeof extraAssets.resolveExtraMaterial === 'function') {
      var extraMat = extraAssets.resolveExtraMaterial(material);
      if (extraMat) return extraMat;
    }
    return fallbackFill;
  }

  // 精细俯视微缩构件细节渲染（高光边 shine + 接缝暗线 seam + 建筑/家具内部结构）
  function renderRectArchitecturalDetail(detail, rx, ry, rw, rh) {
    var out = [];
    // 通用左上受光高光边（让每一块建筑与家具具备微缩模型立体感）
    if (detail !== 'crosswalk' && detail !== 'door-swing' && detail !== 'glass-wall') {
      out.push('<path d="M ' + (rx + 2) + ' ' + (ry + rh - 3) + ' V ' + (ry + 2) + ' H ' + (rx + rw - 3) + '" fill="none" stroke="#FFFFFF" stroke-width="1.3" opacity="0.46"/>');
    }

    if (detail === 'pitched-roof' || detail === 'shrine-roof') {
      // 日式坡屋顶：左上受光坡面 + 右下微暗背光坡面 + 屋脊线与四条斜脊
      var insetX = Math.min(rw * 0.22, 22);
      var insetY = Math.min(rh * 0.28, 18);
      var horiz = rw >= rh;
      if (horiz) {
        var r1x = rx + insetX, r2x = rx + rw - insetX, rmy = ry + rh / 2;
        // 下半背光坡面微暗遮罩
        out.push('<polygon points="' + r1x + ',' + rmy + ' ' + r2x + ',' + rmy + ' ' + (rx + rw - 2) + ',' + (ry + rh - 2) + ' ' + (rx + 2) + ',' + (ry + rh - 2) + '" fill="#2A2622" opacity="0.12"/>');
        // 上半受光高光
        out.push('<polygon points="' + (rx + 2) + ',' + (ry + 2) + ' ' + (rx + rw - 2) + ',' + (ry + 2) + ' ' + r2x + ',' + rmy + ' ' + r1x + ',' + rmy + '" fill="#FFFFFF" opacity="0.16"/>');
        // 四条斜脊与主脊梁
        out.push('<path d="M ' + (rx + 2) + ' ' + (ry + 2) + ' L ' + r1x + ' ' + rmy + ' L ' + (rx + 2) + ' ' + (ry + rh - 2) + ' M ' + (rx + rw - 2) + ' ' + (ry + 2) + ' L ' + r2x + ' ' + rmy + ' L ' + (rx + rw - 2) + ' ' + (ry + rh - 2) + '" stroke="#4E4337" stroke-width="1.1" opacity="0.55"/>');
        out.push('<line x1="' + r1x + '" y1="' + rmy + '" x2="' + r2x + '" y2="' + rmy + '" stroke="' + (detail === 'shrine-roof' ? '#7E3524' : '#4E4337') + '" stroke-width="2.4" stroke-linecap="round"/>');
      } else {
        var rmx = rx + rw / 2, r1y = ry + insetY, r2y = ry + rh - insetY;
        out.push('<polygon points="' + rmx + ',' + r1y + ' ' + (rx + rw - 2) + ',' + (ry + 2) + ' ' + (rx + rw - 2) + ',' + (ry + rh - 2) + ' ' + rmx + ',' + r2y + '" fill="#2A2622" opacity="0.12"/>');
        out.push('<path d="M ' + (rx + 2) + ' ' + (ry + 2) + ' L ' + rmx + ' ' + r1y + ' L ' + (rx + rw - 2) + ' ' + (ry + 2) + ' M ' + (rx + 2) + ' ' + (ry + rh - 2) + ' L ' + rmx + ' ' + r2y + ' L ' + (rx + rw - 2) + ' ' + (ry + rh - 2) + '" stroke="#4E4337" stroke-width="1.1" opacity="0.55"/>');
        out.push('<line x1="' + rmx + '" y1="' + r1y + '" x2="' + rmx + '" y2="' + r2y + '" stroke="#4E4337" stroke-width="2.2"/>');
      }
      if (detail === 'shrine-roof') {
        out.push('<rect x="' + (rx + 5) + '" y="' + (ry + 5) + '" width="' + Math.max(8, rw - 10) + '" height="' + Math.max(8, rh - 10) + '" fill="none" stroke="#8C3B28" stroke-width="1.2" opacity="0.65"/>');
      }

    } else if (detail === 'modern-roof' || detail === 'roof') {
      // 现代平顶建筑：女儿墙内檐 + 玻璃采光天窗 + 屋顶空调/机电箱
      out.push('<rect x="' + (rx + 6) + '" y="' + (ry + 6) + '" width="' + Math.max(10, rw - 12) + '" height="' + Math.max(10, rh - 12) + '" rx="2" fill="#DBDCD7" stroke="#8E928C" stroke-width="1"/>');
      if (rw >= 90 && rh >= 52) {
        var skyW = Math.min(rw * 0.42, 74);
        var skyH = Math.min(rh * 0.36, 28);
        var sx = rx + 14, sy = ry + 13;
        out.push('<rect x="' + sx + '" y="' + sy + '" width="' + skyW.toFixed(1) + '" height="' + skyH.toFixed(1) + '" rx="2" fill="url(#mat-glass)" stroke="#6C878B" stroke-width="1"/>');
        // 屋顶设备间与风机
        var mx = rx + rw - 32, my = ry + rh - 26;
        out.push('<rect x="' + mx + '" y="' + my + '" width="19" height="14" rx="2" fill="#B2B7B9" stroke="#70777B" stroke-width="0.9"/>');
        out.push('<circle cx="' + (mx + 6) + '" cy="' + (my + 7) + '" r="3.5" fill="none" stroke="#5A6166" stroke-width="0.9"/>');
      }

    } else if (detail === 'workstation-row') {
      // 现代办公工位排：长桌 + 显示器 + 旋转办公椅
      var cols = Math.max(2, Math.min(4, Math.floor((rw - 8) / 34)));
      var cellW = (rw - 10) / cols;
      out.push('<rect x="' + (rx + 4) + '" y="' + (ry + 4) + '" width="' + (rw - 8) + '" height="' + Math.round(rh * 0.56) + '" rx="3" fill="#D4C7B4" stroke="#857B6E" stroke-width="1"/>');
      for (var c = 0; c < cols; c++) {
        var dx = rx + 5 + c * cellW;
        if (c > 0) out.push('<line x1="' + dx.toFixed(1) + '" y1="' + (ry + 5) + '" x2="' + dx.toFixed(1) + '" y2="' + (ry + Math.round(rh * 0.56) + 3) + '" stroke="#9C9284" stroke-width="0.9"/>');
        // 显示器与键盘
        var mCx = dx + cellW / 2;
        out.push('<rect x="' + (mCx - 9).toFixed(1) + '" y="' + (ry + 8) + '" width="18" height="4.5" rx="1" fill="#46525C"/>');
        out.push('<rect x="' + (mCx - 6).toFixed(1) + '" y="' + (ry + 15) + '" width="12" height="3" rx="0.8" fill="#8C939A"/>');
        // 办公椅（座垫 + 椅背）
        var chY = ry + Math.round(rh * 0.68);
        out.push('<circle cx="' + mCx.toFixed(1) + '" cy="' + chY + '" r="7" fill="#6F7A82" stroke="#454D54" stroke-width="1"/>');
        out.push('<path d="M ' + (mCx - 6).toFixed(1) + ' ' + (chY + 5) + ' Q ' + mCx.toFixed(1) + ' ' + (chY + 9) + ' ' + (mCx + 6).toFixed(1) + ' ' + (chY + 5) + '" fill="none" stroke="#394046" stroke-width="2.2" stroke-linecap="round"/>');
      }

    } else if (detail === 'conf-table') {
      // 会议长桌 + 两侧整齐围坐的座椅 + 中央文件夹/投影板
      var padY = Math.max(10, rh * 0.22);
      var ty = ry + padY, th = rh - padY * 2;
      var seatCount = Math.max(2, Math.min(5, Math.floor((rw - 14) / 26)));
      var step = (rw - 16) / seatCount;
      for (var s = 0; s < seatCount; s++) {
        var sx2 = rx + 8 + step * (s + 0.5);
        out.push('<rect x="' + (sx2 - 7).toFixed(1) + '" y="' + (ry + 2) + '" width="14" height="9" rx="3" fill="#7D8890" stroke="#4D555C" stroke-width="0.9"/>');
        out.push('<rect x="' + (sx2 - 7).toFixed(1) + '" y="' + (ry + rh - 11) + '" width="14" height="9" rx="3" fill="#7D8890" stroke="#4D555C" stroke-width="0.9"/>');
      }
      out.push('<rect x="' + (rx + 4) + '" y="' + ty.toFixed(1) + '" width="' + (rw - 8) + '" height="' + th.toFixed(1) + '" rx="7" fill="url(#mat-wood)" stroke="#755D3F" stroke-width="1.3"/>');
      out.push('<path d="M ' + (rx + 10) + ' ' + (ty + 3).toFixed(1) + ' H ' + (rx + rw - 10) + '" stroke="#FFFFFF" stroke-width="1.2" opacity="0.5"/>');
      out.push('<rect x="' + (rx + rw * 0.34).toFixed(1) + '" y="' + (ty + th * 0.3).toFixed(1) + '" width="' + (rw * 0.32).toFixed(1) + '" height="' + (th * 0.4).toFixed(1) + '" rx="2" fill="#E8ECEE" opacity="0.78"/>');

    } else if (detail === 'sofa-set') {
      // 三座带扶手沙发 + 茶几
      var sofaH = Math.round(rh * 0.48);
      out.push('<rect x="' + (rx + 4) + '" y="' + (ry + 3) + '" width="' + (rw - 8) + '" height="' + Math.round(sofaH * 0.36) + '" rx="4" fill="#8C7E74" stroke="#574D46" stroke-width="1"/>');
      var cW = (rw - 20) / 3;
      for (var k = 0; k < 3; k++) {
        out.push('<rect x="' + (rx + 10 + k * cW).toFixed(1) + '" y="' + (ry + Math.round(sofaH * 0.34)) + '" width="' + (cW - 2).toFixed(1) + '" height="' + Math.round(sofaH * 0.64) + '" rx="3" fill="#B5A396" stroke="#6E6057" stroke-width="0.9"/>');
      }
      out.push('<rect x="' + (rx + 3) + '" y="' + (ry + 6) + '" width="7" height="' + (sofaH - 4) + '" rx="3" fill="#8C7E74" stroke="#574D46" stroke-width="0.9"/>');
      out.push('<rect x="' + (rx + rw - 10) + '" y="' + (ry + 6) + '" width="7" height="' + (sofaH - 4) + '" rx="3" fill="#8C7E74" stroke="#574D46" stroke-width="0.9"/>');
      // 前方茶几
      out.push('<rect x="' + (rx + rw * 0.22).toFixed(1) + '" y="' + (ry + sofaH + 8) + '" width="' + (rw * 0.56).toFixed(1) + '" height="' + Math.max(12, rh - sofaH - 13) + '" rx="3" fill="url(#mat-wood)" stroke="#755D3F" stroke-width="1.1"/>');

    } else if (detail === 'bed') {
      // 精致床铺：床头板 + 双枕头 + 折被纹理
      out.push('<rect x="' + (rx + 2) + '" y="' + (ry + 2) + '" width="' + (rw - 4) + '" height="9" rx="2" fill="#8C6D4C" stroke="#59432B" stroke-width="1"/>');
      out.push('<rect x="' + (rx + 5) + '" y="' + (ry + 12) + '" width="' + (rw - 10) + '" height="' + (rh - 16) + '" rx="3" fill="#E3DFD0" stroke="#A6A08E" stroke-width="1"/>');
      var pw2 = Math.max(12, (rw - 22) / 2);
      out.push('<rect x="' + (rx + 8) + '" y="' + (ry + 15) + '" width="' + pw2.toFixed(1) + '" height="11" rx="4" fill="#F7F5EE" stroke="#B5B0A2" stroke-width="0.9"/>');
      if (rw >= 46) {
        out.push('<rect x="' + (rx + rw - 8 - pw2).toFixed(1) + '" y="' + (ry + 15) + '" width="' + pw2.toFixed(1) + '" height="11" rx="4" fill="#F7F5EE" stroke="#B5B0A2" stroke-width="0.9"/>');
      }
      var foldY = ry + Math.round(rh * 0.44);
      out.push('<rect x="' + (rx + 5) + '" y="' + foldY + '" width="' + (rw - 10) + '" height="' + (ry + rh - 4 - foldY) + '" rx="2" fill="#AEB8A2" stroke="#7A8570" stroke-width="0.9"/>');
      out.push('<line x1="' + (rx + 8) + '" y1="' + (foldY + 4) + '" x2="' + (rx + rw - 8) + '" y2="' + (foldY + 4) + '" stroke="#FFFFFF" stroke-width="1.2" opacity="0.55"/>');

    } else if (detail === 'stairs') {
      // 建筑楼梯踏步 + 上行方向指示箭头
      var vertical = rh >= rw;
      if (vertical) {
        for (var sy2 = ry + 8; sy2 < ry + rh - 4; sy2 += 7) {
          out.push('<line x1="' + (rx + 3) + '" y1="' + sy2 + '" x2="' + (rx + rw - 3) + '" y2="' + sy2 + '" stroke="#6E747A" stroke-width="1"/>');
        }
        out.push('<path d="M ' + (rx + rw / 2) + ' ' + (ry + rh - 8) + ' V ' + (ry + 9) + ' M ' + (rx + rw / 2 - 5) + ' ' + (ry + 15) + ' L ' + (rx + rw / 2) + ' ' + (ry + 9) + ' L ' + (rx + rw / 2 + 5) + ' ' + (ry + 15) + '" fill="none" stroke="#434A52" stroke-width="1.4" stroke-linecap="round"/>');
      } else {
        for (var sx3 = rx + 8; sx3 < rx + rw - 4; sx3 += 7) {
          out.push('<line x1="' + sx3 + '" y1="' + (ry + 3) + '" x2="' + sx3 + '" y2="' + (ry + rh - 3) + '" stroke="#6E747A" stroke-width="1"/>');
        }
        out.push('<path d="M ' + (rx + 8) + ' ' + (ry + rh / 2) + ' H ' + (rx + rw - 9) + ' M ' + (rx + rw - 15) + ' ' + (ry + rh / 2 - 5) + ' L ' + (rx + rw - 9) + ' ' + (ry + rh / 2) + ' L ' + (rx + rw - 15) + ' ' + (ry + rh / 2 + 5) + '" fill="none" stroke="#434A52" stroke-width="1.4" stroke-linecap="round"/>');
      }

    } else if (detail === 'elevator') {
      // 双联金属电梯井道（建筑制图标准 X 井道符号）
      var halfW = (rw - 12) / 2;
      for (var e = 0; e < 2; e++) {
        var ex = rx + 4 + e * (halfW + 4);
        out.push('<rect x="' + ex.toFixed(1) + '" y="' + (ry + 4) + '" width="' + halfW.toFixed(1) + '" height="' + (rh - 8) + '" rx="2" fill="#9DAAB0" stroke="#535D63" stroke-width="1.2"/>');
        out.push('<path d="M ' + ex.toFixed(1) + ' ' + (ry + 4) + ' L ' + (ex + halfW).toFixed(1) + ' ' + (ry + rh - 4) + ' M ' + (ex + halfW).toFixed(1) + ' ' + (ry + 4) + ' L ' + ex.toFixed(1) + ' ' + (ry + rh - 4) + '" stroke="#5D6970" stroke-width="0.9" opacity="0.65"/>');
      }

    } else if (detail === 'shelf') {
      out.push('<path d="M ' + (rx + 4) + ' ' + (ry + rh * 0.34).toFixed(1) + ' H ' + (rx + rw - 4) + ' M ' + (rx + 4) + ' ' + (ry + rh * 0.67).toFixed(1) + ' H ' + (rx + rw - 4) + '" stroke="#6E573C" stroke-width="1.1"/>');

    } else if (detail === 'track-field' || detail === 'track') {
      // 红白多跑道标准椭圆田径场 + 绿茵足球场划线
      var rOuter = Math.min(rw, rh) * 0.46;
      out.push('<rect x="' + (rx + 4) + '" y="' + (ry + 4) + '" width="' + (rw - 8) + '" height="' + (rh - 8) + '" rx="' + rOuter.toFixed(1) + '" fill="#CC8E78" stroke="#9C614D" stroke-width="1.6"/>');
      out.push('<rect x="' + (rx + 12) + '" y="' + (ry + 12) + '" width="' + (rw - 24) + '" height="' + (rh - 24) + '" rx="' + Math.max(12, rOuter - 8).toFixed(1) + '" fill="none" stroke="#FFFFFF" stroke-width="0.95" opacity="0.82"/>');
      out.push('<rect x="' + (rx + 19) + '" y="' + (ry + 19) + '" width="' + (rw - 38) + '" height="' + (rh - 38) + '" rx="' + Math.max(10, rOuter - 15).toFixed(1) + '" fill="none" stroke="#FFFFFF" stroke-width="0.8" opacity="0.65"/>');
      out.push('<rect x="' + (rx + 26) + '" y="' + (ry + 26) + '" width="' + (rw - 52) + '" height="' + (rh - 52) + '" rx="' + Math.max(8, rOuter - 22).toFixed(1) + '" fill="#A7C28D" stroke="#FFFFFF" stroke-width="1.3"/>');
      // 中线、中圈与禁区
      var fCx = rx + rw / 2, fCy = ry + rh / 2;
      out.push('<line x1="' + fCx + '" y1="' + (ry + 26) + '" x2="' + fCx + '" y2="' + (ry + rh - 26) + '" stroke="#FFFFFF" stroke-width="1.1" opacity="0.85"/>');
      out.push('<circle cx="' + fCx + '" cy="' + fCy + '" r="14" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="0.85"/>');
      out.push('<rect x="' + (rx + 26) + '" y="' + (fCy - 18) + '" width="16" height="36" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.78"/>');
      out.push('<rect x="' + (rx + rw - 42) + '" y="' + (fCy - 18) + '" width="16" height="36" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.78"/>');

    } else if (detail === 'bridge') {
      // 跨河铁桥：两侧钢桁架栏杆 + 高光边缘 + 桥面横板
      out.push('<line x1="' + (rx + 4) + '" y1="' + ry + '" x2="' + (rx + 4) + '" y2="' + (ry + rh) + '" stroke="#4E565E" stroke-width="3.2"/>');
      out.push('<line x1="' + (rx + rw - 4) + '" y1="' + ry + '" x2="' + (rx + rw - 4) + '" y2="' + (ry + rh) + '" stroke="#4E565E" stroke-width="3.2"/>');
      out.push('<line x1="' + (rx + 7) + '" y1="' + ry + '" x2="' + (rx + 7) + '" y2="' + (ry + rh) + '" stroke="#FFFFFF" stroke-width="1" opacity="0.55"/>');
      for (var by = ry + 11; by < ry + rh - 6; by += 11) {
        out.push('<line x1="' + (rx + 7) + '" y1="' + by + '" x2="' + (rx + rw - 7) + '" y2="' + by + '" stroke="#7F705B" stroke-width="0.9" opacity="0.6"/>');
      }

    } else if (detail === 'rail-track' || detail === 'rail') {
      // 新干线双轨钢轨 + 停靠的流线型列车车厢俯视剪影
      var yOffsets = [10, 17, 30, 37];
      for (var rIdx = 0; rIdx < yOffsets.length; rIdx++) {
        out.push('<line x1="' + rx + '" y1="' + (ry + yOffsets[rIdx]) + '" x2="' + (rx + rw) + '" y2="' + (ry + yOffsets[rIdx]) + '" stroke="#656D76" stroke-width="1.8"/>');
      }
      if (rw > 400) {
        // 一列简洁的新干线列车停靠在南侧轨道
        var trX = rx + 210, trW = 240;
        out.push('<rect x="' + trX + '" y="' + (ry + 27) + '" width="' + trW + '" height="13" rx="6.5" fill="#F2F4F6" stroke="#627382" stroke-width="1.2"/>');
        out.push('<line x1="' + (trX + 12) + '" y1="' + (ry + 33.5) + '" x2="' + (trX + trW - 12) + '" y2="' + (ry + 33.5) + '" stroke="#3F789E" stroke-width="2.2"/>');
        out.push('<line x1="' + (trX + 78) + '" y1="' + (ry + 27) + '" x2="' + (trX + 78) + '" y2="' + (ry + 40) + '" stroke="#9BA6B0" stroke-width="1"/>');
        out.push('<line x1="' + (trX + 162) + '" y1="' + (ry + 27) + '" x2="' + (trX + 162) + '" y2="' + (ry + 40) + '" stroke="#9BA6B0" stroke-width="1"/>');
      }

    } else if (detail === 'pier') {
      // 港口栈桥木板与系缆桩
      var horizontal = rw >= rh;
      if (horizontal) {
        for (var px = rx + 10; px < rx + rw - 5; px += 10) {
          out.push('<line x1="' + px + '" y1="' + (ry + 2) + '" x2="' + px + '" y2="' + (ry + rh - 2) + '" stroke="#8B7456" stroke-width="0.9" opacity="0.65"/>');
        }
        for (var bx = rx + 18; bx < rx + rw - 10; bx += 38) {
          out.push('<circle cx="' + bx + '" cy="' + (ry + 4) + '" r="2.3" fill="#4E4A44"/><circle cx="' + bx + '" cy="' + (ry + rh - 4) + '" r="2.3" fill="#4E4A44"/>');
        }
      } else {
        for (var py = ry + 10; py < ry + rh - 5; py += 10) {
          out.push('<line x1="' + (rx + 2) + '" y1="' + py + '" x2="' + (rx + rw - 2) + '" y2="' + py + '" stroke="#8B7456" stroke-width="0.9" opacity="0.65"/>');
        }
        for (var by2 = ry + 18; by2 < ry + rh - 10; by2 += 38) {
          out.push('<circle cx="' + (rx + 4) + '" cy="' + by2 + '" r="2.3" fill="#4E4A44"/><circle cx="' + (rx + rw - 4) + '" cy="' + by2 + '" r="2.3" fill="#4E4A44"/>');
        }
      }

    } else if (detail === 'boat') {
      // 停泊港湾的俯视小艇 / 渡轮（尖船艏 + 白舱室 + 水面尾波）
      var horizBoat = rw >= rh;
      if (horizBoat) {
        var bmy = ry + rh / 2;
        out.push('<path d="M ' + (rx + 4) + ' ' + (ry + 3) + ' L ' + (rx + rw - 14) + ' ' + (ry + 2) + ' Q ' + (rx + rw) + ' ' + bmy + ' ' + (rx + rw - 14) + ' ' + (ry + rh - 2) + ' L ' + (rx + 4) + ' ' + (ry + rh - 3) + ' Z" fill="#EFECE6" stroke="#5B6670" stroke-width="1.3"/>');
        out.push('<rect x="' + (rx + 12) + '" y="' + (ry + 5) + '" width="' + Math.max(14, rw * 0.42).toFixed(1) + '" height="' + (rh - 10) + '" rx="3" fill="#B8CFD4" stroke="#627880" stroke-width="1"/>');
        out.push('<path d="M ' + (rx - 8) + ' ' + (bmy - 5) + ' Q ' + (rx - 2) + ' ' + bmy + ' ' + (rx - 8) + ' ' + (bmy + 5) + '" fill="none" stroke="#E0F3F5" stroke-width="1.2" opacity="0.8"/>');
      } else {
        var bmx = rx + rw / 2;
        out.push('<path d="M ' + (rx + 3) + ' ' + (ry + 4) + ' L ' + (rx + rw - 3) + ' ' + (ry + 4) + ' L ' + (rx + rw - 2) + ' ' + (ry + rh - 14) + ' Q ' + bmx + ' ' + (ry + rh) + ' ' + (rx + 2) + ' ' + (ry + rh - 14) + ' Z" fill="#EFECE6" stroke="#5B6670" stroke-width="1.3"/>');
        out.push('<rect x="' + (rx + 5) + '" y="' + (ry + 12) + '" width="' + (rw - 10) + '" height="' + Math.max(14, rh * 0.42).toFixed(1) + '" rx="3" fill="#B8CFD4" stroke="#627880" stroke-width="1"/>');
      }

    } else if (detail === 'containers') {
      // 港区集装箱堆场（低饱和蓝灰/砖红/暖赭集装箱排）
      var palette = ['#7B93A3', '#B87C68', '#B89E6E', '#83998B'];
      var cCols = Math.max(2, Math.floor((rw - 8) / 48));
      var cRows = Math.max(2, Math.floor((rh - 8) / 22));
      var cw = (rw - 10 - (cCols - 1) * 5) / cCols;
      var ch = (rh - 10 - (cRows - 1) * 5) / cRows;
      for (var cr2 = 0; cr2 < cRows; cr2++) {
        for (var cc = 0; cc < cCols; cc++) {
          var cx2 = rx + 5 + cc * (cw + 5);
          var cy2 = ry + 5 + cr2 * (ch + 5);
          var col = palette[(cr2 * 3 + cc) % palette.length];
          out.push('<rect x="' + cx2.toFixed(1) + '" y="' + cy2.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + ch.toFixed(1) + '" rx="1.5" fill="' + col + '" stroke="#4E5358" stroke-width="0.9"/>');
          out.push('<line x1="' + (cx2 + 4).toFixed(1) + '" y1="' + (cy2 + 3).toFixed(1) + '" x2="' + (cx2 + cw - 4).toFixed(1) + '" y2="' + (cy2 + 3).toFixed(1) + '" stroke="#FFFFFF" stroke-width="0.8" opacity="0.45"/>');
        }
      }

    } else if (detail === 'crosswalk') {
      // 城市道路白色斑马线
      var vertCross = rh > rw;
      if (vertCross) {
        for (var cy3 = ry + 3; cy3 < ry + rh - 3; cy3 += 8) {
          out.push('<rect x="' + rx + '" y="' + cy3 + '" width="' + rw + '" height="4" rx="1" fill="#F8F7F2" opacity="0.86"/>');
        }
      } else {
        for (var cx3 = rx + 3; cx3 < rx + rw - 3; cx3 += 8) {
          out.push('<rect x="' + cx3 + '" y="' + ry + '" width="4" height="' + rh + '" rx="1" fill="#F8F7F2" opacity="0.86"/>');
        }
      }

    } else if (detail === 'door-swing') {
      // 建筑平面标准 90 度门扇 + 开合弧线
      out.push('<line x1="' + rx + '" y1="' + (ry + rh) + '" x2="' + rx + '" y2="' + ry + '" stroke="#5D4C38" stroke-width="2.4" stroke-linecap="round"/>');
      out.push('<path d="M ' + rx + ' ' + ry + ' A ' + rw + ' ' + rh + ' 0 0 1 ' + (rx + rw) + ' ' + (ry + rh) + '" fill="none" stroke="#7A6D5C" stroke-width="1.2" stroke-dasharray="3,2.5"/>');

    } else if (detail === 'torii') {
      // 神社鸟居俯视横梁
      out.push('<rect x="' + rx + '" y="' + (ry + 5) + '" width="' + rw + '" height="' + (rh - 10) + '" rx="3" fill="#B54935" stroke="#73291C" stroke-width="1.2"/>');
      out.push('<circle cx="' + (rx + 16) + '" cy="' + (ry + rh / 2) + '" r="4.5" fill="#8C3222"/><circle cx="' + (rx + rw - 16) + '" cy="' + (ry + rh / 2) + '" r="4.5" fill="#8C3222"/>');
      out.push('<line x1="' + (rx + 4) + '" y1="' + (ry + 7) + '" x2="' + (rx + rw - 4) + '" y2="' + (ry + 7) + '" stroke="#F0A594" stroke-width="1" opacity="0.6"/>');
    } else if (detail) {
      var extraAssets = getAssets();
      if (extraAssets && typeof extraAssets.renderExtraRectDetail === 'function') {
        var extraSvg = extraAssets.renderExtraRectDetail(detail, rx, ry, rw, rh);
        if (extraSvg) return extraSvg;
      }
    }
    return out.join('');
  }

  function renderCircleArchitecturalDetail(detail, cx, cy, cr) {
    var out = [];
    if (detail === 'tree-canopy' || detail === 'tree-cluster') {
      // 五叶簇立体树冠 + 左上受光弧线（对齐精致建筑总平画法）
      out.push('<g filter="url(#soft-shadow)">');
      out.push('<circle cx="' + (cx - cr * 0.34).toFixed(1) + '" cy="' + (cy - cr * 0.24).toFixed(1) + '" r="' + (cr * 0.56).toFixed(1) + '" fill="#8CA879" stroke="#536B44" stroke-width="1.1"/>');
      out.push('<circle cx="' + (cx + cr * 0.36).toFixed(1) + '" cy="' + (cy - cr * 0.16).toFixed(1) + '" r="' + (cr * 0.54).toFixed(1) + '" fill="#95B282" stroke="#536B44" stroke-width="1.1"/>');
      out.push('<circle cx="' + (cx - cr * 0.32).toFixed(1) + '" cy="' + (cy + cr * 0.3).toFixed(1) + '" r="' + (cr * 0.52).toFixed(1) + '" fill="#7E9B6C" stroke="#536B44" stroke-width="1.1"/>');
      out.push('<circle cx="' + (cx + cr * 0.28).toFixed(1) + '" cy="' + (cy + cr * 0.32).toFixed(1) + '" r="' + (cr * 0.55).toFixed(1) + '" fill="#86A374" stroke="#536B44" stroke-width="1.1"/>');
      out.push('<circle cx="' + cx + '" cy="' + (cy - cr * 0.04).toFixed(1) + '" r="' + (cr * 0.58).toFixed(1) + '" fill="#A0BD8C" stroke="#536B44" stroke-width="1.1"/>');
      // 叶片受光高光弧
      out.push('<path d="M ' + (cx - cr * 0.52).toFixed(1) + ' ' + (cy - cr * 0.32).toFixed(1) + ' Q ' + (cx - cr * 0.25).toFixed(1) + ' ' + (cy - cr * 0.56).toFixed(1) + ' ' + (cx - cr * 0.02).toFixed(1) + ' ' + (cy - cr * 0.38).toFixed(1) + '" fill="none" stroke="#D2E4C2" stroke-width="1.5" stroke-linecap="round"/>');
      out.push('<path d="M ' + (cx - cr * 0.12).toFixed(1) + ' ' + (cy - cr * 0.14).toFixed(1) + ' Q ' + (cx + cr * 0.14).toFixed(1) + ' ' + (cy - cr * 0.32).toFixed(1) + ' ' + (cx + cr * 0.34).toFixed(1) + ' ' + (cy - cr * 0.14).toFixed(1) + '" fill="none" stroke="#D2E4C2" stroke-width="1.3" stroke-linecap="round"/>');
      out.push('</g>');
    } else if (detail === 'holo-radar' || detail === 'holo-table') {
      // 特灾局全域魔力全息监测台：外围 6 席指挥座椅 + 淡青全息光晕 + 雷达扫描扇面与同心刻度
      for (var i = 0; i < 6; i++) {
        var ang = (i * Math.PI) / 3 - Math.PI / 6;
        var sx = cx + Math.cos(ang) * (cr + 12);
        var sy = cy + Math.sin(ang) * (cr + 12);
        out.push('<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="7" fill="#6D7A85" stroke="#3F4952" stroke-width="1"/>');
      }
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 1.48).toFixed(1) + '" fill="url(#glow-cyan)" pointer-events="none"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.86).toFixed(1) + '" fill="#A9D4DF" stroke="#4D7E8F" stroke-width="1.4"/>');
      out.push('<path d="M ' + cx + ' ' + cy + ' L ' + (cx + cr * 0.72).toFixed(1) + ' ' + (cy - cr * 0.42).toFixed(1) + ' A ' + (cr * 0.83).toFixed(1) + ' ' + (cr * 0.83).toFixed(1) + ' 0 0 1 ' + (cx + cr * 0.82).toFixed(1) + ' ' + (cy + cr * 0.12).toFixed(1) + ' Z" fill="#FFFFFF" opacity="0.34"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.62).toFixed(1) + '" fill="none" stroke="#3B798E" stroke-width="1" stroke-dasharray="4,3"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.34).toFixed(1) + '" fill="none" stroke="#2D6275" stroke-width="1"/>');
      out.push('<line x1="' + (cx - cr * 0.78).toFixed(1) + '" y1="' + cy + '" x2="' + (cx + cr * 0.78).toFixed(1) + '" y2="' + cy + '" stroke="#3B798E" stroke-width="0.8" opacity="0.55"/>');
      out.push('<line x1="' + cx + '" y1="' + (cy - cr * 0.78).toFixed(1) + '" x2="' + cx + '" y2="' + (cy + cr * 0.78).toFixed(1) + '" stroke="#3B798E" stroke-width="0.8" opacity="0.55"/>');
    } else if (detail === 'lamp-post' || detail === 'light') {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 3.4).toFixed(1) + '" fill="url(#glow-warm)" pointer-events="none"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.56).toFixed(1) + '" fill="#FFF4C8" stroke="#B88635" stroke-width="1.3"/>');
    } else if (detail === 'fountain-pool' || detail === 'onsen-pool' || detail === 'pool') {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.84).toFixed(1) + '" fill="url(#mat-water)" stroke="#6D9EA3" stroke-width="1.3"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.54).toFixed(1) + '" fill="none" stroke="#FFFFFF" stroke-width="1.3" opacity="0.72"/>');
      if (detail === 'onsen-pool') {
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 1.28).toFixed(1) + '" fill="url(#glow-steam)" pointer-events="none"/>');
      } else {
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.22).toFixed(1) + '" fill="#DCE0D6" stroke="#8C9187" stroke-width="1"/>');
      }
    } else if (detail === 'dome') {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.84).toFixed(1) + '" fill="#EFF2F5" stroke="#7A8692" stroke-width="1.3"/>');
      out.push('<path d="M ' + (cx - cr * 0.55).toFixed(1) + ' ' + (cy - cr * 0.35).toFixed(1) + ' A ' + (cr * 0.65).toFixed(1) + ' ' + (cr * 0.65).toFixed(1) + ' 0 0 1 ' + (cx + cr * 0.35).toFixed(1) + ' ' + (cy - cr * 0.55).toFixed(1) + '" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>');
      out.push('<rect x="' + (cx - 7) + '" y="' + (cy - cr + 6) + '" width="14" height="' + (cr * 1.12).toFixed(1) + '" rx="4" fill="#52606E" opacity="0.76"/>');
    } else if (detail === 'rock-facet') {
      // 多面体岩石棱线（受光面 + 阴影面）
      var r1 = cr * 0.88;
      out.push('<polygon points="' + (cx - r1) + ',' + (cy - r1 * 0.15) + ' ' + (cx - r1 * 0.32) + ',' + (cy - r1 * 0.88) + ' ' + (cx + r1 * 0.65) + ',' + (cy - r1 * 0.68) + ' ' + (cx + r1) + ',' + (cy + r1 * 0.22) + ' ' + (cx + r1 * 0.44) + ',' + (cy + r1 * 0.86) + ' ' + (cx - r1 * 0.58) + ',' + (cy + r1 * 0.8) + '" fill="#B5B9AE" stroke="#5F645B" stroke-width="1.4" stroke-linejoin="round"/>');
      out.push('<path d="M ' + (cx - r1 * 0.32) + ' ' + (cy - r1 * 0.88) + ' L ' + (cx - r1 * 0.08) + ' ' + (cy - r1 * 0.06) + ' L ' + (cx - r1) + ' ' + (cy - r1 * 0.15) + ' M ' + (cx - r1 * 0.08) + ' ' + (cy - r1 * 0.06) + ' L ' + (cx + r1 * 0.65) + ' ' + (cy - r1 * 0.68) + ' M ' + (cx - r1 * 0.08) + ' ' + (cy - r1 * 0.06) + ' L ' + (cx + r1 * 0.44) + ' ' + (cy + r1 * 0.86) + '" stroke="#6E7369" stroke-width="1" opacity="0.75"/>');
      out.push('<path d="M ' + (cx - r1 * 0.85) + ' ' + (cy - r1 * 0.16) + ' L ' + (cx - r1 * 0.3) + ' ' + (cy - r1 * 0.76) + ' L ' + (cx + r1 * 0.56) + ' ' + (cy - r1 * 0.58) + '" fill="none" stroke="#E8ECE3" stroke-width="1.4" opacity="0.7"/>');
    } else if (detail === 'heli-pad') {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr * 0.82).toFixed(1) + '" fill="none" stroke="#F0ECE2" stroke-width="2" stroke-dasharray="7,5" opacity="0.82"/>');
      out.push('<path d="M ' + (cx - 11) + ' ' + (cy - 14) + ' V ' + (cy + 14) + ' M ' + (cx + 11) + ' ' + (cy - 14) + ' V ' + (cy + 14) + ' M ' + (cx - 11) + ' ' + cy + ' H ' + (cx + 11) + '" stroke="#F5F2EB" stroke-width="3.2" stroke-linecap="round"/>');
    } else if (detail) {
      var extraAssets = getAssets();
      if (extraAssets && typeof extraAssets.renderExtraCircleDetail === 'function') {
        var extraCircleSvg = extraAssets.renderExtraCircleDetail(detail, cx, cy, cr);
        if (extraCircleSvg) return extraCircleSvg;
      }
    }
    return out.join('');
  }

  // 3) 渲染单个地点的 2D 建筑俯视微缩场景平面图 SVG
  function renderSceneSvg(mapData, locationKey, uiState) {
    var state = uiState || {};
    var loc = findLocation(mapData, locationKey);
    if (!loc || loc.scale === 'world' || loc.scale === 'region') {
      var vbEmpty = resolveViewBox(state.viewBox, [0, 0, 800, 520]);
      var ex = Math.round(vbEmpty[0] + vbEmpty[2] / 2);
      var ey = Math.round(vbEmpty[1] + vbEmpty[3] / 2);
      var sEmpty = [];
      sEmpty.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vbEmpty.map(function (v) { return Number(v).toFixed(1); }).join(' ') + '" role="img" aria-label="暂无具体场景平面">');
      sEmpty.push(renderGridAndCompass(vbEmpty, 800, (loc ? loc.name + ' · ' : '') + '2D 场景平面图'));
      sEmpty.push('<g class="map-empty-hint" pointer-events="none">');
      sEmpty.push('<rect x="' + (ex - 215) + '" y="' + (ey - 48) + '" width="430" height="96" rx="14" fill="#FFFDF9" opacity="0.94" stroke="#CBBCA4" stroke-width="1.5" stroke-dasharray="6,4"/>');
      sEmpty.push('<text x="' + ex + '" y="' + (ey - 8) + '" text-anchor="middle" font-size="14.5" font-weight="700" fill="#3D3831">尚未进入具体片区或建筑的室内平面</text>');
      sEmpty.push('<text x="' + ex + '" y="' + (ey + 18) + '" text-anchor="middle" font-size="12" fill="#6E6454">点「更新地图」由 AI 随剧情自动生长，或切到地区/建筑图新建地点</text>');
      sEmpty.push('</g></svg>');
      return sEmpty.join('');
    }

    var scene = (loc.sceneKey && mapData.scenes && mapData.scenes[loc.sceneKey]) || null;
    if (!scene) {
      scene = generateSceneForLocation(loc, mapData, 'lazy');
      if (mapData.scenes) mapData.scenes[scene.key] = scene;
      loc.sceneKey = scene.key;
    }

    var defaultVb = scene.viewBox || [0, 0, 800, 520];
    var vb = resolveViewBox(state.viewBox, defaultVb);
    var width = defaultVb[2];
    var bpInfo = getBlueprintInfo(scene.blueprintId);
    var bpLabel = bpInfo ? (' · ' + bpInfo.label) : '';
    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(function (v) { return Number(v).toFixed(1); }).join(' ') + '" role="img" aria-label="' + escapeXml(scene.name) + '">');
    svg.push(renderSceneDefsAndBackdrop(vb, 800, loc.name + bpLabel, scene.mood));

    var elements = scene.elements || [];
    var floatingLabels = [];

    for (var i = 0; i < elements.length; i++) {
      var el = elements[i];
      var cat = SCENE_CATEGORIES[el.category] || SCENE_CATEGORIES.decoration;
      var isSelected = state.selectedSceneElementId === el.id;
      var isDoor = el.category === 'door';
      var g = el.geometry || {};
      var fillVal = resolveMaterialFill(el.material, cat.fill);
      var needsShadow = !el.locked && !isDoor && el.category !== 'road' && el.category !== 'water' &&
        el.detail !== 'tree-canopy' && el.detail !== 'tree-cluster' && el.detail !== 'crosswalk' &&
        el.detail !== 'door-swing' && el.detail !== 'lamp-post' && el.detail !== 'light' && el.shape !== 'path';

      svg.push('<g class="scene-element' + (isSelected ? ' is-selected' : '') + (isDoor ? ' is-door' : '') + (el.locked ? ' is-locked' : '') + '" data-scene-el-id="' + escapeXml(el.id) + '"' + (el.targetLocationKey ? ' data-door-target="' + escapeXml(el.targetLocationKey) + '"' : '') + ' tabindex="0" role="button" aria-label="' + escapeXml(el.label || cat.label) + '">');

      if (el.shape === 'path' || el.shape === 'curve') {
        var pts = g.points || [];
        var dStr = el.shape === 'curve'
          ? pointsToSmoothCurvePath(pts, !!el.closed)
          : pointsToPolylinePath(pts, !!el.closed);
        if (dStr) {
          if (el.closed) {
            var edgeCol = el.category === 'water' ? '#6D9DA1' : (el.category === 'danger' ? '#A65446' : '#6A7165');
            svg.push('<path d="' + dStr + '" fill="' + fillVal + '" stroke="' + (isSelected ? '#B84B36' : edgeCol) + '" stroke-width="' + (isSelected ? '2.8' : '1.6') + '" stroke-linejoin="round"/>');
            // 水体岸线加一层柔和内沿高光
            if (el.category === 'water') {
              svg.push('<path d="' + dStr + '" fill="none" stroke="#D8F0F2" stroke-width="2.4" opacity="0.55"/>');
            }
          } else {
            var sw = Number(el.strokeWidth || (el.category === 'wall' ? 10 : 30));
            var strokeColor = el.category === 'wall'
              ? (isSelected ? '#B84B36' : '#4C5257')
              : (el.material === 'asphalt' ? '#B9BFC5' : (el.material === 'stone' ? '#D6D2C7' : (el.material === 'wood' ? '#CBB087' : (el.material === 'glass' ? '#95C2CA' : cat.stroke))));
            if (el.category === 'road') {
              svg.push('<path d="' + dStr + '" fill="none" stroke="#969A94" stroke-width="' + (sw + 3) + '" stroke-linecap="round" stroke-linejoin="round"/>');
              svg.push('<path d="' + dStr + '" fill="none" stroke="' + strokeColor + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>');
              if (el.material === 'asphalt' && sw >= 34) {
                svg.push('<path d="' + dStr + '" fill="none" stroke="#F4F4F0" stroke-width="1.4" stroke-dasharray="10,10" opacity="0.76"/>');
              }
            } else if (el.detail === 'glass-wall') {
              svg.push('<path d="' + dStr + '" fill="none" stroke="#6E9CA8" stroke-width="' + sw + '" opacity="0.65"/>');
              svg.push('<path d="' + dStr + '" fill="none" stroke="#E2F4F7" stroke-width="1.4" stroke-dasharray="8,6"/>');
            } else {
              // 建筑厚墙：外暗边 + 顶面亮脊
              svg.push('<path d="' + dStr + '" fill="none" stroke="' + strokeColor + '" stroke-width="' + sw + '" stroke-linecap="square" stroke-linejoin="miter"/>');
              svg.push('<path d="' + dStr + '" fill="none" stroke="#757D84" stroke-width="' + Math.max(2, sw * 0.32).toFixed(1) + '" stroke-linecap="square" stroke-linejoin="miter" opacity="0.55"/>');
            }
          }
          if (el.label && pts.length > 0) {
            var sumX = 0, sumY = 0;
            for (var p = 0; p < pts.length; p++) { sumX += pts[p][0]; sumY += pts[p][1]; }
            floatingLabels.push({ x: Math.round(sumX / pts.length), y: Math.round(sumY / pts.length), text: el.label });
          }
        }
      } else if (el.shape === 'circle') {
        var cx = Number(g.x || 400), cy = Number(g.y || 260), cr = Number(g.r || 42);
        var noBaseCircle = /^(tree-canopy|tree-cluster|rock-facet|round-bed|magic-circle|abyss-rift|ferris-wheel|lighthouse-tower|lifeguard-tower|familiar-nest|coin-telescope)$/.test(el.detail || '');
        if (noBaseCircle) {
          svg.push(renderCircleArchitecturalDetail(el.detail, cx, cy, cr));
          if (isSelected) {
            svg.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (cr + 4) + '" fill="none" stroke="#B84B36" stroke-width="2" stroke-dasharray="4,3"/>');
          }
        } else {
          svg.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + cr + '" fill="' + fillVal + '" stroke="' + (isSelected ? '#B84B36' : '#5E635D') + '" stroke-width="' + (isSelected ? '2.6' : '1.5') + '"' + (needsShadow ? ' filter="url(#scene-shadow)"' : '') + '/>');
          if (el.detail) svg.push(renderCircleArchitecturalDetail(el.detail, cx, cy, cr));
        }
        if (el.label) {
          var lyOff = /^(lamp-post|light|dome|holo-radar|holo-table|round-bed|magic-circle|abyss-rift|ferris-wheel|lighthouse-tower|lifeguard-tower|familiar-nest|coin-telescope)$/.test(el.detail || '')
            ? (cy + cr + 16)
            : cy;
          floatingLabels.push({ x: cx, y: lyOff, text: el.label });
        }
      } else if (isDoor) {
        // 精致的建筑入口引导牌（轻量磨砂底 + 小巧朱红方向点，不再用笨重纯红大药丸压墙）
        var drx = Number(g.x || 120), dry = Number(g.y || 120), drw = Number(g.w || 120), drh = Number(g.h || 26);
        var cleanLabel = (el.label || '出入口').replace(/^通往\s*/, '→ ');
        var needW = Math.max(82, cleanLabel.length * 11.4 + 28);
        drx = clamp(Math.round(drx + drw / 2 - needW / 2), 16, width - needW - 16);
        drw = needW;
        drh = 25;
        svg.push('<g filter="url(#soft-shadow)">');
        svg.push('<rect x="' + drx + '" y="' + dry + '" width="' + drw + '" height="' + drh + '" rx="12.5" fill="#FAF8F3" fill-opacity="0.95" stroke="' + (isSelected ? '#B84B36' : '#8A7E6E') + '" stroke-width="' + (isSelected ? '2.2' : '1.2') + '"/>');
        svg.push('<circle cx="' + (drx + 12) + '" cy="' + (dry + drh / 2) + '" r="4" fill="#B84B36"/>');
        svg.push('<text x="' + (drx + 21) + '" y="' + (dry + 16.5) + '" text-anchor="start" font-size="11.2" font-weight="700" fill="#2C3036">' + escapeXml(cleanLabel) + '</text>');
        svg.push('</g>');
      } else {
        var rx = Number(g.x || 120), ry = Number(g.y || 120), rw = Number(g.w || 100), rh = Number(g.h || 56);
        var skipBaseRect = /^(crosswalk|door-swing|boat|torii|classroom-grid|low-tea-table|vanity-mirror|open-wardrobe|vending-machine|shoe-locker-wall|trash-sorting|escalator-pair|clothing-racks|shop-shelves|fitting-rooms|beach-showers|service-counter|hotel-reception|crepe-counter|food-court-tables|cafe-booths|banquet-tables|cinema-seats|claw-machines|arcade-cabinets|sky-bar-counter|dj-booth|ac-unit-row|alley-trash|wire-fence|clinic-op-table|medical-bay|mana-pods|gear-racks|ticket-gates|bookshelf-aisle|park-playground|crisis-cordon|torii-shrine|beach-umbrella-set|surfboard-gear|beach-bbq|tetrapods|yacht-berth|fishing-crates|mall-directory|power-pole|glass-wall)$/.test(el.detail || '');
        if (!skipBaseRect) {
          var strokeW = isSelected ? '2.6' : (el.locked ? '1.3' : '1.5');
          var strokeCol = isSelected ? '#B84B36' : '#5E615B';
          svg.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="' + (el.locked ? '3' : '4') + '" fill="' + fillVal + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"' + (needsShadow ? ' filter="url(#scene-shadow)"' : '') + '/>');
        }
        if (el.detail) {
          svg.push('<g' + (skipBaseRect && needsShadow ? ' filter="url(#soft-shadow)"' : '') + '>' + renderRectArchitecturalDetail(el.detail, rx, ry, rw, rh) + '</g>');
        }
        if (el.label) {
          // 如果内部装有复杂家具/屋顶细节，把小巧半透明标签放在上沿或底部，绝不糊在图形正中央
          var topEdgeLabel = /^(workstation-row|conf-table|sofa-set|bed|containers|classroom-grid|tatami-kotatsu|low-tea-table|sento-baths|food-court-tables|cafe-booths|banquet-tables|cinema-seats|claw-machines|arcade-cabinets|king-bed|apartment-kit|jacuzzi-tub|club-booths|casino-tables|clinic-op-table|medical-bay|mana-pods|holo-sandtable|command-wall|park-playground|beach-umbrella-set|giant-aquarium|karesansui|kendo-floor|rooftop-fence)$/.test(el.detail || '');
          var labelY = topEdgeLabel ? (ry - 9) : (ry + rh / 2);
          floatingLabels.push({ x: Math.round(rx + rw / 2), y: Math.round(labelY), text: el.label });
        }
      }
      svg.push('</g>');
    }

    // 统一在图形上层绘制克制清晰的微缩磨砂名称标签（保证可读又不抢建筑线条的风头）
    for (var f = 0; f < floatingLabels.length; f++) {
      var fl = floatingLabels[f];
      var fw = Math.max(52, fl.text.length * 10.8 + 14);
      var fx = clamp(Math.round(fl.x - fw / 2), 14, width - fw - 14);
      var fy = clamp(Math.round(fl.y - 9.5), 14, 496);
      svg.push('<g pointer-events="none">');
      svg.push('<rect x="' + fx + '" y="' + fy + '" width="' + fw.toFixed(1) + '" height="19" rx="9.5" fill="#FAF8F2" fill-opacity="0.88" stroke="#BCB4A6" stroke-width="0.9"/>');
      svg.push('<text x="' + (fx + fw / 2).toFixed(1) + '" y="' + (fy + 13) + '" text-anchor="middle" font-size="10.8" font-weight="600" fill="#2E3238">' + escapeXml(fl.text) + '</text>');
      svg.push('</g>');
    }

    // 绘制本场景内的主角与同行角色棋子（落在蓝图预留的安全活动锚点上，不遮挡家具或建筑）
    var actors = ((mapData.atlas && mapData.atlas.actors) || []).filter(function (a) {
      return a.locationKey === loc.key;
    });
    var spawn = Array.isArray(scene.actorSpawn) ? scene.actorSpawn : [400, 260];
    for (var a = 0; a < actors.length; a++) {
      var act = actors[a];
      var isP = act.actorKey === 'player';
      var ax = spawn[0] + (actors.length === 1 ? 0 : (a - (actors.length - 1) / 2) * 76);
      var ay = spawn[1];
      var badgeW = Math.max(46, act.displayName.length * 11.5 + 16);
      var isEnemyS = act.faction === 'enemy';
      var actorBgS = isP ? '#B84B36' : (isEnemyS ? '#8B2E5A' : '#32677E');
      svg.push('<g class="scene-actor-token" filter="url(#scene-shadow)">');
      svg.push('<circle cx="' + ax + '" cy="' + ay + '" r="14" fill="' + actorBgS + '" stroke="#FAF8F3" stroke-width="2.2"/>');
      svg.push('<text x="' + ax + '" y="' + (ay + 4.5) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">' + escapeXml(act.displayName.slice(0, 1)) + '</text>');
      svg.push('<rect x="' + (ax - badgeW / 2) + '" y="' + (ay + 17) + '" width="' + badgeW + '" height="18" rx="9" fill="#232830" opacity="0.92"/>');
      svg.push('<text x="' + ax + '" y="' + (ay + 29.5) + '" text-anchor="middle" font-size="10.8" font-weight="700" fill="#FAF7F0">' + escapeXml(act.displayName) + '</text>');
      svg.push('</g>');
    }

    svg.push(renderSceneHudOverlay(vb, 800, loc.name + bpLabel));
    svg.push('</svg>');
    return svg.join('');
  }

  // --- Gemini 4 友好位置解析器（自动剥离 <thought> 思考草稿，只读正式回复末尾标记） ---

  function stripThinkingBlocks(rawText) {
    var text = String(rawText == null ? '' : rawText);
    var cleaned = text
      .replace(/<thought[\s\S]*?<\/thought>/gi, '')
      .replace(/<thinking[\s\S]*?<\/thinking>/gi, '')
      .replace(/```[\s\S]*?```/g, '');
    return {
      cleaned: cleaned,
      strippedChars: text.length - cleaned.length
    };
  }

  function parseAiReplyPosition(rawReply, mapData) {
    var stripped = stripThinkingBlocks(rawReply);
    var body = stripped.cleaned;
    var regex = /<map_pos>([\s\S]*?)<\/map_pos>/gi;
    var match;
    var lastInner = null;
    while ((match = regex.exec(body)) !== null) {
      lastInner = match[1].trim();
    }
    if (!lastInner) {
      return {
        matched: false,
        strippedThoughtChars: stripped.strippedChars,
        reason: '未在正式回复中找到 <map_pos>...</map_pos> 位置标签（思考块内容已自动忽略）。'
      };
    }

    // 支持 `<map_pos>地点: 白鹿旅店 | 状态: 已到访</map_pos>` 或直接 `<map_pos>白鹿旅店</map_pos>`
    var locToken = lastInner;
    var parts = lastInner.split('|');
    for (var p = 0; p < parts.length; p++) {
      var seg = parts[p].trim();
      var kv = seg.match(/^(?:当前地点|地点|位置|location)\s*[:：]\s*(.+)$/i);
      if (kv) {
        locToken = kv[1].trim();
        break;
      }
    }
    locToken = locToken.replace(/^[\[【「"']+|[\]】」"']+$/g, '').trim();

    var locs = ((mapData && mapData.atlas && mapData.atlas.locations) || []).filter(function (l) {
      return l.scale !== 'world' && l.scale !== 'region';
    });

    var exact = null;
    var partial = null;
    for (var i = 0; i < locs.length; i++) {
      if (locs[i].key === locToken || locs[i].name === locToken) {
        exact = locs[i];
        break;
      }
      if (!partial && (locs[i].name.indexOf(locToken) !== -1 || locToken.indexOf(locs[i].name) !== -1)) {
        partial = locs[i];
      }
    }

    var target = exact || partial;
    if (!target) {
      return {
        matched: false,
        rawTag: lastInner,
        extractedName: locToken,
        strippedThoughtChars: stripped.strippedChars,
        reason: '识别到位置标签“' + locToken + '”，但当前地图中不存在同名地点。'
      };
    }

    return {
      matched: true,
      rawTag: lastInner,
      extractedName: locToken,
      location: target,
      strippedThoughtChars: stripped.strippedChars
    };
  }

  // 解析 `键: 值 | 键: 值` 结构，兼容中英文冒号与别名
  function parsePipeFields(innerText) {
    var fields = {};
    var parts = String(innerText || '').split('|');
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i].trim();
      if (!seg) continue;
      var m = seg.match(/^([^:：]+)\s*[:：]\s*(.+)$/);
      if (m) {
        var k = m[1].trim().toLowerCase();
        var v = m[2].trim().replace(/^[\[【「"']+|[\]】」"']+$/g, '').trim();
        fields[k] = v;
      } else if (!fields._first) {
        fields._first = seg.replace(/^[\[【「"']+|[\]】」"']+$/g, '').trim();
      }
    }
    return fields;
  }

  function resolveBlueprintFromHint(hintText, locObj) {
    var raw = String(hintText || '').trim();
    if (raw === '室内场所' || raw === 'indoor_room') return 'indoor_room';
    if (raw && (SCENE_BLUEPRINTS[raw] || hasModularBlueprint(raw))) return raw;
    var assets = getAssets();
    if (assets && typeof assets.matchBlueprintPrecision === 'function') {
      var precision = assets.matchBlueprintPrecision(locObj || { name: raw, brief: '' }, raw);
      if (precision.blueprintId && precision.score >= 40) return precision.blueprintId;
    }
    if (raw) {
      if (/室内|房间|书店|咖啡|旅店|店|教室|安全屋/.test(raw)) return 'indoor_room';
      var matched = matchBlueprintText(raw);
      if (matched) return matched;
    }
    return detectSceneBlueprint(locObj);
  }

  function findOpenPointNear(siblings, anchorPos) {
    var ax = (anchorPos && Number.isFinite(anchorPos[0])) ? anchorPos[0] : 500;
    var ay = (anchorPos && Number.isFinite(anchorPos[1])) ? anchorPos[1] : 310;
    if (!siblings || siblings.length === 0) {
      return [Math.round(ax), Math.round(ay)];
    }
    for (var ring = 0; ring < 5; ring++) {
      var radius = 175 + ring * 85;
      var steps = 8 + ring * 4;
      for (var s = 0; s < steps; s++) {
        var ang = (s / steps) * Math.PI * 2 + ring * 0.35;
        var cx = Math.round(ax + Math.cos(ang) * radius);
        var cy = Math.round(ay + Math.sin(ang) * radius);
        var crowded = false;
        for (var j = 0; j < siblings.length; j++) {
          var sp = siblings[j].position || [0, 0];
          if (dist([cx, cy], sp) < 145) {
            crowded = true;
            break;
          }
        }
        if (!crowded) return [cx, cy];
      }
    }
    return [Math.round(ax + 190), Math.round(ay + 120)];
  }

  function findLocationByNameOrKey(mapData, token, includeRegions) {
    if (!token) return null;
    var clean = String(token).trim();
    var all = (mapData && mapData.atlas && mapData.atlas.locations) || [];
    var exact = null;
    var partial = null;
    for (var i = 0; i < all.length; i++) {
      var l = all[i];
      if (l.scale === 'world') continue;
      if (!includeRegions && l.scale === 'region') continue;
      if (includeRegions === 'only' && l.scale !== 'region') continue;
      if (l.key === clean || l.name === clean) {
        exact = l;
        break;
      }
      if (!partial && (l.name.indexOf(clean) !== -1 || clean.indexOf(l.name) !== -1)) {
        partial = l;
      }
    }
    return exact || partial;
  }

  // 统一解析 AI 回复中的 <map_add>（自动长新地点）、<map_prop>（加场景物件）与 <map_pos>（移动主角）
  function applyAiReplyToMap(rawReply, mapData) {
    var stripped = stripThinkingBlocks(rawReply);
    var body = stripped.cleaned;
    var report = {
      changed: false,
      strippedThoughtChars: stripped.strippedChars,
      addedLocations: [],
      addedProps: [],
      updatedNpcs: [],
      updatedNotes: [],
      movedTo: null,
      warnings: []
    };
    if (!mapData || !mapData.atlas) {
      report.warnings.push('地图数据未初始化。');
      return report;
    }

    var playerLoc = findLocation(mapData, getPlayerLocationKey(mapData));
    var regions = getRegions(mapData);

    // 1) 处理 <map_add> 动态新建地点并自动套用微缩蓝图
    var addRegex = /<map_add>([\s\S]*?)<\/map_add>/gi;
    var addMatch;
    while ((addMatch = addRegex.exec(body)) !== null) {
      var f = parsePipeFields(addMatch[1]);
      var locName = f['名称'] || f['地点'] || f['name'] || f._first || '';
      if (!locName) continue;

      var connectToken = f['相连'] || f['连接'] || f['出口'] || f['connect'] || f['link'] || '';
      var regionToken = f['所属'] || f['地区'] || f['城市'] || f['region'] || '';
      var districtToken = f['片区'] || f['街区'] || f['district'] || '';
      var blueprintHint = f['蓝图'] || f['样式'] || f['类型'] || f['blueprint'] || f['type'] || '';
      var briefText = f['简介'] || f['描述'] || f['brief'] || '';
      var roadName = f['路线'] || f['通道'] || f['road'] || '相连街巷';

      var safePlayerPlace = (playerLoc && playerLoc.scale !== 'world' && playerLoc.scale !== 'region') ? playerLoc : null;
      var neighborLoc = findLocationByNameOrKey(mapData, connectToken, false) || safePlayerPlace;
      var explicitDistrict = districtToken ? findLocationByNameOrKey(mapData, districtToken, false) : null;
      var ownerAsRegion = findLocationByNameOrKey(mapData, regionToken, 'only');
      var ownerAsDistrict = !ownerAsRegion && regionToken ? findLocationByNameOrKey(mapData, regionToken, false) : null;

      // 若 AI 声明了「所属: 地区 + 片区: 新片区名」但该片区尚不存在（纯世界图起步常见），先自动生长出第 2 层片区
      if (!explicitDistrict && districtToken && districtToken !== locName && districtToken !== regionToken) {
        var distHostReg = ownerAsRegion
          || (playerLoc && playerLoc.scale === 'region' ? playerLoc : null)
          || (safePlayerPlace && findLocation(mapData, safePlayerPlace.parent))
          || regions[0];
        if (distHostReg && distHostReg.scale !== 'region' && distHostReg.parent) {
          var maybeReg = findLocation(mapData, distHostReg.parent);
          if (maybeReg && maybeReg.scale === 'region') distHostReg = maybeReg;
        }
        if (distHostReg && distHostReg.scale === 'region') {
          var distSibs = getLocationsInRegion(mapData, distHostReg.key);
          var distAnchor = (distSibs[0] && distSibs[0].position) ? distSibs[0].position : [500, 310];
          var distPos = findOpenPointNear(distSibs, distAnchor);
          var distKey = 'loc_auto_dist_' + hashSeed(distHostReg.key + ':' + districtToken).toString(36);
          explicitDistrict = {
            key: distKey,
            name: districtToken,
            scale: 'district',
            status: 'visited',
            parent: distHostReg.key,
            brief: districtToken + '（位于' + distHostReg.name + '，随剧情自动展开）。',
            position: distPos,
            terrain: distHostReg.terrain || 'urban'
          };
          mapData.atlas.locations.push(explicitDistrict);
          var distScene = generateSceneForLocation(explicitDistrict, mapData, 'auto');
          mapData.scenes = mapData.scenes || {};
          mapData.scenes[distScene.key] = distScene;
          explicitDistrict.sceneKey = distScene.key;
          if (distSibs.length > 0) {
            var prevDist = distSibs[distSibs.length - 1];
            mapData.atlas.links.push({
              id: 'link_auto_' + hashSeed(prevDist.key + ':' + explicitDistrict.key).toString(36),
              from: prevDist.key,
              to: explicitDistrict.key,
              kind: 'road',
              label: '市内干道',
              bidirectional: true,
              scope: 'region'
            });
          }
          report.addedLocations.push(explicitDistrict);
          report.changed = true;
        }
      }

      var targetReg = explicitDistrict || ownerAsDistrict || ownerAsRegion
        || (neighborLoc && findLocation(mapData, neighborLoc.parent))
        || (playerLoc && playerLoc.scale === 'region' ? playerLoc : null)
        || (safePlayerPlace && findLocation(mapData, safePlayerPlace.parent))
        || regions[0];

      // 防止嵌套超过 4 层：若目标父节点本身已是片区下的建筑，则挂到它所属的片区里
      if (targetReg && targetReg.scale !== 'region' && targetReg.parent) {
        var tpParent = findLocation(mapData, targetReg.parent);
        if (tpParent && tpParent.scale !== 'region' && tpParent.scale !== 'world') {
          targetReg = tpParent;
        }
      }

      if (!targetReg) {
        report.warnings.push('新增地点「' + locName + '」缺少所属地区。');
        continue;
      }

      // 幂等检查：同名地点已存在时不重复创建，仅补全简介或路线
      var existing = findLocationByNameOrKey(mapData, locName, false);
      if (existing && existing.name === locName) {
        if (briefText && !existing.brief) {
          existing.brief = briefText;
          report.changed = true;
        }
        if (neighborLoc && neighborLoc.key !== existing.key) {
          var hasLink = (mapData.atlas.links || []).some(function (lk) {
            return (lk.from === existing.key && lk.to === neighborLoc.key) ||
                   (lk.from === neighborLoc.key && lk.to === existing.key);
          });
          if (!hasLink) {
            mapData.atlas.links.push({
              id: 'link_auto_' + hashSeed(existing.key + ':' + neighborLoc.key),
              from: neighborLoc.key,
              to: existing.key,
              kind: 'path',
              label: roadName,
              bidirectional: true,
              scope: neighborLoc.parent === existing.parent ? 'region' : 'cross'
            });
            report.changed = true;
          }
        }
        continue;
      }

      var siblings = getLocationsInRegion(mapData, targetReg.key);
      var anchorPos = (neighborLoc && neighborLoc.parent === targetReg.key && neighborLoc.position)
        ? neighborLoc.position
        : (siblings[0] && siblings[0].position ? siblings[0].position : [500, 310]);
      var newPos = findOpenPointNear(siblings, anchorPos);
      var newKey = 'loc_auto_' + hashSeed(targetReg.key + ':' + locName).toString(36);
      var guessedIndoor = /室内|房间|店|楼|馆|室|屋|社|库|站|堂/.test(blueprintHint + ' ' + locName);

      var newLoc = {
        key: newKey,
        name: locName,
        scale: guessedIndoor ? 'building' : 'district',
        status: 'visited',
        parent: targetReg.key,
        brief: briefText || ('剧情探索发现的新地点（位于' + targetReg.name + '）。'),
        position: newPos,
        terrain: targetReg.terrain || 'urban'
      };
      mapData.atlas.locations.push(newLoc);

      if (neighborLoc && neighborLoc.key !== newLoc.key) {
        var isFloorLink = /楼梯|电梯|楼层|1楼|2楼|3楼|4楼|天台|地下|[0-9]+F|B[0-9]/i.test(roadName + ' ' + locName);
        mapData.atlas.links.push({
          id: 'link_auto_' + hashSeed(neighborLoc.key + ':' + newLoc.key).toString(36),
          from: neighborLoc.key,
          to: newLoc.key,
          kind: isFloorLink ? 'stairs' : (guessedIndoor ? 'door' : 'path'),
          label: isFloorLink && roadName === '相连街巷' ? '楼梯' : roadName,
          bidirectional: true,
          scope: neighborLoc.parent === newLoc.parent ? (targetReg.scale === 'region' ? 'region' : 'building') : 'cross'
        });
      }

      var chosenBp = resolveBlueprintFromHint(blueprintHint, newLoc);
      var newScene = generateSceneForLocation(newLoc, mapData, 'auto', chosenBp);
      mapData.scenes = mapData.scenes || {};
      mapData.scenes[newScene.key] = newScene;
      newLoc.sceneKey = newScene.key;

      // 顺手为相连旧地点的平面图补上通往新地点的方向出口（不重置对方自定义家具）
      if (neighborLoc && neighborLoc.sceneKey && mapData.scenes[neighborLoc.sceneKey]) {
        var nbScene = mapData.scenes[neighborLoc.sceneKey];
        var alreadyHasDoor = (nbScene.elements || []).some(function (e) {
          return e.category === 'door' && e.targetLocationKey === newLoc.key;
        });
        if (!alreadyHasDoor) {
          var nbDoors = pickDirectionalDoors(neighborLoc, mapData, getConnectedNeighbors(mapData, neighborLoc.key), !!nbScene.isIndoor);
          var matchDoor = nbDoors.filter(function (dr) { return dr.targetLocationKey === newLoc.key; })[0];
          if (matchDoor) {
            nbScene.elements.push({
              id: neighborLoc.key + '_door_auto_' + hashSeed(newLoc.key).toString(36),
              category: 'door',
              shape: 'rect',
              geometry: matchDoor.geometry,
              label: matchDoor.label,
              targetLocationKey: newLoc.key
            });
          }
        }
      }

      report.addedLocations.push(newLoc);
      report.changed = true;
    }

    // 2) 处理 <map_pos> 移动主角位置（可命中刚刚通过 <map_add> 新建的地点）
    var posResult = parseAiReplyPosition(rawReply, mapData);
    if (posResult.matched && posResult.location) {
      var targetLoc = posResult.location;
      var actors = mapData.atlas.actors || [];
      var foundPlayer = false;
      for (var ai = 0; ai < actors.length; ai++) {
        if (actors[ai].actorKey === 'player') {
          if (actors[ai].locationKey !== targetLoc.key) {
            actors[ai].locationKey = targetLoc.key;
            report.changed = true;
          }
          foundPlayer = true;
          break;
        }
      }
      if (!foundPlayer) {
        actors.unshift({ actorKey: 'player', displayName: '主角', locationKey: targetLoc.key });
        report.changed = true;
      }
      if (targetLoc.status !== 'visited') {
        targetLoc.status = 'visited';
        report.changed = true;
      }
      syncHierarchyVisited(mapData);
      report.movedTo = targetLoc;
      playerLoc = targetLoc;
    } else if (posResult.rawTag) {
      report.warnings.push(posResult.reason);
    }

    // 3) 处理 <map_prop> 在当前（或指定）场景平面图上添加剧情专属物件
    var propRegex = /<map_prop>([\s\S]*?)<\/map_prop>/gi;
    var propMatch;
    var propPosPresets = {
      '中央': [400, 260],
      '左上': [210, 155],
      '右上': [590, 155],
      '左下': [210, 365],
      '右下': [590, 365]
    };
    while ((propMatch = propRegex.exec(body)) !== null) {
      var pf = parsePipeFields(propMatch[1]);
      var propName = pf['名称'] || pf['物件'] || pf['name'] || pf._first || '';
      if (!propName) continue;
      var propStyle = pf['样式'] || pf['类型'] || pf['style'] || '';
      var propLocToken = pf['地点'] || pf['场景'] || pf['location'] || '';
      var propPosKey = pf['位置'] || pf['pos'] || '中央';

      var targetSceneLoc = findLocationByNameOrKey(mapData, propLocToken, false) || report.movedTo || playerLoc;
      if (!targetSceneLoc) continue;
      if (!targetSceneLoc.sceneKey || !mapData.scenes || !mapData.scenes[targetSceneLoc.sceneKey]) {
        var createdSc = generateSceneForLocation(targetSceneLoc, mapData, 'lazy');
        mapData.scenes = mapData.scenes || {};
        mapData.scenes[createdSc.key] = createdSc;
        targetSceneLoc.sceneKey = createdSc.key;
      }
      var sc = mapData.scenes[targetSceneLoc.sceneKey];
      var dupProp = (sc.elements || []).some(function (el) { return el.label === propName; });
      if (dupProp) continue;

      var pt = propPosPresets[propPosKey] || [400, 260];
      var propId = targetSceneLoc.key + '_prop_auto_' + hashSeed(propName).toString(36);
      var newPropEl;

      var propText = propStyle + ' ' + propName;
      if (/裂隙|深渊/.test(propText)) {
        newPropEl = { id: propId, category: 'danger', shape: 'circle', material: 'glass', detail: 'abyss-rift', geometry: { x: pt[0], y: pt[1], r: 34 }, label: propName };
      } else if (/法阵|魔法阵|结界/.test(propText)) {
        newPropEl = { id: propId, category: 'magic', shape: 'circle', material: 'glass', detail: 'magic-circle', geometry: { x: pt[0], y: pt[1], r: 36 }, label: propName };
      } else if (/警戒线|封锁/.test(propText)) {
        newPropEl = { id: propId, category: 'decoration', shape: 'rect', material: 'concrete', detail: 'crisis-cordon', geometry: { x: pt[0] - 80, y: pt[1] - 8, w: 160, h: 16 }, label: propName };
      } else if (/培养舱/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'glass', detail: 'mana-pods', geometry: { x: pt[0] - 72, y: pt[1] - 32, w: 144, h: 64 }, label: propName };
      } else if (/沙盘|全息/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'glass', detail: 'holo-sandtable', geometry: { x: pt[0] - 76, y: pt[1] - 38, w: 152, h: 76 }, label: propName };
      } else if (/异变|雷达|监测|魔法/.test(propText)) {
        newPropEl = { id: propId, category: 'danger', shape: 'circle', material: 'glass', detail: 'holo-radar', geometry: { x: pt[0], y: pt[1], r: 34 }, label: propName };
      } else if (/遮阳伞|躺椅|沙滩垫/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'beach', detail: 'beach-umbrella-set', geometry: { x: pt[0] - 76, y: pt[1] - 38, w: 152, h: 76 }, label: propName };
      } else if (/冲浪板|泳圈|沙滩球/.test(propText)) {
        newPropEl = { id: propId, category: 'decoration', shape: 'rect', material: 'beach', detail: 'surfboard-gear', geometry: { x: pt[0] - 58, y: pt[1] - 28, w: 116, h: 56 }, label: propName };
      } else if (/游艇|快艇/.test(propText)) {
        newPropEl = { id: propId, category: 'decoration', shape: 'rect', material: 'glass', detail: 'yacht-berth', geometry: { x: pt[0] - 72, y: pt[1] - 24, w: 144, h: 48 }, label: propName };
      } else if (/水族箱|水槽/.test(propText)) {
        newPropEl = { id: propId, category: 'terrain', shape: 'rect', material: 'ocean', detail: 'giant-aquarium', geometry: { x: pt[0] - 84, y: pt[1] - 42, w: 168, h: 84 }, label: propName };
      } else if (/摩天轮/.test(propText)) {
        newPropEl = { id: propId, category: 'decoration', shape: 'circle', material: 'metal', detail: 'ferris-wheel', geometry: { x: pt[0], y: pt[1], r: 52 }, label: propName };
      } else if (/被炉|榻榻米/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'tatami', detail: 'tatami-kotatsu', geometry: { x: pt[0] - 68, y: pt[1] - 52, w: 136, h: 104 }, label: propName };
      } else if (/使魔|宠物窝|食盆/.test(propText)) {
        newPropEl = { id: propId, category: 'decoration', shape: 'circle', material: 'wood', detail: 'familiar-nest', geometry: { x: pt[0], y: pt[1], r: 20 }, label: propName };
      } else if (/贩卖机/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'metal', detail: 'vending-machine', geometry: { x: pt[0] - 48, y: pt[1] - 18, w: 96, h: 36 }, label: propName };
      } else if (/娃娃机/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'glass', detail: 'claw-machines', geometry: { x: pt[0] - 70, y: pt[1] - 28, w: 140, h: 56 }, label: propName };
      } else if (/手术台/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'lab', detail: 'clinic-op-table', geometry: { x: pt[0] - 60, y: pt[1] - 42, w: 120, h: 84 }, label: propName };
      } else if (/鸟居/.test(propText)) {
        newPropEl = { id: propId, category: 'decoration', shape: 'rect', detail: 'torii-shrine', geometry: { x: pt[0] - 54, y: pt[1] - 14, w: 108, h: 28 }, label: propName };
      } else if (/灯|火|光|信标/.test(propText)) {
        newPropEl = { id: propId, category: 'decoration', shape: 'circle', detail: 'lamp-post', geometry: { x: pt[0], y: pt[1], r: 12 }, label: propName };
      } else if (/船|艇|舟/.test(propText)) {
        newPropEl = { id: propId, category: 'decoration', shape: 'rect', detail: 'boat', geometry: { x: pt[0] - 40, y: pt[1] - 14, w: 80, h: 28 }, label: propName };
      } else if (/沙发|卡座/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'carpet', detail: 'sofa-set', geometry: { x: pt[0] - 58, y: pt[1] - 42, w: 116, h: 84 }, label: propName };
      } else if (/桌|会议/.test(propText)) {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'wood', detail: 'conf-table', geometry: { x: pt[0] - 66, y: pt[1] - 36, w: 132, h: 72 }, label: propName };
      } else if (/树|林/.test(propText)) {
        newPropEl = { id: propId, category: 'terrain', shape: 'circle', detail: 'tree-canopy', geometry: { x: pt[0], y: pt[1], r: 28 }, label: propName };
      } else if (/石|岩/.test(propText)) {
        newPropEl = { id: propId, category: 'terrain', shape: 'circle', detail: 'rock-facet', geometry: { x: pt[0], y: pt[1], r: 24 }, label: propName };
      } else {
        newPropEl = { id: propId, category: 'furniture', shape: 'rect', material: 'wood', detail: 'shelf', geometry: { x: pt[0] - 52, y: pt[1] - 24, w: 104, h: 48 }, label: propName };
      }

      sc.elements.push(newPropEl);
      report.addedProps.push({ locationName: targetSceneLoc.name, propName: propName });
      report.changed = true;
    }

    // 4) 处理 <map_npc> 群像全人物位置同步（支持友方/反派/中立阵营，上限扩至 60 人，自动避开玩家自身）
    var npcRegex = /<map_npc>([\s\S]*?)<\/map_npc>/gi;
    var npcMatch;
    while ((npcMatch = npcRegex.exec(body)) !== null) {
      var nf = parsePipeFields(npcMatch[1]);
      var npcName = (nf['角色'] || nf['人物'] || nf['名称'] || nf['npc'] || nf['name'] || nf._first || '').trim();
      var npcLocToken = (nf['地点'] || nf['位置'] || nf['location'] || '').trim();
      var factionRaw = (nf['阵营'] || nf['立场'] || nf['身份'] || nf['faction'] || nf['side'] || '').trim().toLowerCase();
      var npcFaction = /反派|敌对|敌方|黑方|恶役|boss|villain|enemy/.test(factionRaw)
        ? 'enemy'
        : (/中立|路人|neutral/.test(factionRaw) ? 'neutral' : 'ally');
      var pActorNow = ((mapData.atlas && mapData.atlas.actors) || []).filter(function (a) { return a && a.actorKey === 'player'; })[0];
      var pRealName = pActorNow && pActorNow.displayName ? String(pActorNow.displayName).trim() : '';
      if (!npcName || /^(?:主角|玩家|我|user|\{\{user\}\})$/i.test(npcName) || (pRealName && npcName === pRealName)) continue;

      var npcTargetLoc = findLocationByNameOrKey(mapData, npcLocToken, false);
      if (!npcTargetLoc && npcLocToken) {
        // 若 AI 只写了地区名（如「东汐市」），自动落到该地区下第一个片区而非错塞进玩家房间
        var matchedReg = findLocationByNameOrKey(mapData, npcLocToken, 'only');
        if (matchedReg) {
          var regSubs = getLocationsInRegion(mapData, matchedReg.key);
          if (regSubs.length) npcTargetLoc = regSubs[0];
        }
      }
      if (!npcTargetLoc) npcTargetLoc = report.movedTo || playerLoc;
      if (!npcTargetLoc || npcTargetLoc.scale === 'world' || npcTargetLoc.scale === 'region') continue;

      mapData.atlas.actors = mapData.atlas.actors || [];
      var existingActor = null;
      for (var ni = 0; ni < mapData.atlas.actors.length; ni++) {
        var ac = mapData.atlas.actors[ni];
        if (ac && ac.actorKey !== 'player' && String(ac.displayName || '').trim() === npcName) {
          existingActor = ac;
          break;
        }
      }

      if (existingActor) {
        var actorChanged = false;
        if (existingActor.locationKey !== npcTargetLoc.key) {
          existingActor.locationKey = npcTargetLoc.key;
          actorChanged = true;
        }
        if (factionRaw && existingActor.faction !== npcFaction) {
          existingActor.faction = npcFaction;
          actorChanged = true;
        }
        if (actorChanged) {
          report.updatedNpcs.push({ name: npcName, locationName: npcTargetLoc.name, faction: existingActor.faction || 'ally', created: false });
          report.changed = true;
        }
      } else if (mapData.atlas.actors.length < 60) {
        mapData.atlas.actors.push({
          actorKey: 'npc_auto_' + hashSeed(npcName).toString(36),
          displayName: npcName,
          faction: npcFaction,
          locationKey: npcTargetLoc.key
        });
        report.updatedNpcs.push({ name: npcName, locationName: npcTargetLoc.name, faction: npcFaction, created: true });
        report.changed = true;
      }
    }

    // 5) 处理 <map_note> 更新地点环境状态或简介（如场景遭异变破坏、封锁等）
    var noteRegex = /<map_note>([\s\S]*?)<\/map_note>/gi;
    var noteMatch;
    while ((noteMatch = noteRegex.exec(body)) !== null) {
      var tf = parsePipeFields(noteMatch[1]);
      var noteLocToken = (tf['地点'] || tf['名称'] || tf['location'] || tf._first || '').trim();
      var noteBrief = (tf['简介'] || tf['状态'] || tf['描述'] || tf['note'] || tf['brief'] || '').trim();
      if (!noteBrief) continue;
      var noteTargetLoc = findLocationByNameOrKey(mapData, noteLocToken, false) || report.movedTo || playerLoc;
      if (!noteTargetLoc) continue;
      if (noteTargetLoc.brief !== noteBrief) {
        noteTargetLoc.brief = noteBrief;
        report.updatedNotes.push({ locationName: noteTargetLoc.name, brief: noteBrief });
        report.changed = true;
      }
    }

    if (report.changed) {
      mapData.revision = Number(mapData.revision || 1) + 1;
    }
    return report;
  }

  // --- 导出世界书地理设定与 Gemini 4 配套位置输出规则 ---

  function exportWorldbookText(mapData) {
    var title = (mapData && mapData.meta && mapData.meta.title) || '世界地图';
    var regions = getRegions(mapData);
    var regLinks = ((mapData && mapData.atlas && mapData.atlas.links) || []).filter(function (lk) {
      var a = findLocation(mapData, lk.from);
      var b = findLocation(mapData, lk.to);
      return a && b && a.scale === 'region' && b.scale === 'region';
    });

    var out = [];
    out.push('【世界地理总览：' + title + '】');
    out.push('本设定定义了故事中的真实空间方位与通行路线。角色移动必须遵循下述相邻出口，不得跨越未直接连通的地区瞬移。');
    out.push('');

    if (regLinks.length > 0) {
      out.push('■ 地区间主干连通：');
      for (var rl = 0; rl < regLinks.length; rl++) {
        var rlk = regLinks[rl];
        var ra = findLocation(mapData, rlk.from);
        var rb = findLocation(mapData, rlk.to);
        var arrow = rlk.bidirectional ? ' ⇄ ' : ' → ';
        out.push('- ' + ra.name + arrow + rb.name + (rlk.label ? '（经由：' + rlk.label + '）' : ''));
      }
      out.push('');
    }

    for (var i = 0; i < regions.length; i++) {
      var reg = regions[i];
      var tLabel = TERRAINS[reg.terrain] ? TERRAINS[reg.terrain].label : '区域';
      out.push('==============================');
      out.push('【地区 ' + (i + 1) + '：' + reg.name + '】（地貌：' + tLabel + '）');
      if (reg.brief) out.push('概况：' + reg.brief);
      out.push('包含地点与通行路线：');

      var subLocs = getLocationsInRegion(mapData, reg.key);
      for (var j = 0; j < subLocs.length; j++) {
        var loc = subLocs[j];
        var scLabel = LOCATION_SCALES[loc.scale] ? LOCATION_SCALES[loc.scale].label : '地点';
        var neighbors = getConnectedNeighbors(mapData, loc.key);
        var exitDesc = neighbors.map(function (nb) {
          var targetReg = findLocation(mapData, nb.target.parent);
          var crossPrefix = (targetReg && targetReg.key !== reg.key) ? ('[跨区至 ' + targetReg.name + '] ') : '';
          var roadName = nb.link.label ? ('（' + nb.link.label + '）') : '';
          return crossPrefix + nb.target.name + roadName;
        });

        out.push((j + 1) + '. ' + loc.name + ' [' + scLabel + ']');
        if (loc.brief) out.push('   - 环境：' + loc.brief);
        out.push('   - 相邻可前往：' + (exitDesc.length ? exitDesc.join('、') : '暂无直接通道'));

        var scene = loc.sceneKey && mapData.scenes && mapData.scenes[loc.sceneKey];
        if (scene && Array.isArray(scene.elements)) {
          var propNames = scene.elements
            .filter(function (e) { return e.category === 'furniture' || e.category === 'decoration' || e.category === 'magic'; })
            .map(function (e) { return e.label; })
            .filter(Boolean);
          if (propNames.length) {
            out.push('   - 场景内主要陈设/地标：' + propNames.join('、'));
          }
        }
      }
      out.push('');
    }

    var actors = (mapData && mapData.atlas && mapData.atlas.actors) || [];
    if (actors.length) {
      out.push('■ 初始人物所在位置：');
      for (var a = 0; a < actors.length; a++) {
        var actLoc = findLocation(mapData, actors[a].locationKey);
        var actReg = actLoc ? findLocation(mapData, actLoc.parent) : null;
        out.push('- ' + actors[a].displayName + '：' + (actReg ? actReg.name + ' · ' : '') + (actLoc ? actLoc.name : '未指定'));
      }
      out.push('');
    }

    out.push('------------------------------');
    out.push('【附：卡内 2D 地图联动输出规则（适配 Gemini 4 全系模型，可贴入角色卡世界书或作者注释末尾）】');
    out.push('1. 每次正式回复的最末尾（严禁放在 <thought> 思考草稿中），必须单独附带一行主角当前所在位置标签：');
    var pKey = getPlayerLocationKey(mapData);
    var pLocNow = findLocation(mapData, pKey) || (regions[0] && getLocationsInRegion(mapData, regions[0].key)[0]);
    out.push('<map_pos>地点: ' + (pLocNow ? pLocNow.name : '大学城（学校）') + '</map_pos>');
    out.push('2. 仅当剧情中真正进入了一个上方清单尚未收录的新地点时，在 <map_pos> 上方附带一行新建地点标签（脚本会自动排版并按微缩蓝图绘出 2D 平面图，无需输出坐标）：');
    out.push('<map_add>名称: 新地点名 | 所属: 地区名 | 相连: 相邻已有地点名 | 蓝图: 室内场所/校园/住宅街区/车站/运河水街/港区/机构总部/古都社林/观测站/温泉乡/野外险境 | 简介: 一句话环境说明</map_add>');
    out.push('3. 仅当当前场景因剧情新出现关键异变点或特殊物件时，可按需附带一行物件标签：');
    out.push('<map_prop>名称: 深渊裂隙 | 样式: 异变雷达/暖光灯/船只/沙发/会议桌/树木/岩石 | 位置: 中央/左上/右上/左下/右下</map_prop>');

    return out.join('\n');
  }

  return {
    SCHEMA_VERSION: SCHEMA_VERSION,
    TERRAINS: TERRAINS,
    LOCATION_SCALES: LOCATION_SCALES,
    LINK_KINDS: LINK_KINDS,
    SCENE_CATEGORIES: SCENE_CATEGORIES,
    SCENE_BLUEPRINTS: SCENE_BLUEPRINTS,
    THEMES: THEMES,
    getAssets: getAssets,
    getBlueprintInfo: getBlueprintInfo,
    getAllBlueprintOptions: function () {
      var list = [];
      var seen = {};
      var assets = getAssets();
      if (assets && Array.isArray(assets.BLUEPRINT_CATALOG)) {
        for (var i = 0; i < assets.BLUEPRINT_CATALOG.length; i++) {
          var it = assets.BLUEPRINT_CATALOG[i];
          if (!seen[it.id]) {
            seen[it.id] = true;
            list.push({ id: it.id, label: it.label });
          }
        }
      }
      var baseKeys = Object.keys(SCENE_BLUEPRINTS);
      for (var j = 0; j < baseKeys.length; j++) {
        var bk = baseKeys[j];
        if (!seen[bk]) {
          seen[bk] = true;
          list.push({ id: bk, label: SCENE_BLUEPRINTS[bk].label });
        }
      }
      return list;
    },
    detectSceneBlueprint: detectSceneBlueprint,
    hashSeed: hashSeed,
    createRng: createRng,
    escapeXml: escapeXml,
    deepClone: deepClone,
    generateMap: generateMap,
    generateSceneForLocation: generateSceneForLocation,
    syncHierarchyVisited: syncHierarchyVisited,
    getPlayerLocationKey: getPlayerLocationKey,
    findLocation: findLocation,
    getRegions: getRegions,
    getLocationsInRegion: getLocationsInRegion,
    getBuildingsInDistrict: getBuildingsInDistrict,
    resolveHierarchyForKey: resolveHierarchyForKey,
    ensureBuildingsForDistrict: ensureBuildingsForDistrict,
    getConnectedNeighbors: getConnectedNeighbors,
    validateMapData: validateMapData,
    renderWorldSvg: renderWorldSvg,
    renderRegionSvg: renderRegionSvg,
    renderBuildingSvg: renderBuildingSvg,
    renderSceneSvg: renderSceneSvg,
    stripThinkingBlocks: stripThinkingBlocks,
    parseAiReplyPosition: parseAiReplyPosition,
    applyAiReplyToMap: applyAiReplyToMap,
    exportWorldbookText: exportWorldbookText
  };
});

}).call(__twMapCoreScope, __twMapCoreScope);
export const MapCore = __twMapCoreScope.MapCore;
export default MapCore;
