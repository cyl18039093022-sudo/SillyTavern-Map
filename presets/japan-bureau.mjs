// 由 sync-extension.mjs 从 日本全域-特灾局地图.map.json 自动同步生成
export const JAPAN_BUREAU_PRESET = {
  "schemaVersion": 1,
  "revision": 1,
  "meta": {
    "title": "日本全域 · 特灾局防灾舆图",
    "theme": "modern",
    "size": "epic",
    "seed": "日本全域-特灾局-骨架版",
    "updatedAt": "2026-12-10T08:39:08.565Z"
  },
  "atlas": {
    "locations": [
      {
        "key": "world_root",
        "name": "日本全域 · 特灾局防灾舆图",
        "scale": "world",
        "status": "visited",
        "brief": "国家名称：日本。整片疆域坐落于无尽大海之上，西靠崇山峻岭与原始森林、北靠终年积雪的高岭雪山，地势自西北向东南倾斜入海；核心陆地东西跨度约1000公里、南北约1200公里，以中心天枢市为枢纽通过四向新干线与外环干线连接东汐、西绫、北凛、南晴四方都市。"
      },
      {
        "key": "reg_beixueshan",
        "name": "北方连绵雪山",
        "scale": "region",
        "status": "mentioned",
        "parent": "world_root",
        "position": [
          500,
          -185
        ],
        "terrain": "snow",
        "brief": "北侧终年积雪的巍峨雪山与极寒高岭，向无人险境腹地纵深300至500公里，气候严酷且潜藏高危魔物与古老异变，内部危险重重。"
      },
      {
        "key": "reg_beilin",
        "name": "北凛市",
        "scale": "region",
        "status": "mentioned",
        "parent": "world_root",
        "position": [
          500,
          45
        ],
        "terrain": "snow",
        "brief": "距天枢市北侧约550公里、北靠连绵雪山与矿脉的高原重镇。气候常年偏冷多雪，以重工业设施、能源基地、高山魔力观测站与天然温泉乡闻名，是监测防备北方雪山异变的前沿门户。"
      },
      {
        "key": "reg_xishanlin",
        "name": "西部山脉与原始森林",
        "scale": "region",
        "status": "mentioned",
        "parent": "world_root",
        "position": [
          -235,
          310
        ],
        "terrain": "forest",
        "brief": "西侧绵延不绝的崇山峻岭与广袤幽深原始森林，向无人险境腹地纵深300至500公里，人迹罕至、魔力沉积复杂，潜伏未知魔物与深渊异变，内部危险重重。"
      },
      {
        "key": "reg_xiling",
        "name": "西绫市",
        "scale": "region",
        "status": "mentioned",
        "parent": "world_root",
        "position": [
          130,
          310
        ],
        "terrain": "mountain",
        "brief": "距天枢市西侧约450公里、西靠山脉与森林边缘的千年古都与历史名城。保留大片古建筑群、幽静社林、传统庭院与石板街道，生活节奏古朴舒缓。"
      },
      {
        "key": "reg_tianshu",
        "name": "天枢市",
        "scale": "region",
        "status": "mentioned",
        "parent": "world_root",
        "position": [
          500,
          310
        ],
        "terrain": "urban",
        "brief": "正中央平原腹地的日本最繁华核心大都会与四向城际新干线总枢纽。特灾局总部大楼坐落于此，统辖全域魔力监测与防灾调度；由总部派特勤载具或高机动小队跨区增援四方都市约40至60分钟即可抵达一线。"
      },
      {
        "key": "reg_dongxi",
        "name": "东汐市",
        "scale": "region",
        "status": "visited",
        "parent": "world_root",
        "position": [
          870,
          310
        ],
        "terrain": "water",
        "brief": "距天枢市东侧约400公里、西北大河汇流入海口处的河口平原与运河水网都市。跨河铁桥、沿河有轨电车与海滨防波堤串联全城，兼容水岸商业街、宜居街区、下町老街巷与旧河港仓库区，为当前剧情主要活动舞台。"
      },
      {
        "key": "reg_nanqing",
        "name": "南晴市",
        "scale": "region",
        "status": "mentioned",
        "parent": "world_root",
        "position": [
          500,
          575
        ],
        "terrain": "water",
        "brief": "距天枢市南侧约500公里、直面南部无尽大海的阳光海岸与群岛都市。由大陆沿海港口与外海离岛组成，气候温暖湿润，远洋航运、海洋贸易与滨海度假业发达。"
      },
      {
        "key": "reg_wujinhai",
        "name": "无尽大海与神秘岛链",
        "scale": "region",
        "status": "mentioned",
        "parent": "world_root",
        "position": [
          860,
          625
        ],
        "terrain": "water",
        "brief": "东侧与南侧直面的无垠海域，东南外海百余至五百海里以上散布着星罗棋布的离岛与尚未完全探明的神秘小岛屿。"
      },
      {
        "key": "loc_dx_qiansaoban",
        "name": "浅草坂住宅区（公寓202）",
        "scale": "district",
        "status": "visited",
        "parent": "reg_dongxi",
        "position": [
          200,
          180
        ],
        "terrain": "urban",
        "brief": "东汐市安静宜居的住宅片区，主角居住的公寓202室坐落于此，往返大学城与车站商业区十分便利。",
        "sceneKey": "scene_loc_dx_qiansaoban"
      },
      {
        "key": "loc_dx_daxuecheng",
        "name": "大学城（学校）",
        "scale": "district",
        "status": "visited",
        "parent": "reg_dongxi",
        "position": [
          525,
          145
        ],
        "terrain": "urban",
        "brief": "东汐市校园与文教片区，主角目前正身处这里的学校中（当前剧情停留点）。",
        "sceneKey": "scene_loc_dx_daxuecheng"
      },
      {
        "key": "loc_dx_chezhan",
        "name": "车站商业区",
        "scale": "city",
        "status": "visited",
        "parent": "reg_dongxi",
        "position": [
          480,
          345
        ],
        "terrain": "urban",
        "brief": "东汐市繁华的水岸商业与交通枢纽，城际新干线与沿河有轨电车在此交汇，向西直连天枢市。",
        "sceneKey": "scene_loc_dx_chezhan"
      },
      {
        "key": "loc_dx_chengdong",
        "name": "城东旧街区",
        "scale": "district",
        "status": "visited",
        "parent": "reg_dongxi",
        "position": [
          805,
          225
        ],
        "terrain": "urban",
        "brief": "烟火气浓郁的下町老街巷与跨河铁桥片区，潮汐运河纵横，巷弄密集、保留着旧时代市井风貌。",
        "sceneKey": "scene_loc_dx_chengdong"
      },
      {
        "key": "loc_dx_nangang",
        "name": "南港港区",
        "scale": "district",
        "status": "visited",
        "parent": "reg_dongxi",
        "position": [
          760,
          465
        ],
        "terrain": "water",
        "brief": "位于大河入海口与海滨防波堤沿线的港区与旧河港仓库区，面朝东南外海航线。",
        "sceneKey": "scene_loc_dx_nangang"
      },
      {
        "key": "loc_ts_hq",
        "name": "特灾局总部大楼",
        "scale": "building",
        "status": "mentioned",
        "parent": "reg_tianshu",
        "position": [
          365,
          235
        ],
        "terrain": "urban",
        "brief": "坐落于天枢市核心行政区，局长桐生宗一郎、四大科室副局长（黑川慎吾、天宫静流、朝仓美晴、神谷直人）及直属七支魔法少女战斗小队的大本营，统筹全域魔力监测、防灾调度与内查运转。",
        "sceneKey": "scene_loc_ts_hq"
      },
      {
        "key": "loc_ts_hub",
        "name": "天枢中央新干线总站",
        "scale": "city",
        "status": "mentioned",
        "parent": "reg_tianshu",
        "position": [
          635,
          345
        ],
        "terrain": "urban",
        "brief": "辐射东西南北四条城际高速新干线的全国中枢，四周摩天大楼与顶级商圈林立，1.5至2小时通达四方都市。",
        "sceneKey": "scene_loc_ts_hub"
      },
      {
        "key": "loc_xl_oldtown",
        "name": "西绫古建筑群与石板街",
        "scale": "district",
        "status": "mentioned",
        "parent": "reg_xiling",
        "position": [
          600,
          305
        ],
        "terrain": "urban",
        "brief": "千年古都核心历史街区，保留传统庭院、古建与石板街道，接入往返天枢市的西向城际新干线。",
        "sceneKey": "scene_loc_xl_oldtown"
      },
      {
        "key": "loc_xl_shrine",
        "name": "西郊幽静社林",
        "scale": "outdoor",
        "status": "mentioned",
        "parent": "reg_xiling",
        "position": [
          315,
          290
        ],
        "terrain": "forest",
        "brief": "古都西郊古木参天的幽静社林，继续向西深入便踏入人迹罕至、危险重重的西部山脉与原始森林。",
        "sceneKey": "scene_loc_xl_shrine"
      },
      {
        "key": "loc_bl_obs",
        "name": "高山魔力观测站与重工区",
        "scale": "building",
        "status": "mentioned",
        "parent": "reg_beilin",
        "position": [
          485,
          190
        ],
        "terrain": "mountain",
        "brief": "北凛市北缘的大型重工业、能源基地与高山魔力观测站，负责监测北方连绵雪山深处的魔力异常。",
        "sceneKey": "scene_loc_bl_obs"
      },
      {
        "key": "loc_bl_onsen",
        "name": "北凛天然温泉乡",
        "scale": "district",
        "status": "mentioned",
        "parent": "reg_beilin",
        "position": [
          515,
          405
        ],
        "terrain": "snow",
        "brief": "凛冬之城闻名的天然温泉街区与高原城镇中心，接入往返天枢市的北向城际新干线。",
        "sceneKey": "scene_loc_bl_onsen"
      },
      {
        "key": "loc_nq_port",
        "name": "南晴大陆沿海港口",
        "scale": "city",
        "status": "mentioned",
        "parent": "reg_nanqing",
        "position": [
          470,
          225
        ],
        "terrain": "water",
        "brief": "温暖湿润的大陆沿海主港，远洋航运与海洋贸易兴盛，接入往返天枢市的南向城际新干线。",
        "sceneKey": "scene_loc_nq_port"
      },
      {
        "key": "loc_nq_islands",
        "name": "南晴外海离岛群",
        "scale": "district",
        "status": "mentioned",
        "parent": "reg_nanqing",
        "position": [
          545,
          420
        ],
        "terrain": "water",
        "brief": "散布在南晴市近海的阳光度假离岛，向外海延伸出通往无尽大海神秘小岛屿的远洋航线。",
        "sceneKey": "scene_loc_nq_islands"
      },
      {
        "key": "loc_xsl_edge",
        "name": "西部山林险境边缘",
        "scale": "outdoor",
        "status": "mentioned",
        "parent": "reg_xishanlin",
        "position": [
          520,
          310
        ],
        "terrain": "forest",
        "brief": "向西纵深300至500公里的崇山峻岭与原始森林前沿，魔力沉积复杂，常有未知魔物与深渊异变潜伏。",
        "sceneKey": "scene_loc_xsl_edge"
      },
      {
        "key": "loc_bxs_pass",
        "name": "北方雪山高危冰谷",
        "scale": "outdoor",
        "status": "mentioned",
        "parent": "reg_beixueshan",
        "position": [
          500,
          320
        ],
        "terrain": "snow",
        "brief": "终年积雪的高岭冰峰深处，气候极端严酷，潜藏高危魔物与古老异变。",
        "sceneKey": "scene_loc_bxs_pass"
      },
      {
        "key": "loc_wjh_isle",
        "name": "外海未探明神秘岛群",
        "scale": "outdoor",
        "status": "mentioned",
        "parent": "reg_wujinhai",
        "position": [
          500,
          310
        ],
        "terrain": "water",
        "brief": "位于东南外海百余至五百海里以上的远洋海域，散布着诸多鲜为人知的神秘小岛屿。",
        "sceneKey": "scene_loc_wjh_isle"
      }
    ],
    "links": [
      {
        "id": "rlink_e",
        "from": "reg_tianshu",
        "to": "reg_dongxi",
        "kind": "road",
        "label": "东向新干线·400km（1.5~2h）",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_w",
        "from": "reg_tianshu",
        "to": "reg_xiling",
        "kind": "road",
        "label": "西向新干线·450km（1.5~2h）",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_n",
        "from": "reg_tianshu",
        "to": "reg_beilin",
        "kind": "road",
        "label": "北向新干线·550km（1.5~2h）",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_s",
        "from": "reg_tianshu",
        "to": "reg_nanqing",
        "kind": "road",
        "label": "南向新干线·500km（1.5~2h）",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_ring_ne",
        "from": "reg_beilin",
        "to": "reg_dongxi",
        "kind": "path",
        "label": "东北外环干线（2.5~3h）",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_ring_se",
        "from": "reg_dongxi",
        "to": "reg_nanqing",
        "kind": "path",
        "label": "东南外环干线（2.5~3h）",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_ring_sw",
        "from": "reg_nanqing",
        "to": "reg_xiling",
        "kind": "path",
        "label": "西南外环干线（2.5~3h）",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_ring_nw",
        "from": "reg_xiling",
        "to": "reg_beilin",
        "kind": "path",
        "label": "西北外环干线（2.5~3h）",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_west_wild",
        "from": "reg_xiling",
        "to": "reg_xishanlin",
        "kind": "path",
        "label": "西郊入山险道",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_north_snow",
        "from": "reg_beilin",
        "to": "reg_beixueshan",
        "kind": "path",
        "label": "北麓雪线山口",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_south_sea",
        "from": "reg_nanqing",
        "to": "reg_wujinhai",
        "kind": "path",
        "label": "远洋离岛航线",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "rlink_east_sea",
        "from": "reg_dongxi",
        "to": "reg_wujinhai",
        "kind": "path",
        "label": "河口出海航线",
        "bidirectional": true,
        "scope": "world"
      },
      {
        "id": "dx_1",
        "from": "loc_dx_qiansaoban",
        "to": "loc_dx_daxuecheng",
        "kind": "road",
        "label": "日常通勤干道",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "dx_2",
        "from": "loc_dx_qiansaoban",
        "to": "loc_dx_chezhan",
        "kind": "road",
        "label": "沿河有轨电车",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "dx_3",
        "from": "loc_dx_daxuecheng",
        "to": "loc_dx_chezhan",
        "kind": "road",
        "label": "学园电车线",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "dx_4",
        "from": "loc_dx_daxuecheng",
        "to": "loc_dx_chengdong",
        "kind": "road",
        "label": "跨河铁桥",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "dx_5",
        "from": "loc_dx_chezhan",
        "to": "loc_dx_chengdong",
        "kind": "road",
        "label": "潮汐运河主街",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "dx_6",
        "from": "loc_dx_chezhan",
        "to": "loc_dx_nangang",
        "kind": "road",
        "label": "临港大道",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "dx_7",
        "from": "loc_dx_chengdong",
        "to": "loc_dx_nangang",
        "kind": "path",
        "label": "旧河港堤道",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "ts_1",
        "from": "loc_ts_hq",
        "to": "loc_ts_hub",
        "kind": "road",
        "label": "核心行政大道",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "xl_1",
        "from": "loc_xl_oldtown",
        "to": "loc_xl_shrine",
        "kind": "path",
        "label": "古都石板参道",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "bl_1",
        "from": "loc_bl_obs",
        "to": "loc_bl_onsen",
        "kind": "road",
        "label": "高原盘山公路",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "nq_1",
        "from": "loc_nq_port",
        "to": "loc_nq_islands",
        "kind": "path",
        "label": "近海渡轮航线",
        "bidirectional": true,
        "scope": "region"
      },
      {
        "id": "x_ts_dx",
        "from": "loc_ts_hub",
        "to": "loc_dx_chezhan",
        "kind": "road",
        "label": "东向新干线·400km（特勤驰援40~60分）",
        "bidirectional": true,
        "scope": "cross"
      },
      {
        "id": "x_ts_xl",
        "from": "loc_ts_hub",
        "to": "loc_xl_oldtown",
        "kind": "road",
        "label": "西向新干线·450km（1.5~2h）",
        "bidirectional": true,
        "scope": "cross"
      },
      {
        "id": "x_ts_bl",
        "from": "loc_ts_hub",
        "to": "loc_bl_onsen",
        "kind": "road",
        "label": "北向新干线·550km（1.5~2h）",
        "bidirectional": true,
        "scope": "cross"
      },
      {
        "id": "x_ts_nq",
        "from": "loc_ts_hub",
        "to": "loc_nq_port",
        "kind": "road",
        "label": "南向新干线·500km（1.5~2h）",
        "bidirectional": true,
        "scope": "cross"
      },
      {
        "id": "x_dx_sea",
        "from": "loc_dx_nangang",
        "to": "loc_wjh_isle",
        "kind": "path",
        "label": "河口出海航线",
        "bidirectional": true,
        "scope": "cross"
      },
      {
        "id": "x_nq_sea",
        "from": "loc_nq_islands",
        "to": "loc_wjh_isle",
        "kind": "path",
        "label": "远洋离岛航线",
        "bidirectional": true,
        "scope": "cross"
      },
      {
        "id": "x_xl_wild",
        "from": "loc_xl_shrine",
        "to": "loc_xsl_edge",
        "kind": "path",
        "label": "西郊入山险道",
        "bidirectional": true,
        "scope": "cross"
      },
      {
        "id": "x_bl_snow",
        "from": "loc_bl_obs",
        "to": "loc_bxs_pass",
        "kind": "path",
        "label": "北麓雪线山口",
        "bidirectional": true,
        "scope": "cross"
      }
    ],
    "actors": [
      {
        "actorKey": "player",
        "displayName": "主角",
        "locationKey": "loc_dx_daxuecheng"
      }
    ]
  },
  "scenes": {
    "scene_loc_dx_qiansaoban": {
      "key": "scene_loc_dx_qiansaoban",
      "locationKey": "loc_dx_qiansaoban",
      "blueprintId": "residential",
      "name": "浅草坂住宅区（公寓202） · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        422,
        270
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "tile",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_dx_qiansaoban_ground_1"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "asphalt",
          "closed": false,
          "strokeWidth": 46,
          "locked": true,
          "geometry": {
            "points": [
              [
                34,
                270
              ],
              [
                766,
                270
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_qiansaoban_road1_2"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "asphalt",
          "closed": false,
          "strokeWidth": 40,
          "locked": true,
          "geometry": {
            "points": [
              [
                422,
                44
              ],
              [
                422,
                476
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_qiansaoban_road2_3"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 378,
            "y": 252,
            "w": 16,
            "h": 36
          },
          "label": "",
          "id": "loc_dx_qiansaoban_cw1_4"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 404,
            "y": 224,
            "w": 36,
            "h": 16
          },
          "label": "",
          "id": "loc_dx_qiansaoban_cw2_5"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "wood",
          "geometry": {
            "x": 74,
            "y": 74,
            "w": 286,
            "h": 146
          },
          "label": "",
          "id": "loc_dx_qiansaoban_apt_bg_6"
        },
        {
          "category": "wall",
          "shape": "path",
          "closed": false,
          "strokeWidth": 7,
          "locked": true,
          "geometry": {
            "points": [
              [
                202,
                220
              ],
              [
                74,
                220
              ],
              [
                74,
                74
              ],
              [
                360,
                74
              ],
              [
                360,
                220
              ],
              [
                244,
                220
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_qiansaoban_apt_wall_7"
        },
        {
          "category": "wall",
          "shape": "path",
          "closed": false,
          "strokeWidth": 5,
          "locked": true,
          "geometry": {
            "points": [
              [
                212,
                74
              ],
              [
                212,
                178
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_qiansaoban_apt_div_8"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "wood",
          "detail": "bed",
          "geometry": {
            "x": 92,
            "y": 88,
            "w": 72,
            "h": 86
          },
          "label": "公寓202 所在栋",
          "id": "loc_dx_qiansaoban_apt_bed_9"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "carpet",
          "detail": "sofa-set",
          "geometry": {
            "x": 230,
            "y": 92,
            "w": 112,
            "h": 84
          },
          "label": "",
          "id": "loc_dx_qiansaoban_apt_sofa_10"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "stone",
          "detail": "stairs",
          "geometry": {
            "x": 168,
            "y": 178,
            "w": 32,
            "h": 36
          },
          "label": "",
          "id": "loc_dx_qiansaoban_apt_stair_11"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "door-swing",
          "geometry": {
            "x": 206,
            "y": 196,
            "w": 24,
            "h": 24
          },
          "label": "",
          "id": "loc_dx_qiansaoban_apt_door_12"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "grass",
          "geometry": {
            "x": 472,
            "y": 74,
            "w": 262,
            "h": 148
          },
          "label": "浅草坂绿荫公园",
          "id": "loc_dx_qiansaoban_park_13"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "material": "sand",
          "geometry": {
            "x": 562,
            "y": 152,
            "r": 34
          },
          "label": "",
          "id": "loc_dx_qiansaoban_park_sand_14"
        },
        {
          "category": "water",
          "shape": "circle",
          "detail": "fountain-pool",
          "geometry": {
            "x": 670,
            "y": 168,
            "r": 28
          },
          "label": "",
          "id": "loc_dx_qiansaoban_park_pool_15"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 506,
            "y": 108,
            "r": 24
          },
          "label": "",
          "id": "loc_dx_qiansaoban_pt1_16"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 696,
            "y": 106,
            "r": 26
          },
          "label": "",
          "id": "loc_dx_qiansaoban_pt2_17"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 632,
            "y": 100,
            "r": 20
          },
          "label": "",
          "id": "loc_dx_qiansaoban_pt3_18"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 76,
            "y": 322,
            "w": 132,
            "h": 112
          },
          "label": "坡道一户建",
          "id": "loc_dx_qiansaoban_h1_19"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 232,
            "y": 324,
            "w": 142,
            "h": 102
          },
          "label": "24H 便利店",
          "id": "loc_dx_qiansaoban_shop_20"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "wood",
          "detail": "pitched-roof",
          "geometry": {
            "x": 474,
            "y": 324,
            "w": 118,
            "h": 108
          },
          "label": "木质公寓楼",
          "id": "loc_dx_qiansaoban_h2_21"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 614,
            "y": 324,
            "w": 118,
            "h": 108
          },
          "label": "街角咖啡屋",
          "id": "loc_dx_qiansaoban_h3_22"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 392,
            "y": 244,
            "r": 6
          },
          "label": "",
          "id": "loc_dx_qiansaoban_lamp1_23"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 452,
            "y": 298,
            "r": 6
          },
          "label": "",
          "id": "loc_dx_qiansaoban_lamp2_24"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 大学城（学校）",
          "targetLocationKey": "loc_dx_daxuecheng",
          "id": "loc_dx_qiansaoban_door_25"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 车站商业区",
          "targetLocationKey": "loc_dx_chezhan",
          "id": "loc_dx_qiansaoban_door_26"
        }
      ]
    },
    "scene_loc_dx_daxuecheng": {
      "key": "scene_loc_dx_daxuecheng",
      "locationKey": "loc_dx_daxuecheng",
      "blueprintId": "campus",
      "name": "大学城（学校） · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        372,
        274
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "grass",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_dx_daxuecheng_ground_1"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "stone",
          "locked": true,
          "geometry": {
            "x": 280,
            "y": 228,
            "w": 185,
            "h": 98
          },
          "label": "",
          "id": "loc_dx_daxuecheng_plaza_bg_2"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "stone",
          "closed": false,
          "strokeWidth": 42,
          "locked": true,
          "geometry": {
            "points": [
              [
                38,
                274
              ],
              [
                762,
                274
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_daxuecheng_road1_3"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "stone",
          "closed": false,
          "strokeWidth": 36,
          "locked": true,
          "geometry": {
            "points": [
              [
                372,
                46
              ],
              [
                372,
                474
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_daxuecheng_road2_4"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 356,
            "y": 318,
            "w": 32,
            "h": 16
          },
          "label": "",
          "id": "loc_dx_daxuecheng_cw1_5"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 426,
            "y": 256,
            "w": 16,
            "h": 36
          },
          "label": "",
          "id": "loc_dx_daxuecheng_cw2_6"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "track",
          "detail": "track-field",
          "geometry": {
            "x": 452,
            "y": 74,
            "w": 282,
            "h": 166
          },
          "label": "田径操场",
          "id": "loc_dx_daxuecheng_track_7"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 74,
            "y": 72,
            "w": 252,
            "h": 72
          },
          "label": "综合教学主楼",
          "id": "loc_dx_daxuecheng_teach1_8"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 74,
            "y": 144,
            "w": 74,
            "h": 96
          },
          "label": "理化实验楼",
          "id": "loc_dx_daxuecheng_teach2_9"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "sand",
          "locked": true,
          "geometry": {
            "x": 158,
            "y": 154,
            "w": 156,
            "h": 80
          },
          "label": "",
          "id": "loc_dx_daxuecheng_courtyard_10"
        },
        {
          "category": "water",
          "shape": "circle",
          "material": "stone",
          "detail": "fountain-pool",
          "geometry": {
            "x": 236,
            "y": 194,
            "r": 22
          },
          "label": "",
          "id": "loc_dx_daxuecheng_fountain_11"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 88,
            "y": 332,
            "w": 222,
            "h": 112
          },
          "label": "校园图书馆",
          "id": "loc_dx_daxuecheng_lib_12"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 468,
            "y": 336,
            "w": 204,
            "h": 98
          },
          "label": "学生活动礼堂",
          "id": "loc_dx_daxuecheng_hall_13"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "stone",
          "detail": "stairs",
          "geometry": {
            "x": 316,
            "y": 362,
            "w": 26,
            "h": 48
          },
          "label": "",
          "id": "loc_dx_daxuecheng_stairs_14"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 336,
            "y": 164,
            "r": 24
          },
          "label": "",
          "id": "loc_dx_daxuecheng_t1_15"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 336,
            "y": 214,
            "r": 20
          },
          "label": "",
          "id": "loc_dx_daxuecheng_t2_16"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 710,
            "y": 368,
            "r": 28
          },
          "label": "",
          "id": "loc_dx_daxuecheng_t3_17"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 694,
            "y": 422,
            "r": 24
          },
          "label": "",
          "id": "loc_dx_daxuecheng_t4_18"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 424,
            "y": 102,
            "r": 22
          },
          "label": "",
          "id": "loc_dx_daxuecheng_t5_19"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 344,
            "y": 246,
            "r": 6
          },
          "label": "",
          "id": "loc_dx_daxuecheng_lamp1_20"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 404,
            "y": 304,
            "r": 6
          },
          "label": "",
          "id": "loc_dx_daxuecheng_lamp2_21"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 36,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 浅草坂住宅区（公寓202）",
          "targetLocationKey": "loc_dx_qiansaoban",
          "id": "loc_dx_daxuecheng_door_22"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 车站商业区",
          "targetLocationKey": "loc_dx_chezhan",
          "id": "loc_dx_daxuecheng_door_23"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 城东旧街区",
          "targetLocationKey": "loc_dx_chengdong",
          "id": "loc_dx_daxuecheng_door_24"
        }
      ]
    },
    "scene_loc_dx_chezhan": {
      "key": "scene_loc_dx_chezhan",
      "locationKey": "loc_dx_chezhan",
      "blueprintId": "station",
      "name": "车站商业区 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        400,
        220
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "stone",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_dx_chezhan_ground_1"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "rail",
          "detail": "rail-track",
          "locked": true,
          "geometry": {
            "x": 32,
            "y": 74,
            "w": 736,
            "h": 48
          },
          "label": "",
          "id": "loc_dx_chezhan_rail_2"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 118,
            "y": 126,
            "w": 564,
            "h": 52
          },
          "label": "城际新干线高架站台",
          "id": "loc_dx_chezhan_plat_3"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "asphalt",
          "closed": false,
          "strokeWidth": 46,
          "locked": true,
          "geometry": {
            "points": [
              [
                400,
                182
              ],
              [
                400,
                476
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_chezhan_avenue_4"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "asphalt",
          "closed": false,
          "strokeWidth": 40,
          "locked": true,
          "geometry": {
            "points": [
              [
                34,
                298
              ],
              [
                766,
                298
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_chezhan_cross_5"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 382,
            "y": 244,
            "w": 36,
            "h": 16
          },
          "label": "",
          "id": "loc_dx_chezhan_cw1_6"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 332,
            "y": 280,
            "w": 16,
            "h": 36
          },
          "label": "",
          "id": "loc_dx_chezhan_cw2_7"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 452,
            "y": 280,
            "w": 16,
            "h": 36
          },
          "label": "",
          "id": "loc_dx_chezhan_cw3_8"
        },
        {
          "category": "water",
          "shape": "circle",
          "material": "stone",
          "detail": "fountain-pool",
          "geometry": {
            "x": 400,
            "y": 298,
            "r": 38
          },
          "label": "站前喷泉广场",
          "id": "loc_dx_chezhan_plaza_9"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "metal",
          "detail": "modern-roof",
          "geometry": {
            "x": 84,
            "y": 204,
            "w": 230,
            "h": 54
          },
          "label": "沿河有轨电车枢纽",
          "id": "loc_dx_chezhan_tram_10"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 486,
            "y": 198,
            "w": 244,
            "h": 64
          },
          "label": "商业连廊办公塔",
          "id": "loc_dx_chezhan_hotel_11"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 78,
            "y": 344,
            "w": 266,
            "h": 108
          },
          "label": "水岸百货商厦",
          "id": "loc_dx_chezhan_mall1_12"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 462,
            "y": 344,
            "w": 266,
            "h": 108
          },
          "label": "霓虹步行商业街",
          "id": "loc_dx_chezhan_mall2_13"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 356,
            "y": 214,
            "r": 19
          },
          "label": "",
          "id": "loc_dx_chezhan_t1_14"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 444,
            "y": 214,
            "r": 19
          },
          "label": "",
          "id": "loc_dx_chezhan_t2_15"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 360,
            "y": 340,
            "r": 6
          },
          "label": "",
          "id": "loc_dx_chezhan_lamp1_16"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 440,
            "y": 340,
            "r": 6
          },
          "label": "",
          "id": "loc_dx_chezhan_lamp2_17"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 36,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 浅草坂住宅区（公寓202）",
          "targetLocationKey": "loc_dx_qiansaoban",
          "id": "loc_dx_chezhan_door_18"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 44,
            "w": 148,
            "h": 30
          },
          "label": "通往 大学城（学校）",
          "targetLocationKey": "loc_dx_daxuecheng",
          "id": "loc_dx_chezhan_door_19"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 城东旧街区",
          "targetLocationKey": "loc_dx_chengdong",
          "id": "loc_dx_chezhan_door_20"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 南港港区",
          "targetLocationKey": "loc_dx_nangang",
          "id": "loc_dx_chezhan_door_21"
        }
      ]
    },
    "scene_loc_dx_chengdong": {
      "key": "scene_loc_dx_chengdong",
      "locationKey": "loc_dx_chengdong",
      "blueprintId": "canal",
      "name": "城东旧街区 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "warm",
      "isIndoor": false,
      "actorSpawn": [
        224,
        304
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "stone",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_dx_chengdong_ground_1"
        },
        {
          "category": "water",
          "shape": "curve",
          "material": "water",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                34,
                174
              ],
              [
                250,
                150
              ],
              [
                528,
                224
              ],
              [
                768,
                202
              ],
              [
                768,
                306
              ],
              [
                516,
                330
              ],
              [
                244,
                256
              ],
              [
                34,
                282
              ]
            ]
          },
          "label": "潮汐运河水道",
          "id": "loc_dx_chengdong_canal_2"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "stone",
          "closed": false,
          "strokeWidth": 28,
          "locked": true,
          "geometry": {
            "points": [
              [
                224,
                48
              ],
              [
                224,
                474
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_chengdong_alley1_3"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "stone",
          "closed": false,
          "strokeWidth": 28,
          "locked": true,
          "geometry": {
            "points": [
              [
                564,
                48
              ],
              [
                564,
                474
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_chengdong_alley2_4"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "wood",
          "detail": "bridge",
          "geometry": {
            "x": 194,
            "y": 148,
            "w": 60,
            "h": 118
          },
          "label": "西跨河铁桥",
          "id": "loc_dx_chengdong_bridge1_5"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "wood",
          "detail": "bridge",
          "geometry": {
            "x": 534,
            "y": 214,
            "w": 60,
            "h": 122
          },
          "label": "东跨河铁桥",
          "id": "loc_dx_chengdong_bridge2_6"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "boat",
          "geometry": {
            "x": 356,
            "y": 222,
            "w": 72,
            "h": 24
          },
          "label": "",
          "id": "loc_dx_chengdong_boat1_7"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 64,
            "y": 68,
            "w": 126,
            "h": 78
          },
          "label": "下町老铺",
          "id": "loc_dx_chengdong_old1_8"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "wood",
          "detail": "pitched-roof",
          "geometry": {
            "x": 266,
            "y": 66,
            "w": 124,
            "h": 70
          },
          "label": "古旧书屋",
          "id": "loc_dx_chengdong_old2_9"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 406,
            "y": 74,
            "w": 122,
            "h": 78
          },
          "label": "老街商店街",
          "id": "loc_dx_chengdong_old3_10"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "wood",
          "detail": "shrine-roof",
          "geometry": {
            "x": 608,
            "y": 72,
            "w": 132,
            "h": 102
          },
          "label": "河畔茶屋",
          "id": "loc_dx_chengdong_old4_11"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "wood",
          "detail": "pitched-roof",
          "geometry": {
            "x": 64,
            "y": 326,
            "w": 126,
            "h": 118
          },
          "label": "旧式町屋群",
          "id": "loc_dx_chengdong_old5_12"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 268,
            "y": 334,
            "w": 132,
            "h": 104
          },
          "label": "南岸酒肆",
          "id": "loc_dx_chengdong_old6_13"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "wood",
          "detail": "pitched-roof",
          "geometry": {
            "x": 414,
            "y": 354,
            "w": 116,
            "h": 86
          },
          "label": "窄巷民居",
          "id": "loc_dx_chengdong_old7_14"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 676,
            "y": 382,
            "r": 28
          },
          "label": "",
          "id": "loc_dx_chengdong_t1_15"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 722,
            "y": 422,
            "r": 22
          },
          "label": "",
          "id": "loc_dx_chengdong_t2_16"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 258,
            "y": 274,
            "r": 6
          },
          "label": "",
          "id": "loc_dx_chengdong_lamp1_17"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 526,
            "y": 344,
            "r": 6
          },
          "label": "",
          "id": "loc_dx_chengdong_lamp2_18"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 36,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 大学城（学校）",
          "targetLocationKey": "loc_dx_daxuecheng",
          "id": "loc_dx_chengdong_door_19"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 车站商业区",
          "targetLocationKey": "loc_dx_chezhan",
          "id": "loc_dx_chengdong_door_20"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 南港港区",
          "targetLocationKey": "loc_dx_nangang",
          "id": "loc_dx_chengdong_door_21"
        }
      ]
    },
    "scene_loc_dx_nangang": {
      "key": "scene_loc_dx_nangang",
      "locationKey": "loc_dx_nangang",
      "blueprintId": "harbor",
      "name": "南港港区 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        318,
        224
      ],
      "elements": [
        {
          "category": "water",
          "shape": "rect",
          "material": "water",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_dx_nangang_sea_1"
        },
        {
          "category": "terrain",
          "shape": "path",
          "material": "stone",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                28,
                38
              ],
              [
                772,
                38
              ],
              [
                772,
                168
              ],
              [
                502,
                206
              ],
              [
                362,
                314
              ],
              [
                254,
                482
              ],
              [
                28,
                482
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_nangang_land_2"
        },
        {
          "category": "wall",
          "shape": "path",
          "closed": false,
          "strokeWidth": 9,
          "locked": true,
          "geometry": {
            "points": [
              [
                768,
                168
              ],
              [
                502,
                206
              ],
              [
                362,
                314
              ],
              [
                254,
                478
              ]
            ]
          },
          "label": "",
          "id": "loc_dx_nangang_seawall_3"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "wood",
          "detail": "pier",
          "geometry": {
            "x": 522,
            "y": 202,
            "w": 42,
            "h": 174
          },
          "label": "一号栈桥码头",
          "id": "loc_dx_nangang_pier1_4"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "wood",
          "detail": "pier",
          "geometry": {
            "x": 354,
            "y": 320,
            "w": 156,
            "h": 40
          },
          "label": "二号货运栈桥",
          "id": "loc_dx_nangang_pier2_5"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "boat",
          "geometry": {
            "x": 576,
            "y": 248,
            "w": 30,
            "h": 86
          },
          "label": "",
          "id": "loc_dx_nangang_boat1_6"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "boat",
          "geometry": {
            "x": 388,
            "y": 374,
            "w": 86,
            "h": 28
          },
          "label": "",
          "id": "loc_dx_nangang_boat2_7"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "geometry": {
            "x": 662,
            "y": 262,
            "w": 28,
            "h": 184
          },
          "label": "海滨防波堤",
          "id": "loc_dx_nangang_breakwater_8"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "metal",
          "detail": "modern-roof",
          "geometry": {
            "x": 72,
            "y": 78,
            "w": 214,
            "h": 92
          },
          "label": "旧河港一号仓库",
          "id": "loc_dx_nangang_wh1_9"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "concrete",
          "detail": "containers",
          "geometry": {
            "x": 344,
            "y": 94,
            "w": 234,
            "h": 86
          },
          "label": "临港集装箱堆场",
          "id": "loc_dx_nangang_cont_10"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 74,
            "y": 218,
            "w": 162,
            "h": 132
          },
          "label": "港务调度站",
          "id": "loc_dx_nangang_wh3_11"
        },
        {
          "category": "magic",
          "shape": "circle",
          "material": "concrete",
          "detail": "lamp-post",
          "geometry": {
            "x": 676,
            "y": 248,
            "r": 16
          },
          "label": "防波堤灯塔",
          "id": "loc_dx_nangang_lighthouse_12"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 718,
            "y": 418,
            "r": 22
          },
          "label": "",
          "id": "loc_dx_nangang_rock1_13"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 108,
            "y": 416,
            "r": 24
          },
          "label": "",
          "id": "loc_dx_nangang_t1_14"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 36,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 车站商业区",
          "targetLocationKey": "loc_dx_chezhan",
          "id": "loc_dx_nangang_door_15"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 44,
            "w": 148,
            "h": 30
          },
          "label": "通往 城东旧街区",
          "targetLocationKey": "loc_dx_chengdong",
          "id": "loc_dx_nangang_door_16"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 外海未探明神秘岛群",
          "targetLocationKey": "loc_wjh_isle",
          "id": "loc_dx_nangang_door_17"
        }
      ]
    },
    "scene_loc_ts_hq": {
      "key": "scene_loc_ts_hq",
      "locationKey": "loc_ts_hq",
      "blueprintId": "hq_indoor",
      "name": "特灾局总部大楼 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "cool",
      "isIndoor": true,
      "actorSpawn": [
        400,
        386
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "marble",
          "locked": true,
          "geometry": {
            "x": 66,
            "y": 54,
            "w": 668,
            "h": 412
          },
          "label": "",
          "id": "loc_ts_hq_floor_1"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "tile",
          "locked": true,
          "geometry": {
            "x": 74,
            "y": 62,
            "w": 210,
            "h": 146
          },
          "label": "",
          "id": "loc_ts_hq_z1_2"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "tile",
          "locked": true,
          "geometry": {
            "x": 516,
            "y": 62,
            "w": 210,
            "h": 146
          },
          "label": "",
          "id": "loc_ts_hq_z2_3"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "carpet",
          "locked": true,
          "geometry": {
            "x": 74,
            "y": 312,
            "w": 210,
            "h": 146
          },
          "label": "",
          "id": "loc_ts_hq_z3_4"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "tile",
          "locked": true,
          "geometry": {
            "x": 516,
            "y": 312,
            "w": 210,
            "h": 146
          },
          "label": "",
          "id": "loc_ts_hq_z4_5"
        },
        {
          "category": "wall",
          "shape": "path",
          "closed": false,
          "strokeWidth": 10,
          "locked": true,
          "geometry": {
            "points": [
              [
                346,
                466
              ],
              [
                66,
                466
              ],
              [
                66,
                54
              ],
              [
                346,
                54
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hq_wall_nw_6"
        },
        {
          "category": "wall",
          "shape": "path",
          "closed": false,
          "strokeWidth": 10,
          "locked": true,
          "geometry": {
            "points": [
              [
                454,
                54
              ],
              [
                734,
                54
              ],
              [
                734,
                224
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hq_wall_ne_7"
        },
        {
          "category": "wall",
          "shape": "path",
          "closed": false,
          "strokeWidth": 10,
          "locked": true,
          "geometry": {
            "points": [
              [
                734,
                296
              ],
              [
                734,
                466
              ],
              [
                454,
                466
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hq_wall_se_8"
        },
        {
          "category": "wall",
          "shape": "path",
          "detail": "glass-wall",
          "closed": false,
          "strokeWidth": 5,
          "locked": true,
          "geometry": {
            "points": [
              [
                284,
                62
              ],
              [
                284,
                158
              ],
              [
                284,
                208
              ],
              [
                132,
                208
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hq_gw1_9"
        },
        {
          "category": "wall",
          "shape": "path",
          "detail": "glass-wall",
          "closed": false,
          "strokeWidth": 5,
          "locked": true,
          "geometry": {
            "points": [
              [
                516,
                62
              ],
              [
                516,
                208
              ],
              [
                668,
                208
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hq_gw2_10"
        },
        {
          "category": "wall",
          "shape": "path",
          "detail": "glass-wall",
          "closed": false,
          "strokeWidth": 5,
          "locked": true,
          "geometry": {
            "points": [
              [
                284,
                458
              ],
              [
                284,
                312
              ],
              [
                132,
                312
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hq_gw3_11"
        },
        {
          "category": "wall",
          "shape": "path",
          "detail": "glass-wall",
          "closed": false,
          "strokeWidth": 5,
          "locked": true,
          "geometry": {
            "points": [
              [
                516,
                458
              ],
              [
                516,
                312
              ],
              [
                668,
                312
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hq_gw4_12"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "door-swing",
          "geometry": {
            "x": 96,
            "y": 208,
            "w": 28,
            "h": 28
          },
          "label": "",
          "id": "loc_ts_hq_ds1_13"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "door-swing",
          "geometry": {
            "x": 676,
            "y": 208,
            "w": 28,
            "h": 28
          },
          "label": "",
          "id": "loc_ts_hq_ds2_14"
        },
        {
          "category": "magic",
          "shape": "circle",
          "material": "glass",
          "detail": "holo-radar",
          "geometry": {
            "x": 400,
            "y": 260,
            "r": 54
          },
          "label": "全域魔力监测台",
          "id": "loc_ts_hq_holo_15"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "wood",
          "detail": "conf-table",
          "geometry": {
            "x": 102,
            "y": 98,
            "w": 152,
            "h": 74
          },
          "label": "对策指挥室",
          "id": "loc_ts_hq_d1_tbl_16"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "stone",
          "detail": "workstation-row",
          "geometry": {
            "x": 540,
            "y": 86,
            "w": 162,
            "h": 48
          },
          "label": "情报监测科",
          "id": "loc_ts_hq_d2_w1_17"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "stone",
          "detail": "workstation-row",
          "geometry": {
            "x": 540,
            "y": 146,
            "w": 162,
            "h": 48
          },
          "label": "",
          "id": "loc_ts_hq_d2_w2_18"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "carpet",
          "detail": "sofa-set",
          "geometry": {
            "x": 94,
            "y": 344,
            "w": 118,
            "h": 92
          },
          "label": "特勤小队整备区",
          "id": "loc_ts_hq_d3_sofa_19"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "metal",
          "detail": "shelf",
          "geometry": {
            "x": 226,
            "y": 336,
            "w": 42,
            "h": 104
          },
          "label": "",
          "id": "loc_ts_hq_d3_rack_20"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "stone",
          "detail": "workstation-row",
          "geometry": {
            "x": 542,
            "y": 344,
            "w": 154,
            "h": 52
          },
          "label": "内查与后勤科",
          "id": "loc_ts_hq_d4_w1_21"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "wood",
          "detail": "shelf",
          "geometry": {
            "x": 542,
            "y": 412,
            "w": 154,
            "h": 28
          },
          "label": "",
          "id": "loc_ts_hq_d4_sh_22"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "metal",
          "detail": "elevator",
          "geometry": {
            "x": 326,
            "y": 74,
            "w": 94,
            "h": 54
          },
          "label": "高速电梯",
          "id": "loc_ts_hq_elev_23"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "stone",
          "detail": "stairs",
          "geometry": {
            "x": 430,
            "y": 74,
            "w": 56,
            "h": 54
          },
          "label": "",
          "id": "loc_ts_hq_stair_24"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 312,
            "y": 196,
            "r": 14
          },
          "label": "",
          "id": "loc_ts_hq_p1_25"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 488,
            "y": 326,
            "r": 14
          },
          "label": "",
          "id": "loc_ts_hq_p2_26"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 604,
            "y": 238,
            "w": 132,
            "h": 30
          },
          "label": "通往 天枢中央新干线总站",
          "targetLocationKey": "loc_ts_hub",
          "id": "loc_ts_hq_door_27"
        }
      ]
    },
    "scene_loc_ts_hub": {
      "key": "scene_loc_ts_hub",
      "locationKey": "loc_ts_hub",
      "blueprintId": "station",
      "name": "天枢中央新干线总站 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        400,
        220
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "stone",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_ts_hub_ground_1"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "rail",
          "detail": "rail-track",
          "locked": true,
          "geometry": {
            "x": 32,
            "y": 74,
            "w": 736,
            "h": 48
          },
          "label": "",
          "id": "loc_ts_hub_rail_2"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 118,
            "y": 126,
            "w": 564,
            "h": 52
          },
          "label": "城际新干线高架站台",
          "id": "loc_ts_hub_plat_3"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "asphalt",
          "closed": false,
          "strokeWidth": 46,
          "locked": true,
          "geometry": {
            "points": [
              [
                400,
                182
              ],
              [
                400,
                476
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hub_avenue_4"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "asphalt",
          "closed": false,
          "strokeWidth": 40,
          "locked": true,
          "geometry": {
            "points": [
              [
                34,
                298
              ],
              [
                766,
                298
              ]
            ]
          },
          "label": "",
          "id": "loc_ts_hub_cross_5"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 382,
            "y": 244,
            "w": 36,
            "h": 16
          },
          "label": "",
          "id": "loc_ts_hub_cw1_6"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 332,
            "y": 280,
            "w": 16,
            "h": 36
          },
          "label": "",
          "id": "loc_ts_hub_cw2_7"
        },
        {
          "category": "road",
          "shape": "rect",
          "detail": "crosswalk",
          "locked": true,
          "geometry": {
            "x": 452,
            "y": 280,
            "w": 16,
            "h": 36
          },
          "label": "",
          "id": "loc_ts_hub_cw3_8"
        },
        {
          "category": "water",
          "shape": "circle",
          "material": "stone",
          "detail": "fountain-pool",
          "geometry": {
            "x": 400,
            "y": 298,
            "r": 38
          },
          "label": "站前喷泉广场",
          "id": "loc_ts_hub_plaza_9"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "metal",
          "detail": "modern-roof",
          "geometry": {
            "x": 84,
            "y": 204,
            "w": 230,
            "h": 54
          },
          "label": "沿河有轨电车枢纽",
          "id": "loc_ts_hub_tram_10"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 486,
            "y": 198,
            "w": 244,
            "h": 64
          },
          "label": "商业连廊办公塔",
          "id": "loc_ts_hub_hotel_11"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 78,
            "y": 344,
            "w": 266,
            "h": 108
          },
          "label": "水岸百货商厦",
          "id": "loc_ts_hub_mall1_12"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 462,
            "y": 344,
            "w": 266,
            "h": 108
          },
          "label": "霓虹步行商业街",
          "id": "loc_ts_hub_mall2_13"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 356,
            "y": 214,
            "r": 19
          },
          "label": "",
          "id": "loc_ts_hub_t1_14"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 444,
            "y": 214,
            "r": 19
          },
          "label": "",
          "id": "loc_ts_hub_t2_15"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 360,
            "y": 340,
            "r": 6
          },
          "label": "",
          "id": "loc_ts_hub_lamp1_16"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 440,
            "y": 340,
            "r": 6
          },
          "label": "",
          "id": "loc_ts_hub_lamp2_17"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 36,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 特灾局总部大楼",
          "targetLocationKey": "loc_ts_hq",
          "id": "loc_ts_hub_door_18"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 车站商业区",
          "targetLocationKey": "loc_dx_chezhan",
          "id": "loc_ts_hub_door_19"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 西绫古建筑群与石板街",
          "targetLocationKey": "loc_xl_oldtown",
          "id": "loc_ts_hub_door_20"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 44,
            "w": 148,
            "h": 30
          },
          "label": "通往 北凛天然温泉乡",
          "targetLocationKey": "loc_bl_onsen",
          "id": "loc_ts_hub_door_21"
        }
      ]
    },
    "scene_loc_xl_oldtown": {
      "key": "scene_loc_xl_oldtown",
      "locationKey": "loc_xl_oldtown",
      "blueprintId": "oldtown_shrine",
      "name": "西绫古建筑群与石板街 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "warm",
      "isIndoor": false,
      "actorSpawn": [
        400,
        268
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "grass",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_xl_oldtown_ground_1"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "forest",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                32,
                42
              ],
              [
                296,
                42
              ],
              [
                248,
                212
              ],
              [
                148,
                246
              ],
              [
                32,
                212
              ]
            ]
          },
          "label": "",
          "id": "loc_xl_oldtown_woods1_2"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "forest",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                516,
                42
              ],
              [
                768,
                42
              ],
              [
                768,
                250
              ],
              [
                576,
                224
              ]
            ]
          },
          "label": "",
          "id": "loc_xl_oldtown_woods2_3"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "stone",
          "closed": false,
          "strokeWidth": 42,
          "locked": true,
          "geometry": {
            "points": [
              [
                400,
                474
              ],
              [
                400,
                266
              ],
              [
                368,
                216
              ],
              [
                400,
                152
              ]
            ]
          },
          "label": "",
          "id": "loc_xl_oldtown_path1_4"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "sand",
          "locked": true,
          "geometry": {
            "x": 482,
            "y": 294,
            "w": 236,
            "h": 152
          },
          "label": "",
          "id": "loc_xl_oldtown_garden_5"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "terracotta",
          "detail": "shrine-roof",
          "geometry": {
            "x": 292,
            "y": 74,
            "w": 216,
            "h": 102
          },
          "label": "古都主殿 / 拜殿",
          "id": "loc_xl_oldtown_shrine_6"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "torii",
          "geometry": {
            "x": 348,
            "y": 318,
            "w": 104,
            "h": 22
          },
          "label": "朱红鸟居",
          "id": "loc_xl_oldtown_torii_7"
        },
        {
          "category": "water",
          "shape": "circle",
          "material": "water",
          "detail": "fountain-pool",
          "geometry": {
            "x": 598,
            "y": 368,
            "r": 52
          },
          "label": "庭院荷池",
          "id": "loc_xl_oldtown_pond_8"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "wood",
          "detail": "pitched-roof",
          "geometry": {
            "x": 76,
            "y": 314,
            "w": 196,
            "h": 118
          },
          "label": "传统町屋庭院",
          "id": "loc_xl_oldtown_machiya1_9"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 152,
            "y": 128,
            "r": 34
          },
          "label": "",
          "id": "loc_xl_oldtown_t1_10"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 224,
            "y": 162,
            "r": 26
          },
          "label": "",
          "id": "loc_xl_oldtown_t2_11"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 646,
            "y": 126,
            "r": 34
          },
          "label": "",
          "id": "loc_xl_oldtown_t3_12"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 576,
            "y": 168,
            "r": 24
          },
          "label": "",
          "id": "loc_xl_oldtown_t4_13"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 514,
            "y": 332,
            "r": 18
          },
          "label": "",
          "id": "loc_xl_oldtown_rock1_14"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 360,
            "y": 282,
            "r": 6
          },
          "label": "",
          "id": "loc_xl_oldtown_lamp1_15"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 440,
            "y": 282,
            "r": 6
          },
          "label": "",
          "id": "loc_xl_oldtown_lamp2_16"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 36,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 西郊幽静社林",
          "targetLocationKey": "loc_xl_shrine",
          "id": "loc_xl_oldtown_door_17"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 天枢中央新干线总站",
          "targetLocationKey": "loc_ts_hub",
          "id": "loc_xl_oldtown_door_18"
        }
      ]
    },
    "scene_loc_xl_shrine": {
      "key": "scene_loc_xl_shrine",
      "locationKey": "loc_xl_shrine",
      "blueprintId": "oldtown_shrine",
      "name": "西郊幽静社林 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "warm",
      "isIndoor": false,
      "actorSpawn": [
        400,
        268
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "grass",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_xl_shrine_ground_1"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "forest",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                32,
                42
              ],
              [
                296,
                42
              ],
              [
                248,
                212
              ],
              [
                148,
                246
              ],
              [
                32,
                212
              ]
            ]
          },
          "label": "",
          "id": "loc_xl_shrine_woods1_2"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "forest",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                516,
                42
              ],
              [
                768,
                42
              ],
              [
                768,
                250
              ],
              [
                576,
                224
              ]
            ]
          },
          "label": "",
          "id": "loc_xl_shrine_woods2_3"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "stone",
          "closed": false,
          "strokeWidth": 42,
          "locked": true,
          "geometry": {
            "points": [
              [
                400,
                474
              ],
              [
                400,
                266
              ],
              [
                368,
                216
              ],
              [
                400,
                152
              ]
            ]
          },
          "label": "",
          "id": "loc_xl_shrine_path1_4"
        },
        {
          "category": "terrain",
          "shape": "rect",
          "material": "sand",
          "locked": true,
          "geometry": {
            "x": 482,
            "y": 294,
            "w": 236,
            "h": 152
          },
          "label": "",
          "id": "loc_xl_shrine_garden_5"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "terracotta",
          "detail": "shrine-roof",
          "geometry": {
            "x": 292,
            "y": 74,
            "w": 216,
            "h": 102
          },
          "label": "古都主殿 / 拜殿",
          "id": "loc_xl_shrine_shrine_6"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "torii",
          "geometry": {
            "x": 348,
            "y": 318,
            "w": 104,
            "h": 22
          },
          "label": "朱红鸟居",
          "id": "loc_xl_shrine_torii_7"
        },
        {
          "category": "water",
          "shape": "circle",
          "material": "water",
          "detail": "fountain-pool",
          "geometry": {
            "x": 598,
            "y": 368,
            "r": 52
          },
          "label": "庭院荷池",
          "id": "loc_xl_shrine_pond_8"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "wood",
          "detail": "pitched-roof",
          "geometry": {
            "x": 76,
            "y": 314,
            "w": 196,
            "h": 118
          },
          "label": "传统町屋庭院",
          "id": "loc_xl_shrine_machiya1_9"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 152,
            "y": 128,
            "r": 34
          },
          "label": "",
          "id": "loc_xl_shrine_t1_10"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 224,
            "y": 162,
            "r": 26
          },
          "label": "",
          "id": "loc_xl_shrine_t2_11"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 646,
            "y": 126,
            "r": 34
          },
          "label": "",
          "id": "loc_xl_shrine_t3_12"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 576,
            "y": 168,
            "r": 24
          },
          "label": "",
          "id": "loc_xl_shrine_t4_13"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 514,
            "y": 332,
            "r": 18
          },
          "label": "",
          "id": "loc_xl_shrine_rock1_14"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 360,
            "y": 282,
            "r": 6
          },
          "label": "",
          "id": "loc_xl_shrine_lamp1_15"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 440,
            "y": 282,
            "r": 6
          },
          "label": "",
          "id": "loc_xl_shrine_lamp2_16"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 西绫古建筑群与石板街",
          "targetLocationKey": "loc_xl_oldtown",
          "id": "loc_xl_shrine_door_17"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 36,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 西部山林险境边缘",
          "targetLocationKey": "loc_xsl_edge",
          "id": "loc_xl_shrine_door_18"
        }
      ]
    },
    "scene_loc_bl_obs": {
      "key": "scene_loc_bl_obs",
      "locationKey": "loc_bl_obs",
      "blueprintId": "industrial_obs",
      "name": "高山魔力观测站与重工区 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "cool",
      "isIndoor": false,
      "actorSpawn": [
        434,
        330
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "snow",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_bl_obs_ground_1"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "asphalt",
          "closed": false,
          "strokeWidth": 42,
          "locked": true,
          "geometry": {
            "points": [
              [
                40,
                330
              ],
              [
                434,
                330
              ],
              [
                434,
                174
              ],
              [
                760,
                174
              ]
            ]
          },
          "label": "",
          "id": "loc_bl_obs_road_2"
        },
        {
          "category": "danger",
          "shape": "path",
          "closed": false,
          "strokeWidth": 9,
          "geometry": {
            "points": [
              [
                224,
                174
              ],
              [
                546,
                174
              ]
            ]
          },
          "label": "",
          "id": "loc_bl_obs_pipe_3"
        },
        {
          "category": "magic",
          "shape": "circle",
          "material": "concrete",
          "detail": "dome",
          "geometry": {
            "x": 604,
            "y": 174,
            "r": 64
          },
          "label": "高山魔力观测穹顶",
          "id": "loc_bl_obs_dome_4"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "metal",
          "detail": "modern-roof",
          "geometry": {
            "x": 76,
            "y": 84,
            "w": 254,
            "h": 156
          },
          "label": "重工能源主厂房",
          "id": "loc_bl_obs_plant_5"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "material": "asphalt",
          "detail": "heli-pad",
          "geometry": {
            "x": 602,
            "y": 366,
            "r": 54
          },
          "label": "特勤起降坪",
          "id": "loc_bl_obs_heli_6"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 94,
            "y": 374,
            "w": 228,
            "h": 76
          },
          "label": "监测哨所与机房",
          "id": "loc_bl_obs_depot_7"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 374,
            "y": 98,
            "r": 24
          },
          "label": "",
          "id": "loc_bl_obs_r1_8"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 718,
            "y": 294,
            "r": 22
          },
          "label": "",
          "id": "loc_bl_obs_r2_9"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 468,
            "y": 332,
            "r": 6
          },
          "label": "",
          "id": "loc_bl_obs_lamp1_10"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 北凛天然温泉乡",
          "targetLocationKey": "loc_bl_onsen",
          "id": "loc_bl_obs_door_11"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 44,
            "w": 148,
            "h": 30
          },
          "label": "通往 北方雪山高危冰谷",
          "targetLocationKey": "loc_bxs_pass",
          "id": "loc_bl_obs_door_12"
        }
      ]
    },
    "scene_loc_bl_onsen": {
      "key": "scene_loc_bl_onsen",
      "locationKey": "loc_bl_onsen",
      "blueprintId": "onsen",
      "name": "北凛天然温泉乡 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "warm",
      "isIndoor": false,
      "actorSpawn": [
        392,
        266
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "snow",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_bl_onsen_ground_1"
        },
        {
          "category": "road",
          "shape": "path",
          "material": "stone",
          "closed": false,
          "strokeWidth": 44,
          "locked": true,
          "geometry": {
            "points": [
              [
                38,
                266
              ],
              [
                762,
                266
              ]
            ]
          },
          "label": "",
          "id": "loc_bl_onsen_street_2"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "stone",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                462,
                74
              ],
              [
                662,
                68
              ],
              [
                684,
                212
              ],
              [
                468,
                216
              ]
            ]
          },
          "label": "",
          "id": "loc_bl_onsen_bath_bg_3"
        },
        {
          "category": "water",
          "shape": "circle",
          "material": "water",
          "detail": "onsen-pool",
          "geometry": {
            "x": 568,
            "y": 146,
            "r": 58
          },
          "label": "露天岩石风吕",
          "id": "loc_bl_onsen_bath1_4"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 492,
            "y": 112,
            "r": 20
          },
          "label": "",
          "id": "loc_bl_onsen_r1_5"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 644,
            "y": 184,
            "r": 18
          },
          "label": "",
          "id": "loc_bl_onsen_r2_6"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "wood",
          "detail": "shrine-roof",
          "geometry": {
            "x": 84,
            "y": 74,
            "w": 312,
            "h": 134
          },
          "label": "和式温泉旅馆主栋",
          "id": "loc_bl_onsen_ryokan_7"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "terracotta",
          "detail": "pitched-roof",
          "geometry": {
            "x": 88,
            "y": 326,
            "w": 234,
            "h": 110
          },
          "label": "温泉商店街与足汤",
          "id": "loc_bl_onsen_shop1_8"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "wood",
          "detail": "pitched-roof",
          "geometry": {
            "x": 422,
            "y": 326,
            "w": 248,
            "h": 110
          },
          "label": "汤屋别馆",
          "id": "loc_bl_onsen_shop2_9"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 716,
            "y": 118,
            "r": 28
          },
          "label": "",
          "id": "loc_bl_onsen_t1_10"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 718,
            "y": 382,
            "r": 26
          },
          "label": "",
          "id": "loc_bl_onsen_t2_11"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 356,
            "y": 236,
            "r": 6
          },
          "label": "",
          "id": "loc_bl_onsen_lamp1_12"
        },
        {
          "category": "decoration",
          "shape": "circle",
          "detail": "lamp-post",
          "geometry": {
            "x": 454,
            "y": 296,
            "r": 6
          },
          "label": "",
          "id": "loc_bl_onsen_lamp2_13"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 44,
            "w": 148,
            "h": 30
          },
          "label": "通往 高山魔力观测站与重工区",
          "targetLocationKey": "loc_bl_obs",
          "id": "loc_bl_onsen_door_14"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 天枢中央新干线总站",
          "targetLocationKey": "loc_ts_hub",
          "id": "loc_bl_onsen_door_15"
        }
      ]
    },
    "scene_loc_nq_port": {
      "key": "scene_loc_nq_port",
      "locationKey": "loc_nq_port",
      "blueprintId": "harbor",
      "name": "南晴大陆沿海港口 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        318,
        224
      ],
      "elements": [
        {
          "category": "water",
          "shape": "rect",
          "material": "water",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_nq_port_sea_1"
        },
        {
          "category": "terrain",
          "shape": "path",
          "material": "stone",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                28,
                38
              ],
              [
                772,
                38
              ],
              [
                772,
                168
              ],
              [
                502,
                206
              ],
              [
                362,
                314
              ],
              [
                254,
                482
              ],
              [
                28,
                482
              ]
            ]
          },
          "label": "",
          "id": "loc_nq_port_land_2"
        },
        {
          "category": "wall",
          "shape": "path",
          "closed": false,
          "strokeWidth": 9,
          "locked": true,
          "geometry": {
            "points": [
              [
                768,
                168
              ],
              [
                502,
                206
              ],
              [
                362,
                314
              ],
              [
                254,
                478
              ]
            ]
          },
          "label": "",
          "id": "loc_nq_port_seawall_3"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "wood",
          "detail": "pier",
          "geometry": {
            "x": 522,
            "y": 202,
            "w": 42,
            "h": 174
          },
          "label": "一号栈桥码头",
          "id": "loc_nq_port_pier1_4"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "wood",
          "detail": "pier",
          "geometry": {
            "x": 354,
            "y": 320,
            "w": 156,
            "h": 40
          },
          "label": "二号货运栈桥",
          "id": "loc_nq_port_pier2_5"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "boat",
          "geometry": {
            "x": 576,
            "y": 248,
            "w": 30,
            "h": 86
          },
          "label": "",
          "id": "loc_nq_port_boat1_6"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "boat",
          "geometry": {
            "x": 388,
            "y": 374,
            "w": 86,
            "h": 28
          },
          "label": "",
          "id": "loc_nq_port_boat2_7"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "geometry": {
            "x": 662,
            "y": 262,
            "w": 28,
            "h": 184
          },
          "label": "海滨防波堤",
          "id": "loc_nq_port_breakwater_8"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "metal",
          "detail": "modern-roof",
          "geometry": {
            "x": 72,
            "y": 78,
            "w": 214,
            "h": 92
          },
          "label": "旧河港一号仓库",
          "id": "loc_nq_port_wh1_9"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "concrete",
          "detail": "containers",
          "geometry": {
            "x": 344,
            "y": 94,
            "w": 234,
            "h": 86
          },
          "label": "临港集装箱堆场",
          "id": "loc_nq_port_cont_10"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 74,
            "y": 218,
            "w": 162,
            "h": 132
          },
          "label": "港务调度站",
          "id": "loc_nq_port_wh3_11"
        },
        {
          "category": "magic",
          "shape": "circle",
          "material": "concrete",
          "detail": "lamp-post",
          "geometry": {
            "x": 676,
            "y": 248,
            "r": 16
          },
          "label": "防波堤灯塔",
          "id": "loc_nq_port_lighthouse_12"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 718,
            "y": 418,
            "r": 22
          },
          "label": "",
          "id": "loc_nq_port_rock1_13"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 108,
            "y": 416,
            "r": 24
          },
          "label": "",
          "id": "loc_nq_port_t1_14"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 南晴外海离岛群",
          "targetLocationKey": "loc_nq_islands",
          "id": "loc_nq_port_door_15"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 44,
            "w": 148,
            "h": 30
          },
          "label": "通往 天枢中央新干线总站",
          "targetLocationKey": "loc_ts_hub",
          "id": "loc_nq_port_door_16"
        }
      ]
    },
    "scene_loc_nq_islands": {
      "key": "scene_loc_nq_islands",
      "locationKey": "loc_nq_islands",
      "blueprintId": "harbor",
      "name": "南晴外海离岛群 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        318,
        224
      ],
      "elements": [
        {
          "category": "water",
          "shape": "rect",
          "material": "water",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_nq_islands_sea_1"
        },
        {
          "category": "terrain",
          "shape": "path",
          "material": "stone",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                28,
                38
              ],
              [
                772,
                38
              ],
              [
                772,
                168
              ],
              [
                502,
                206
              ],
              [
                362,
                314
              ],
              [
                254,
                482
              ],
              [
                28,
                482
              ]
            ]
          },
          "label": "",
          "id": "loc_nq_islands_land_2"
        },
        {
          "category": "wall",
          "shape": "path",
          "closed": false,
          "strokeWidth": 9,
          "locked": true,
          "geometry": {
            "points": [
              [
                768,
                168
              ],
              [
                502,
                206
              ],
              [
                362,
                314
              ],
              [
                254,
                478
              ]
            ]
          },
          "label": "",
          "id": "loc_nq_islands_seawall_3"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "wood",
          "detail": "pier",
          "geometry": {
            "x": 522,
            "y": 202,
            "w": 42,
            "h": 174
          },
          "label": "一号栈桥码头",
          "id": "loc_nq_islands_pier1_4"
        },
        {
          "category": "road",
          "shape": "rect",
          "material": "wood",
          "detail": "pier",
          "geometry": {
            "x": 354,
            "y": 320,
            "w": 156,
            "h": 40
          },
          "label": "二号货运栈桥",
          "id": "loc_nq_islands_pier2_5"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "boat",
          "geometry": {
            "x": 576,
            "y": 248,
            "w": 30,
            "h": 86
          },
          "label": "",
          "id": "loc_nq_islands_boat1_6"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "boat",
          "geometry": {
            "x": 388,
            "y": 374,
            "w": 86,
            "h": 28
          },
          "label": "",
          "id": "loc_nq_islands_boat2_7"
        },
        {
          "category": "wall",
          "shape": "rect",
          "material": "concrete",
          "geometry": {
            "x": 662,
            "y": 262,
            "w": 28,
            "h": 184
          },
          "label": "海滨防波堤",
          "id": "loc_nq_islands_breakwater_8"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "metal",
          "detail": "modern-roof",
          "geometry": {
            "x": 72,
            "y": 78,
            "w": 214,
            "h": 92
          },
          "label": "旧河港一号仓库",
          "id": "loc_nq_islands_wh1_9"
        },
        {
          "category": "furniture",
          "shape": "rect",
          "material": "concrete",
          "detail": "containers",
          "geometry": {
            "x": 344,
            "y": 94,
            "w": 234,
            "h": 86
          },
          "label": "临港集装箱堆场",
          "id": "loc_nq_islands_cont_10"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "concrete",
          "detail": "modern-roof",
          "geometry": {
            "x": 74,
            "y": 218,
            "w": 162,
            "h": 132
          },
          "label": "港务调度站",
          "id": "loc_nq_islands_wh3_11"
        },
        {
          "category": "magic",
          "shape": "circle",
          "material": "concrete",
          "detail": "lamp-post",
          "geometry": {
            "x": 676,
            "y": 248,
            "r": 16
          },
          "label": "防波堤灯塔",
          "id": "loc_nq_islands_lighthouse_12"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 718,
            "y": 418,
            "r": 22
          },
          "label": "",
          "id": "loc_nq_islands_rock1_13"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 108,
            "y": 416,
            "r": 24
          },
          "label": "",
          "id": "loc_nq_islands_t1_14"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 44,
            "w": 148,
            "h": 30
          },
          "label": "通往 南晴大陆沿海港口",
          "targetLocationKey": "loc_nq_port",
          "id": "loc_nq_islands_door_15"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 外海未探明神秘岛群",
          "targetLocationKey": "loc_wjh_isle",
          "id": "loc_nq_islands_door_16"
        }
      ]
    },
    "scene_loc_xsl_edge": {
      "key": "scene_loc_xsl_edge",
      "locationKey": "loc_xsl_edge",
      "blueprintId": "wild_danger",
      "name": "西部山林险境边缘 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        432,
        286
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "grass",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_xsl_edge_forest_bg_1"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "forest",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                32,
                42
              ],
              [
                344,
                42
              ],
              [
                292,
                186
              ],
              [
                156,
                218
              ],
              [
                32,
                198
              ]
            ]
          },
          "label": "",
          "id": "loc_xsl_edge_canopy1_2"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "forest",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                482,
                42
              ],
              [
                768,
                42
              ],
              [
                768,
                258
              ],
              [
                596,
                232
              ],
              [
                532,
                128
              ]
            ]
          },
          "label": "",
          "id": "loc_xsl_edge_canopy2_3"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "forest",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                32,
                320
              ],
              [
                238,
                344
              ],
              [
                282,
                478
              ],
              [
                32,
                478
              ]
            ]
          },
          "label": "",
          "id": "loc_xsl_edge_canopy3_4"
        },
        {
          "category": "road",
          "shape": "curve",
          "material": "sand",
          "closed": false,
          "strokeWidth": 26,
          "geometry": {
            "points": [
              [
                756,
                290
              ],
              [
                510,
                316
              ],
              [
                375,
                252
              ],
              [
                208,
                268
              ]
            ]
          },
          "label": "",
          "id": "loc_xsl_edge_trail_5"
        },
        {
          "category": "danger",
          "shape": "circle",
          "material": "stone",
          "detail": "holo-radar",
          "geometry": {
            "x": 218,
            "y": 266,
            "r": 50
          },
          "label": "魔力异常深渊区",
          "id": "loc_xsl_edge_danger_zone_6"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 176,
            "y": 122,
            "r": 36
          },
          "label": "",
          "id": "loc_xsl_edge_t1_7"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 644,
            "y": 138,
            "r": 34
          },
          "label": "",
          "id": "loc_xsl_edge_t2_8"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 562,
            "y": 396,
            "r": 32
          },
          "label": "",
          "id": "loc_xsl_edge_t3_9"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 454,
            "y": 186,
            "r": 22
          },
          "label": "",
          "id": "loc_xsl_edge_r1_10"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 626,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 西郊幽静社林",
          "targetLocationKey": "loc_xl_shrine",
          "id": "loc_xsl_edge_door_11"
        }
      ]
    },
    "scene_loc_bxs_pass": {
      "key": "scene_loc_bxs_pass",
      "locationKey": "loc_bxs_pass",
      "blueprintId": "wild_danger",
      "name": "北方雪山高危冰谷 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "cool",
      "isIndoor": false,
      "actorSpawn": [
        398,
        286
      ],
      "elements": [
        {
          "category": "terrain",
          "shape": "rect",
          "material": "snow",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_bxs_pass_snow_1"
        },
        {
          "category": "wall",
          "shape": "path",
          "material": "concrete",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                32,
                42
              ],
              [
                326,
                42
              ],
              [
                254,
                198
              ],
              [
                140,
                232
              ],
              [
                32,
                266
              ]
            ]
          },
          "label": "西侧冰崖高岭",
          "id": "loc_bxs_pass_ridge1_2"
        },
        {
          "category": "wall",
          "shape": "path",
          "material": "concrete",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                492,
                42
              ],
              [
                768,
                42
              ],
              [
                768,
                294
              ],
              [
                602,
                224
              ],
              [
                536,
                144
              ]
            ]
          },
          "label": "东侧雪峰峭壁",
          "id": "loc_bxs_pass_ridge2_3"
        },
        {
          "category": "road",
          "shape": "curve",
          "material": "stone",
          "closed": false,
          "strokeWidth": 32,
          "geometry": {
            "points": [
              [
                396,
                470
              ],
              [
                374,
                336
              ],
              [
                420,
                220
              ],
              [
                390,
                68
              ]
            ]
          },
          "label": "",
          "id": "loc_bxs_pass_pass_4"
        },
        {
          "category": "danger",
          "shape": "curve",
          "material": "water",
          "closed": true,
          "geometry": {
            "points": [
              [
                512,
                328
              ],
              [
                652,
                304
              ],
              [
                692,
                390
              ],
              [
                548,
                428
              ]
            ]
          },
          "label": "极寒冰裂深渊",
          "id": "loc_bxs_pass_rift_5"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 266,
            "y": 264,
            "r": 24
          },
          "label": "",
          "id": "loc_bxs_pass_r1_6"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 162,
            "y": 384,
            "r": 28
          },
          "label": "",
          "id": "loc_bxs_pass_r2_7"
        },
        {
          "category": "magic",
          "shape": "circle",
          "material": "concrete",
          "detail": "lamp-post",
          "geometry": {
            "x": 254,
            "y": 364,
            "r": 16
          },
          "label": "应急观测信标",
          "id": "loc_bxs_pass_beacon_8"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 452,
            "w": 148,
            "h": 30
          },
          "label": "通往 高山魔力观测站与重工区",
          "targetLocationKey": "loc_bl_obs",
          "id": "loc_bxs_pass_door_9"
        }
      ]
    },
    "scene_loc_wjh_isle": {
      "key": "scene_loc_wjh_isle",
      "locationKey": "loc_wjh_isle",
      "blueprintId": "wild_danger",
      "name": "外海未探明神秘岛群 · 平面图",
      "status": "active",
      "viewBox": [
        0,
        0,
        800,
        520
      ],
      "mood": "daylight",
      "isIndoor": false,
      "actorSpawn": [
        355,
        278
      ],
      "elements": [
        {
          "category": "water",
          "shape": "rect",
          "material": "water",
          "locked": true,
          "geometry": {
            "x": 28,
            "y": 38,
            "w": 744,
            "h": 444
          },
          "label": "",
          "id": "loc_wjh_isle_ocean_1"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "sand",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                154,
                174
              ],
              [
                386,
                94
              ],
              [
                612,
                158
              ],
              [
                642,
                326
              ],
              [
                448,
                422
              ],
              [
                198,
                378
              ]
            ]
          },
          "label": "",
          "id": "loc_wjh_isle_beach_ring_2"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "grass",
          "closed": true,
          "locked": true,
          "geometry": {
            "points": [
              [
                192,
                186
              ],
              [
                386,
                122
              ],
              [
                576,
                176
              ],
              [
                598,
                306
              ],
              [
                444,
                386
              ],
              [
                234,
                350
              ]
            ]
          },
          "label": "",
          "id": "loc_wjh_isle_isle_main_3"
        },
        {
          "category": "terrain",
          "shape": "curve",
          "material": "stone",
          "closed": true,
          "geometry": {
            "points": [
              [
                644,
                86
              ],
              [
                734,
                114
              ],
              [
                716,
                194
              ],
              [
                634,
                168
              ]
            ]
          },
          "label": "外围礁石",
          "id": "loc_wjh_isle_isle_sub_4"
        },
        {
          "category": "road",
          "shape": "curve",
          "material": "sand",
          "closed": false,
          "strokeWidth": 20,
          "geometry": {
            "points": [
              [
                236,
                336
              ],
              [
                358,
                276
              ],
              [
                472,
                218
              ]
            ]
          },
          "label": "",
          "id": "loc_wjh_isle_trail_5"
        },
        {
          "category": "danger",
          "shape": "circle",
          "material": "stone",
          "detail": "holo-radar",
          "geometry": {
            "x": 472,
            "y": 212,
            "r": 44
          },
          "label": "未知异变遗迹",
          "id": "loc_wjh_isle_ruin_6"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "material": "wood",
          "detail": "pier",
          "geometry": {
            "x": 158,
            "y": 332,
            "w": 94,
            "h": 28
          },
          "label": "临时登陆浅滩",
          "id": "loc_wjh_isle_pier_7"
        },
        {
          "category": "decoration",
          "shape": "rect",
          "detail": "boat",
          "geometry": {
            "x": 76,
            "y": 334,
            "w": 68,
            "h": 24
          },
          "label": "",
          "id": "loc_wjh_isle_boat_8"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 292,
            "y": 202,
            "r": 32
          },
          "label": "",
          "id": "loc_wjh_isle_t1_9"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "tree-canopy",
          "geometry": {
            "x": 344,
            "y": 170,
            "r": 24
          },
          "label": "",
          "id": "loc_wjh_isle_t2_10"
        },
        {
          "category": "terrain",
          "shape": "circle",
          "detail": "rock-facet",
          "geometry": {
            "x": 546,
            "y": 304,
            "r": 22
          },
          "label": "",
          "id": "loc_wjh_isle_r1_11"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 326,
            "y": 44,
            "w": 148,
            "h": 30
          },
          "label": "通往 南港港区",
          "targetLocationKey": "loc_dx_nangang",
          "id": "loc_wjh_isle_door_12"
        },
        {
          "category": "door",
          "shape": "rect",
          "geometry": {
            "x": 36,
            "y": 244,
            "w": 138,
            "h": 30
          },
          "label": "通往 南晴外海离岛群",
          "targetLocationKey": "loc_nq_islands",
          "id": "loc_wjh_isle_door_13"
        }
      ]
    }
  }
};
