import { StrictMode, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { DesktopIslandApp } from './components/DesktopIslandApp'
import { isIslandWindow } from './services/tauriBridge'

export function RootApp() {
  const [isIsland, setIsIsland] = useState(isIslandWindow);

  useEffect(() => {
    const handleHash = () => setIsIsland(isIslandWindow());
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  return isIsland ? <DesktopIslandApp /> : <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootApp />
  </StrictMode>,
)
