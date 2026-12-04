import type { RouteState, StageId } from '../types';

export function parseHash(hash: string): RouteState {
  const raw = hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (!parts.length) return { name: 'home' };

  const stageId = parts[0] as StageId;
  if (stageId !== 'g3' && stageId !== 'g7') return { name: 'home' };

  if (parts.length === 1) return { name: 'stage', stageId };
  if (parts[1] === 'diagnose') return { name: 'diagnose', stageId };
  if (parts[1] === 'vocab') return { name: 'vocab', stageId };
  if (parts[1] === 'archive') return { name: 'archive', stageId };
  return { name: 'stage', stageId };
}

export function toHash(route: RouteState): string {
  if (route.name === 'home') return '#/';
  if (route.name === 'stage') return `#/${route.stageId}`;
  return `#/${route.stageId}/${route.name === 'diagnose' ? 'diagnose' : route.name === 'vocab' ? 'vocab' : 'archive'}`;
}

export function navigate(route: RouteState) {
  window.location.hash = toHash(route);
}
