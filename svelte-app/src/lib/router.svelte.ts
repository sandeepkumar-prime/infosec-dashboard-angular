/**
 * Minimal History-API router replacing Angular's RouterModule.
 *
 *   /dashboard      -> Security Dashboard
 *   /reports        -> Security Reports (findings table)
 *   /reports/:id    -> Security Reports with the finding detail drawer open
 *   '' and unknown  -> redirect to /dashboard
 */

export type Route =
  | { name: 'dashboard'; title: string }
  | { name: 'reports'; title: string; id?: string };

export const router = $state({
  path: '/',
  search: ''
});

/** Resolves a path to a route, or to a redirect target (Angular `redirectTo`). */
export function matchRoute(path: string): Route | { redirect: string } {
  const segments = path.split('/').filter(Boolean);
  if (segments[0] === 'dashboard' && segments.length === 1) {
    return { name: 'dashboard', title: 'Security Dashboard' };
  }
  if (segments[0] === 'reports' && segments.length <= 2) {
    return { name: 'reports', title: 'Security Reports', id: segments[1] && decodeURIComponent(segments[1]) };
  }
  return { redirect: '/dashboard' };
}

function sync(): void {
  const match = matchRoute(location.pathname);
  if ('redirect' in match) {
    history.replaceState(history.state, '', match.redirect + location.search);
  }
  router.path = location.pathname;
  router.search = location.search;
}

/** Navigates to `url` (path + optional query string). */
export function navigate(url: string, options: { replace?: boolean } = {}): void {
  const pathChanged = new URL(url, location.origin).pathname !== location.pathname;
  if (options.replace) {
    history.replaceState(null, '', url);
  } else {
    history.pushState(null, '', url);
  }
  sync();
  // Angular: scrollPositionRestoration 'top'
  if (pathChanged) {
    window.scrollTo?.(0, 0);
  }
}

/** Builds a query string from params, dropping empty values. */
export function queryString(params: Record<string, string | undefined>): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) {
      qs.set(key, value);
    }
  }
  const text = qs.toString();
  return text ? '?' + text : '';
}

/** Starts listening to browser back/forward. Returns a cleanup function. */
export function startRouter(): () => void {
  sync();
  window.addEventListener('popstate', sync);
  return () => window.removeEventListener('popstate', sync);
}

/**
 * `use:link` on an <a href> navigates client-side (Angular: routerLink).
 * Modified clicks (new tab etc.) fall through to the browser.
 */
export function link(node: HTMLAnchorElement): { destroy: () => void } {
  function onClick(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    navigate(node.getAttribute('href') ?? '/');
  }
  node.addEventListener('click', onClick);
  return { destroy: () => node.removeEventListener('click', onClick) };
}
