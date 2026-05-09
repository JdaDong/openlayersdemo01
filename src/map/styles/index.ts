import { Style, Icon, Text, Fill, Stroke, Circle as CircleStyle } from 'ol/style';

/**
 * 标记点样式：红色水滴图标 + 文字标签
 * @param label 显示在图标上方的文字
 */
export function createMarkerStyle(label: string): Style {
  return new Style({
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
      text: label,
      font: '14px "PingFang SC", "Microsoft YaHei", sans-serif',
      offsetY: -48,
      fill: new Fill({ color: '#222' }),
      stroke: new Stroke({ color: '#fff', width: 3 })
    })
  });
}

/**
 * 当前定位蓝点样式
 */
export function createLocationDotStyle(): Style {
  return new Style({
    image: new CircleStyle({
      radius: 7,
      fill: new Fill({ color: '#1976d2' }),
      stroke: new Stroke({ color: '#fff', width: 2 })
    })
  });
}
