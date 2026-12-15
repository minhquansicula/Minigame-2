import { useSyncExternalStore } from 'react';

export type RouteName = 'play' | 'leaderboard' | 'team' | 'admin';
const ROUTES: readonly RouteName[] = ['play', 'leaderboard', 'team', 'admin'];

export interface Route {
  name: RouteName;
  params: URLSearchParams;
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

const getHash = () => window.location.hash;

export function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const name = (ROUTES as readonly string[]).includes(path) ? (path as RouteName) : 'play';
  return { name, params: new URLSearchParams(query) };
}

/** Tiny hash router: the URL reflects the current screen and filters (deep-linkable, works offline from file://). */
export function useHashRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  return parseHash(hash);
}

export function routeHref(name: RouteName, params?: Record<string, string>): string {
  const q = params ? `?${new URLSearchParams(params).toString()}` : '';
  return `#/${name}${q}`;
}

export function navigate(name: RouteName, params?: Record<string, string>, replace = false) {
  const href = routeHref(name, params);
  if (replace) window.history.replaceState(null, '', href);
  else window.location.hash = href.slice(1);
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'));
}
