import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import { loadCatalog } from './catalog-loader.js';
import type { CatalogView } from './catalog-view.js';
import { buildCatalogUrl, readCatalogQuery } from './catalog-query.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { isFormField } from './form-fields.js';
import { createLatestRequest } from './latest-request.js';
import { showNotice } from './notice.js';
import { readLinkTarget } from './pagination-view.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';
 
type HistoryMode = 'push' | 'replace' | 'none';
 
const form = requireElement('.filters', HTMLFormElement);
const list = requireElement('.catalog-list', HTMLUListElement);
const counter = requireElement('#favorites-counter', HTMLParagraphElement);
const heading = requireElement('#catalog-title', HTMLHeadingElement);
const pagination = requireElement('#pagination', HTMLElement);
 
const favorites = new Set<string>();
const view: CatalogView = {
  list,
  status: requireElement('#results-status', HTMLParagraphElement),
  statsList: requireElement('.stats__list', HTMLDListElement),
  template: requireElement('#card-template', HTMLTemplateElement),
  skeletonTemplate: requireElement('#skeleton-template', HTMLTemplateElement),
  errorBox: requireElement('#catalog-error', HTMLElement),
  errorText: requireElement('#catalog-error-text', HTMLParagraphElement),
  retryButton: requireElement('#catalog-retry', HTMLButtonElement),
  pagination,
  favorites,
};
 
const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);
const nextSignal = createLatestRequest();
 
showNotice(requireElement('#notice', HTMLParagraphElement));
 
let current: CatalogQuery = readCatalogQuery(new URLSearchParams(window.location.search));
fillFilterForm(form, current);
 
function writeHistory(query: CatalogQuery, mode: HistoryMode): void {
  const url = buildCatalogUrl(query, window.location.href);
  if (mode === 'push') {
    window.history.pushState(null, '', url);
  } else if (mode === 'replace') {
    window.history.replaceState(null, '', url);
  }
}
 
async function load(): Promise<void> {
  const requested = current;
  const page = await loadCatalog(service, view, requested, nextSignal());
  if (page !== null && current === requested && page.page !== requested.page) {
    current = { ...requested, page: page.page };
    writeHistory(current, 'replace');
  }
}
 
function show(next: CatalogQuery, mode: HistoryMode): void {
  current = next;
  writeHistory(next, mode);
  void load();
}
 
function applyForm(mode: HistoryMode): void {
  show(readQueryFromForm(new FormData(form), DEFAULT_QUERY.page), mode);
}
 
const applySearch = debounce(() => applyForm('replace'), 250);
 
form.addEventListener('input', (event) => {
  if (isFormField(event.target) && event.target.name === 'query') {
    applySearch();
  }
});
 
form.addEventListener('change', (event) => {
  if (isFormField(event.target) && event.target.name !== 'query') {
    applyForm('push');
  }
});
 
form.addEventListener('submit', (event) => {
  event.preventDefault();
  applyForm('push');
});
 
form.addEventListener('reset', () => {
  show({ ...DEFAULT_QUERY }, 'push');
});
 
pagination.addEventListener('click', (event) => {
  const page = readLinkTarget(event);
  if (page === null) {
    return;
  }
  event.preventDefault();
  show({ ...current, page }, 'push');
  heading.focus();
});
 
window.addEventListener('popstate', () => {
  current = readCatalogQuery(new URLSearchParams(window.location.search));
  fillFilterForm(form, current);
  void load();
});
 
view.retryButton.addEventListener('click', () => {
  void load();
});
 
list.addEventListener('click', createCatalogClickHandler({
  list,
  counter,
  favorites,
  onReset: () => form.reset(),
}));
 
updateFavoritesCounter(counter, favorites);
void load();
 