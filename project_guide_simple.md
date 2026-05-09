[任务规划完成]
# OpenLayers 项目的常见做法

下面从**工程结构、技术选型、开发模式、常见功能模块**四个方面，介绍业界做 OpenLayers 项目的通用做法。

---

## 一、技术选型（主流组合）

| 层级 | 选择 | 说明 |
|------|------|------|
| **核心库** | `ol` (OpenLayers) | 官方库，npm 安装，ES Module 按需引入 |
| **语言** | TypeScript | OL 自带完整 `.d.ts`，强类型体验好 |
| **构建** | Vite / Webpack | Vite 是目前新项目的首选 |
| **框架（可选）** | Vue 3 / React | 中后台 GIS 系统通常会嵌入框架 |
| **Vue 封装** | `vue3-openlayers` | 声明式写地图组件 |
| **React 封装** | `@planet/maps` / `rlayers` | 声明式，但不如直接用 `ol` 灵活 |
| **样式** | 直接引 `ol/ol.css` | + 自定义 CSS 覆盖 |
| **CRS/投影** | `proj4` + `ol/proj/proj4` | 支持自定义坐标系（如国内 CGCS2000） |
| **数据格式** | GeoJSON / WKT / KML / TopoJSON | `ol/format/*` 都内置 |
| **绘制/测量** | `ol/interaction/Draw` + `ol/sphere` | 官方能力 |
| **聚合** | `ol/source/Cluster` | 海量点聚合 |
| **热力图** | `ol/layer/Heatmap` | 官方支持 |
| **瓦片服务** | OSM / 高德 / 天地图 / 自建 GeoServer | 国内通常用**高德/天地图** |

---

## 二、典型工程结构

一个**中等规模 GIS 项目**常见的目录结构（以 Vue 3 + TS + Vite 为例）：

```
src/
├── main.ts
├── App.vue
├── assets/                 # 图标、静态资源
│   └── markers/
├── components/
│   ├── MapContainer.vue    # 地图根组件（初始化 Map 实例）
│   ├── LayerSwitcher.vue   # 图层切换控件
│   ├── Toolbar.vue         # 工具栏（绘制/测量/定位）
│   └── Popup.vue           # 自定义弹窗
├── composables/            # Vue 组合式函数（或 hooks）
│   ├── useMap.ts           # 提供/注入 map 实例
│   ├── useGeolocation.ts   # 实时定位
│   ├── useDraw.ts          # 绘制交互
│   └── useMeasure.ts       # 测量
├── map/
│   ├── core/
│   │   ├── createMap.ts    # Map 实例工厂
│   │   ├── projections.ts  # 投影/坐标系注册（proj4）
│   │   └── controls.ts     # 控件装配
│   ├── layers/             # 按业务分类的图层工厂
│   │   ├── base.ts         # 底图（OSM、高德、天地图…）
│   │   ├── vector.ts       # 业务矢量图层
│   │   ├── cluster.ts      # 聚合图层
│   │   └── heatmap.ts      # 热力图
│   ├── styles/             # 样式工厂
│   │   ├── pointStyle.ts
│   │   └── lineStyle.ts
│   ├── interactions/       # Draw / Modify / Select / Snap
│   └── utils/
│       ├── coord.ts        # 坐标转换：WGS84 ↔ GCJ02 ↔ BD09
│       └── geo.ts          # 几何计算辅助
├── api/                    # 后端接口（获取 GeoJSON 等）
├── store/                  # Pinia / Redux（存图层可见性、选中要素等）
├── types/
│   └── map.d.ts
└── views/                  # 业务页面
```

### 关键拆分思想

1. **Map 实例与组件解耦**：用 `provide/inject`（Vue）或 Context（React）向下传递 map 实例，避免到处 `window.map`
2. **图层/样式/交互作为"工厂函数"**：每个文件导出一个 `createXxxLayer(options)`，保证可复用、可测试
3. **业务数据与地图渲染分离**：API 层只返回 GeoJSON，由图层工厂负责渲染

---

## 三、开发模式的几个核心套路

### 1. 地图实例单例化

```ts
// map/core/createMap.ts
export function createMap(target: HTMLElement): Map {
  return new Map({
    target,
    layers: [createBaseLayer('amap')],
    view: new View({ center: fromLonLat([121.47, 31.23]), zoom: 10 }),
    controls: defaultControls().extend([new ScaleLine(), new FullScreen()])
  });
}
```

> 当前你的项目 [main.ts](/Users/jiangdadong/CLionProjects/openlayersdemo01/src/main.ts) 还是"单文件"脚手架式写法，规模变大时就需要拆到 `map/core/createMap.ts`。

