import type { ReactElement, ReactNode } from 'react';

interface AppHeaderProps {
  /** 右侧操作区（如定位按钮等） */
  actions?: ReactNode;
}

export function AppHeader({ actions }: AppHeaderProps): ReactElement {
  return (
    <header className="app-header">
      <div className="header-main">
        <div>
          <h1>OpenLayers + React + TypeScript 示例</h1>
          <p>基于 Vite 构建的地图演示项目 · 初始定位：上海人民广场</p>
        </div>
        {actions}
      </div>
    </header>
  );
}
