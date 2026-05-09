import { useState, type ReactElement } from 'react';
import { MapProvider } from './components/MapProvider';
import { AppHeader } from './components/AppHeader';
import { LocateButton } from './components/LocateButton';

export function App(): ReactElement {
  // 由 ref 回调拿到 div 元素，触发 MapProvider 的初始化
  const [mapTarget, setMapTarget] = useState<HTMLDivElement | null>(null);

  return (
    <MapProvider target={mapTarget}>
      <AppHeader actions={<LocateButton />} />
      <div ref={setMapTarget} className="map" />
    </MapProvider>
  );
}
