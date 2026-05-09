import { Map, View } from 'ol';
import { fromLonLat } from 'ol/proj';
import { CENTER_LONLAT, DEFAULT_VIEW, MARKER_LABEL } from './constants';
import { createDefaultControls } from './controls';
import { createOsmBaseLayer } from '../layers/base';
import { createMarkerLayer } from '../layers/marker';

/**
 * 创建 Map 实例
 * @param target 地图容器（DOM 元素或元素 id）
 */
export function createMap(target: HTMLElement | string): Map {
  return new Map({
    target,
    layers: [
      createOsmBaseLayer(),
      createMarkerLayer(CENTER_LONLAT, MARKER_LABEL)
    ],
    view: new View({
      center: fromLonLat(CENTER_LONLAT),
      zoom: DEFAULT_VIEW.zoom,
      minZoom: DEFAULT_VIEW.minZoom,
      maxZoom: DEFAULT_VIEW.maxZoom
    }),
    controls: createDefaultControls()
  });
}
