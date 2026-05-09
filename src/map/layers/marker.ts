import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { fromLonLat } from 'ol/proj';
import { createMarkerStyle } from '../styles';

/**
 * 创建一个标记点图层
 * @param lonLat [经度, 纬度]
 * @param label  标记文字
 */
export function createMarkerLayer(
  lonLat: [number, number],
  label: string
): VectorLayer<VectorSource> {
  const marker = new Feature({
    geometry: new Point(fromLonLat(lonLat)),
    name: label
  });

  marker.setStyle(createMarkerStyle(label));

  return new VectorLayer({
    source: new VectorSource({ features: [marker] }),
    properties: { name: 'marker-layer' }
  });
}
