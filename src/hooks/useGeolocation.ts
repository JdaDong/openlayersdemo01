import { useCallback, useEffect, useRef, useState } from 'react';
import { Geolocation } from 'ol';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { toLonLat } from 'ol/proj';
import { createLocationDotStyle } from '../map/styles';
import { useMap } from './useMap';

export type LocateStatus =
  | { type: 'idle' }
  | { type: 'locating' }
  | { type: 'success'; lon: number; lat: number; accuracy: number }
  | { type: 'error'; message: string };

interface UseGeolocationOptions {
  /** 首次定位成功后地图缩放到多少级（默认 16） */
  zoomOnLocated?: number;
}

interface UseGeolocationResult {
  /** 当前状态 */
  status: LocateStatus;
  /** 触发定位 */
  locate: () => void;
}

/**
 * React 版实时定位 hook
 * - 自动在地图上注册定位图层（蓝点 + 精度圈）
 * - 组件卸载时自动清理
 */
export function useGeolocation(options: UseGeolocationOptions = {}): UseGeolocationResult {
  const { zoomOnLocated = 16 } = options;
  const map = useMap();
  const [status, setStatus] = useState<LocateStatus>({ type: 'idle' });

  // 使用 ref 持有 OL 对象，避免随 React 渲染重建
  const geolocationRef = useRef<Geolocation | null>(null);
  const layerRef = useRef<VectorLayer<VectorSource> | null>(null);

  useEffect(() => {
    // 1) 渲染要素
    const positionFeature = new Feature();
    positionFeature.setStyle(createLocationDotStyle());
    const accuracyFeature = new Feature();

    const layer = new VectorLayer({
      source: new VectorSource({ features: [accuracyFeature, positionFeature] }),
      zIndex: 100,
      properties: { name: 'location-layer' }
    });
    map.addLayer(layer);
    layerRef.current = layer;

    // 2) Geolocation 实例
    const geolocation = new Geolocation({
      trackingOptions: {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      },
      projection: map.getView().getProjection()
    });
    geolocationRef.current = geolocation;

    // 3) 事件订阅
    const onPositionChange = (): void => {
      const coords = geolocation.getPosition();
      positionFeature.setGeometry(coords ? new Point(coords) : undefined);
    };
    const onAccuracyChange = (): void => {
      const accuracyGeom = geolocation.getAccuracyGeometry();
      accuracyFeature.setGeometry(accuracyGeom ?? undefined);
    };
    const onError = (err: { message: string }): void => {
      setStatus({ type: 'error', message: err.message });
    };

    geolocation.on('change:position', onPositionChange);
    geolocation.on('change:accuracyGeometry', onAccuracyChange);
    geolocation.on('error', onError);

    // 4) 卸载清理
    return () => {
      geolocation.un('change:position', onPositionChange);
      geolocation.un('change:accuracyGeometry', onAccuracyChange);
      geolocation.un('error', onError);
      geolocation.setTracking(false);
      map.removeLayer(layer);
      geolocationRef.current = null;
      layerRef.current = null;
    };
  }, [map]);

  const locate = useCallback(() => {
    const geolocation = geolocationRef.current;
    if (!geolocation) return;

    if (!('geolocation' in navigator)) {
      setStatus({ type: 'error', message: '当前浏览器不支持定位' });
      return;
    }

    setStatus({ type: 'locating' });

    geolocation.once('change:position', () => {
      const coords = geolocation.getPosition();
      if (!coords) return;
      map.getView().animate({ center: coords, zoom: zoomOnLocated, duration: 600 });
      const [lon, lat] = toLonLat(coords);
      const accuracy = geolocation.getAccuracy() ?? 0;
      setStatus({ type: 'success', lon, lat, accuracy });
    });

    geolocation.setTracking(true);
  }, [map, zoomOnLocated]);

  return { status, locate };
}
