// 地图相关的常量配置
// 初始中心坐标：上海人民广场（[经度, 纬度]）
export const CENTER_LONLAT: [number, number] = [121.4737, 31.2304];

// 初始视图配置
export const DEFAULT_VIEW = {
  zoom: 14,
  minZoom: 2,
  maxZoom: 19
} as const;

// 标记点显示文本
export const MARKER_LABEL = '上海·人民广场';
