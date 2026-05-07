import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { defaults as defaultControls, ScaleLine, FullScreen } from 'ol/control';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Style, Icon, Text, Fill, Stroke } from 'ol/style';

// 初始中心坐标：北京天安门（经度, 纬度）
const CENTER_LONLAT: [number, number] = [116.397428, 39.90923];

// 创建一个标记点图层
function createMarkerLayer(): VectorLayer<VectorSource> {
  const marker = new Feature({
    geometry: new Point(fromLonLat(CENTER_LONLAT)),
    name: '北京·天安门'
  });

  marker.setStyle(
    new Style({
      image: new Icon({
        anchor: [0.5, 1],
        src:
          'data:image/svg+xml;utf8,' +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
               <path d="M16 0C7.2 0 0 7.2 0 16c0 12 16 24 16 24s16-12 16-24C32 7.2 24.8 0 16 0z" fill="#e74c3c"/>
               <circle cx="16" cy="16" r="6" fill="#fff"/>
             </svg>`
          )
      }),
      text: new Text({
        text: '北京·天安门',
        font: '14px "PingFang SC", "Microsoft YaHei", sans-serif',
        offsetY: -48,
        fill: new Fill({ color: '#222' }),
        stroke: new Stroke({ color: '#fff', width: 3 })
      })
    })
  );

  return new VectorLayer({
    source: new VectorSource({ features: [marker] })
  });
}

// 初始化地图
const map = new Map({
  target: 'map',
  layers: [
    new TileLayer({ source: new OSM() }),
    createMarkerLayer()
  ],
  view: new View({
    center: fromLonLat(CENTER_LONLAT),
    zoom: 12,
    minZoom: 2,
    maxZoom: 19
  }),
  controls: defaultControls().extend([
    new ScaleLine({ units: 'metric' }),
    new FullScreen()
  ])
});

// 点击地图打印经纬度（演示交互）
map.on('click', (evt) => {
  const [lon, lat] = evt.coordinate;
  console.log('点击位置（EPSG:3857）:', lon.toFixed(2), lat.toFixed(2));
});

// 暴露到 window 方便在控制台调试
(window as unknown as { olMap: Map }).olMap = map;
