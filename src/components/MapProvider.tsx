import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import type { Map as OlMap } from 'ol';
import { toLonLat } from 'ol/proj';
import { createMap } from '../map/core/createMap';
import { MapContext } from '../context/MapContext';

interface MapProviderProps {
  /** 地图渲染目标 DOM（外部提供，便于自由布局） */
  target: HTMLElement | null;
  children?: ReactNode;
}

/**
 * Map Provider：
 * - 在传入的 target DOM 上创建 OL Map 实例
 * - 通过 Context 把实例下发给所有子组件
 * - 卸载时自动销毁
 */
export function MapProvider({ target, children }: MapProviderProps): ReactElement {
  const [map, setMap] = useState<OlMap | null>(null);
  const mapRef = useRef<OlMap | null>(null);

  useEffect(() => {
    if (!target) return;

    const instance = createMap(target);
    mapRef.current = instance;

    // 演示交互：点击地图打印经纬度
    const clickHandler = (evt: { coordinate: number[] }): void => {
      const [lon, lat] = toLonLat(evt.coordinate);
      console.log('点击位置（经纬度）:', lon.toFixed(6), lat.toFixed(6));
    };
    instance.on('click', clickHandler);

    setMap(instance);
    window.olMap = instance;

    return () => {
      instance.un('click', clickHandler);
      instance.setTarget(undefined);
      window.olMap = undefined;
      mapRef.current = null;
      setMap(null);
    };
  }, [target]);

  return <MapContext.Provider value={map}>{children}</MapContext.Provider>;
}