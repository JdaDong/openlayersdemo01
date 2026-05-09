# OpenLayers + TypeScript Demo

一个使用 **OpenLayers 10** + **TypeScript** + **Vite** 构建的地图演示项目。

## 功能

- 基于 OSM（OpenStreetMap）底图
- 添加自定义 SVG 图标标注点
- 内置 `ScaleLine` 比例尺、`FullScreen` 全屏控件
- 点击地图在控制台输出坐标

## 环境要求

- Node.js >= 18
- npm / pnpm / yarn 任一包管理器

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（默认 http://localhost:5173 ）
npm run dev

# 3. 生产构建
npm run build

# 4. 预览构建产物
npm run preview
```

## 项目结构

```
.
├── index.html            # 页面入口
├── package.json
├── tsconfig.json         # TypeScript 配置
├── vite.config.ts        # Vite 配置
└── src
    ├── main.ts           # 地图初始化入口
    ├── style.css         # 全局样式
    └── vite-env.d.ts     # Vite 客户端类型声明
```

## 核心依赖

| 依赖 | 说明 |
| ---- | ---- |
| [ol](https://openlayers.org/) | OpenLayers 地图库 |
| [vite](https://vitejs.dev/) | 构建工具 / 开发服务器 |
| [typescript](https://www.typescriptlang.org/) | 类型系统 |

## 后续可扩展

- 接入高德 / 天地图 / 百度等国内瓦片服务
- 添加 GeoJSON / WMS / WMTS 图层
- 叠加绘制、测量、聚合等交互
- 按需切换 EPSG:4326 / EPSG:3857 坐标系
# openlayersdemo01
