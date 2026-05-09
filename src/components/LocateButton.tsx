import type { ReactElement } from 'react';
import { useGeolocation, type LocateStatus } from '../hooks/useGeolocation';

function renderStatusText(status: LocateStatus): string {
  switch (status.type) {
    case 'idle':
      return '';
    case 'locating':
      return '正在获取定位…';
    case 'success':
      return `✅ 已定位：${status.lon.toFixed(6)}, ${status.lat.toFixed(6)}（精度 ${status.accuracy.toFixed(0)} m）`;
    case 'error':
      return `❌ 定位失败：${status.message}`;
  }
}

/**
 * 实时定位按钮 + 状态条
 * - 必须在 <MapContainer> 内部使用（依赖 useMap）
 */
export function LocateButton(): ReactElement {
  const { status, locate } = useGeolocation();
  const isLocating = status.type === 'locating';
  const isError = status.type === 'error';

  return (
    <div className="header-actions">
      <button
        type="button"
        className="locate-btn"
        disabled={isLocating}
        onClick={locate}
      >
        {isLocating ? '⏳ 定位中…' : '📍 获取实时定位'}
      </button>
      <span
        className="locate-status"
        style={{ color: isError ? '#d32f2f' : '#1976d2' }}
      >
        {renderStatusText(status)}
      </span>
    </div>
  );
}