### 2. 坐标系注册（国内项目必做）

```ts
// map/core/projections.ts
import proj4 from 'proj4';
import { register } from 'ol/proj/proj4';

proj4.defs('EPSG:4490', '+proj=longlat +ellps=GRS80 +no_defs'); // CGCS2000
register(proj4);
```

### 3. 国内瓦片 + 坐标偏移处理

国内大多数底图用 **GCJ-02**（火星坐标系），而 OSM 是 **WGS84**。常见做法：

- 底图用**高德/天地图**时，业务数据坐标需从 WGS84 → GCJ-02 转换
- 或者底图用**天地图 WGS84 版**，就不用转换
- 封装 `wgs84ToGcj02 / gcj02ToWgs84 / gcj02ToBd09` 工具函数

### 4. 图层按需加载与切换

```ts
// 通过 zIndex 管理层级，通过 visible 显隐
layer.setVisible(false);
layer.setZIndex(10);
```

配合左侧「图层树」组件（LayerSwitcher）做业务图层管理。

### 5. 要素交互三件套

- **Select**：点选高亮
- **Modify**：编辑几何
- **Snap**：吸附对齐

绘制流程标准写法：

```ts
const draw = new Draw({ source, type: 'Polygon' });
map.addInteraction(draw);
draw.on('drawend', (e) => {
  const feature = e.feature;
  const geojson = new GeoJSON().writeFeatureObject(feature);
  // 提交后端
});
```

### 6. 弹窗（Overlay）

OL 没有内置 Popup，标准做法是：

```ts
const popup = new Overlay({ element: popupEl, positioning: 'bottom-center' });
map.addOverlay(popup);
map.on('singleclick', (e) => {
  map.forEachFeatureAtPixel(e.pixel, (f) => popup.setPosition(e.coordinate));
});
```

弹窗 DOM 用框架组件渲染（Vue/React），可以享受模板能力。

### 7. 性能优化套路

| 场景 | 方案 |
|------|------|
| 海量点（>1 万） | `Cluster` 聚合 / WebGL Points 图层 |
| 海量面 | 后端切矢量瓦片（MVT），前端用 `VectorTile` 图层 |
| 频繁重绘 | 样式函数缓存（按属性 key 缓存 Style 对象） |
| 大范围数据 | 用 `bbox` 策略按视图范围请求数据 |
| 动画要素 | `postrender` 事件里手动触发 `map.render()` |

---

## 四、常见业务模块清单

一个完整 GIS 系统通常包含这些模块，可以按需叠加：

- ✅ **底图切换**（OSM / 高德矢量 / 高德影像 / 天地图）
- ✅ **定位**（浏览器 Geolocation，你已经做了）
- ✅ **搜索 POI**（接入高德/天地图 WebService API）
- ✅ **坐标拾取**（点击取坐标、复制）
- ✅ **绘制 & 编辑**（点/线/面/圆/矩形）
- ✅ **测量**（距离、面积，用 `getLength / getArea`）
- ✅ **图层管理**（显隐、透明度、层级排序）
- ✅ **要素查询**（属性过滤、空间查询）
- ✅ **热力图 / 聚合图 / 轨迹回放**
- ✅ **截图导出**（`map.once('rendercomplete')` + canvas 导出 PNG）
- ✅ **与后端 GIS 服务集成**（GeoServer WMS/WFS、PostGIS、MVT）

---

## 五、对你当前项目的升级建议

你现在这个 [openlayersdemo01](/Users/jiangdadong/CLionProjects/openlayersdemo01/) 是典型的**学习/Demo 级**结构。如果要往真实项目演进，推荐按以下顺序升级：

```mermaid
graph LR
  A[当前: 单文件 Demo] --> B[第1步: 拆分 map/ 目录<br/>createMap / layers / styles]
  B --> C[第2步: 接入国内底图<br/>高德/天地图 + 坐标转换]
  C --> D[第3步: 引入 Vue3/React<br/>+ useMap composable]
  D --> E[第4步: 加业务模块<br/>绘制/测量/查询/聚合]
  E --> F[第5步: 性能优化<br/>矢量瓦片 + WebGL]
```

---

需要我帮你做其中任何一步吗？比如：

1. **把当前 Demo 重构成分层结构**（`map/core`、`map/layers`、`map/styles`）
2. **接入国内底图**（高德/天地图）并处理坐标偏移
3. **加入 Vue 3 或 React**，演示组件化写法
4. **加一个具体业务 Demo**：绘制 / 测量 / 聚合 / 热力图 / 弹窗

告诉我想走哪个方向，我直接动手改。