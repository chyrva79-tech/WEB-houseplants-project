import { requireElement } from './dom.js';
import { readText } from './form-values.js';
import { isLightFilter, isSortKey } from './guards.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';
 
const MAX_QUERY_LENGTH = 80;
 
function buildState(query: string, light: string, sort: string): FilterState {
  return {
    query: query.slice(0, MAX_QUERY_LENGTH),
    light: isLightFilter(light) ? light : DEFAULT_STATE.light,
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
  };
}
 
export function readFilterState(data: FormData): FilterState {
  return buildState(readText(data, 'query'), readText(data, 'light'), readText(data, 'sort'));
}
 
export function readStateFromUrl(search: string): FilterState {
  const params = new URLSearchParams(search);
  return buildState(
    params.get('query') ?? DEFAULT_STATE.query,
    params.get('light') ?? DEFAULT_STATE.light,
    params.get('sort') ?? DEFAULT_STATE.sort,
  );
}
 
function setParam(url: URL, key: keyof FilterState, value: string): void {
  if (value === DEFAULT_STATE[key]) {
    url.searchParams.delete(key);
  } else {
    url.searchParams.set(key, value);
  }
}
 
export function buildStateUrl(state: FilterState, href: string): string {
  const url = new URL(href);
  setParam(url, 'query', state.query);
  setParam(url, 'light', state.light);
  setParam(url, 'sort', state.sort);
  return url.href;
}
 
export function writeStateToForm(form: HTMLFormElement, state: FilterState): void {
  requireElement('[name="query"]', HTMLInputElement, form).value = state.query;
  requireElement('[name="sort"]', HTMLSelectElement, form).value = state.sort;
  for (const radio of form.querySelectorAll('input[name="light"]')) {
    if (radio instanceof HTMLInputElement) {
      radio.checked = radio.value === state.light;
    }
  }
}
 