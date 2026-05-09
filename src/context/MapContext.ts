import { createContext } from 'react';
import type { Map as OlMap } from 'ol';

/**
 * 通过 Context 共享 Map 实例
 * - null 表示地图尚未初始化（容器还在 mount 中）
 */
export const MapContext = createContext<OlMap | null>(null);
