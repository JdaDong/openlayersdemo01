import type { Map } from 'ol';
import { Geolocation } from 'ol';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { toLonLat } from 'ol/proj';
import { createLocationDotStyle } from '../styles';

export interface GeolocationModuleHandle {
  /** OL 的 Geolocation 实例（便于外部调试或扩展） */
  geolocation: Geolocation;
  /** 主动触发一次定位 */
  locate: () => void;
  /** 销毁：解绑事件、移除图层 */
  destroy: () => void;
}

export interface GeolocationModuleOptions {
  /** 定位按钮元素 */
  button: HTMLButtonElement;
  /** 状态提示元素 */
  statusEl: HTMLElement;
  /** 首次定位成功后地图 zoom（默认 16） */
  zoomOnLocated?: number;
}

/**
 * 实时定位模块：
 * - 在地图上注册一个 zIndex=100 的图层，渲染蓝点 + 精度圈
 * - 绑定按钮点击事件，首次定位成功后平滑居中
 */
export function setupGeolocation(
  map: Map,
  options: GeolocationModuleOptions
): GeolocationModuleHandle {
  const { button, statusEl, zoomOnLocated = 16 } = options;

  // 1) 渲染要素：蓝点 + 精度圈
  const positionFeature = new Feature();
  positionFeature.setStyle(createLocationDotStyle());
  const accuracyFeature = new Feature();

  const locationLayer = new VectorLayer({
    source: new VectorSource({ features: [accuracyFeature, positionFeature] }),
    zIndex: 100,
    properties: { name: 'location-layer' }
  });
  map.addLayer(locationLayer);

  // 2) Geolocation 实例
  const geolocation = new Geolocation({
    trackingOptions: {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    },
    projection: map.getView().getProjection()
  });

  // 3) 工具：状态提示 / 按钮态
  const updateStatus = (text: string, isError = false): void => {
    statusEl.textContent = text;
    statusEl.style.color = isError ? '#d32f2f' : '#1976d2';
  };

  const setLocating = (locating: boolean): void => {
    button.disabled = locating;
    button.textContent = locating ? '⏳ 定位中…' : '📍 获取实时定位';
  };

  // 4) 事件订阅
  const onPositionChange = (): void => {
    const coords = geolocation.getPosition();
    positionFeature.setGeometry(coords ? new Point(coords) : undefined);
  };

  const onAccuracyChange = (): void => {
    const accuracyGeom = geolocation.getAccuracyGeometry();
    accuracyFeature.setGeometry(accuracyGeom ?? undefined);
  };

  const onError = (err: { message: string }): void => {
    updateStatus(`❌ 定位失败：${err.message}`, true);
    setLocating(false);
  };

  geolocation.on('change:position', onPositionChange);
  geolocation.on('change:accuracyGeometry', onAccuracyChange);
  geolocation.on('error', onError);

  // 5) 触发定位
  const locate = (): void => {
    if (!('geolocation' in navigator)) {
      updateStatus('❌ 当前浏览器不支持定位', true);
      return;
    }
    setLocating(true);
    updateStatus('正在获取定位…');

    // 仅监听一次：首次拿到位置后平滑居中
    geolocation.once('change:position', () => {
      const coords = geolocation.getPosition();
      if (!coords) return;

      map.getView().animate({ center: coords, zoom: zoomOnLocated, duration: 600 });
      const [lon, lat] = toLonLat(coords);
      const accuracy = geolocation.getAccuracy()?.toFixed(0) ?? '?';
      updateStatus(`✅ 已定位：${lon.toFixed(6)}, ${lat.toFixed(6)}（精度 ${accuracy} m）`);
      setLocating(false);
    });

    geolocation.setTracking(true);
  };

  button.addEventListener('click', locate);

  // 6) 销毁：方便 HMR 或路由切换时清理
  const destroy = (): void => {
    button.removeEventListener('click', locate);
    geolocation.un('change:position', onPositionChange);
    geolocation.un('change:accuracyGeometry', onAccuracyChange);
    geolocation.un('error', onError);
    geolocation.setTracking(false);
    map.removeLayer(locationLayer);
  };

  return { geolocation, locate, destroy };
}
