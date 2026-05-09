import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';

/**
 * 创建 OSM 底图图层
 */
export function createOsmBaseLayer(): TileLayer<OSM> {
  return new TileLayer({
    source: new OSM(),
    properties: { name: 'osm-base', title: 'OpenStreetMap' }
  });
}
