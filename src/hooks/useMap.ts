import { useContext } from 'react';
import type { Map as OlMap } from 'ol';
import { MapContext } from '../context/MapContext';

/**
 * 在子组件中获取 Map 实例
 * - 必须在 <MapContainer> 内部使用
 */
export function useMap(): OlMap {
  const map = useContext(MapContext);
  if (!map) {
    throw new Error('useMap() 必须在 <MapContainer> 内部使用');
  }
  return map;
}

/**
 * 安全版：可能返回 null（地图还在初始化）
 */
export function useMapOptional(): OlMap | null {
  return useContext(MapContext);
}
