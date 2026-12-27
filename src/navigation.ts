import type { Notice } from './notice.js';
 
const CARRIED_PARAMS: readonly string[] = ['source', 'delay', 'failureRate'];
 
export function buildPageUrl(
  path: string,
  params: Readonly<Record<string, string>>,
  notice: Notice | null,
  currentSearch: string,
  baseHref: string,
): string {
  const url = new URL(path, baseHref);
  const current = new URLSearchParams(currentSearch);
  for (const name of CARRIED_PARAMS) {
    const value = current.get(name);
    if (value !== null) {
      url.searchParams.set(name, value);
    }
  }
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  if (notice !== null) {
    url.searchParams.set('notice', notice);
  }
  return url.href;
}
 
export function redirectTo(
  path: string,
  params: Readonly<Record<string, string>> = {},
  notice: Notice | null = null,
): void {
  window.location.assign(
    buildPageUrl(path, params, notice, window.location.search, document.baseURI),
  );
}
 