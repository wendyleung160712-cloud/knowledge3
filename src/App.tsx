import { useEffect, useState } from 'react';
import { ArchivePage } from './pages/ArchivePage';
import { DiagnosePage } from './pages/DiagnosePage';
import { HomePage } from './pages/HomePage';
import { StagePage } from './pages/StagePage';
import { VocabPage } from './pages/VocabPage';
import { parseHash } from './lib/router';
import type { RouteState } from './types';

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (route.name === 'home') return <HomePage />;
  if (route.name === 'stage') return <StagePage stageId={route.stageId} />;
  if (route.name === 'diagnose') return <DiagnosePage stageId={route.stageId} />;
  if (route.name === 'vocab') return <VocabPage stageId={route.stageId} />;
  return <ArchivePage stageId={route.stageId} />;
}
