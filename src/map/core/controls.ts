import { defaults as defaultControls, ScaleLine, FullScreen } from 'ol/control';
import type Control from 'ol/control/Control';
import type Collection from 'ol/Collection';

/**
 * 装配地图默认控件：
 * - 默认控件（缩放、归属信息、旋转）
 * - 比例尺（公制）
 * - 全屏按钮
 */
export function createDefaultControls(): Collection<Control> {
  return defaultControls().extend([
    new ScaleLine({ units: 'metric' }),
    new FullScreen()
  ]);
}
