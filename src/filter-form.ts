import { requireElement } from './dom.js';
import { readText } from './form-values.js';
import { isLightFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';
 
const MAX_QUERY_LENGTH = 80;
 
export function readQueryFromForm(data: FormData, page: number): CatalogQuery {
  const light = readText(data, 'light');
  const sort = readText(data, 'sort');
  return {
    query: readText(data, 'query').slice(0, MAX_QUERY_LENGTH),
    light: isLightFilter(light) ? light : DEFAULT_QUERY.light,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page,
  };
}
 
export function fillFilterForm(form: HTMLFormElement, query: CatalogQuery): void {
  requireElement('[name="query"]', HTMLInputElement, form).value = query.query;
  requireElement('[name="sort"]', HTMLSelectElement, form).value = query.sort;
  for (const radio of form.querySelectorAll('input[name="light"]')) {
    if (radio instanceof HTMLInputElement) {
      radio.checked = radio.value === query.light;
    }
  }
}
 