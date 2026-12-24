import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import { loadCatalog, showItems } from './catalog-loader.js';
import type { CatalogView } from './catalog-view.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import {
  buildStateUrl,
  readFilterState,
  readStateFromUrl,
  writeStateToForm,
} from './filters.js';
import { isFormField } from './form-fields.js';
import { createLatestRequest } from './latest-request.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';
import type { Plant } from './types/plant.js';
 
const form = requireElement('.filters', HTMLFormElement);
const list = requireElement('.catalog-list', HTMLUListElement);
const counter = requireElement('#favorites-counter', HTMLParagraphElement);
 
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
  favorites,
};
 
const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);
const nextSignal = createLatestRequest();
 
let state = readStateFromUrl(window.location.search);
let cache: { query: string; items: readonly Plant[] } | null = null;
writeStateToForm(form, state);
 
async function refresh(): Promise<void> {
  const requested = state;
  window.history.replaceState(null, '', buildStateUrl(requested, window.location.href));
  const signal = nextSignal();
  if (cache !== null && cache.query === requested.query) {
    showItems(view, requested, cache.items);
    return;
  }
  const items = await loadCatalog(service, view, requested, signal);
  if (items !== null) {
    cache = { query: requested.query, items };
  }
}
 
function setState(next: FilterState): void {
  state = next;
  void refresh();
}
 
function updateFromForm(): void {
  setState(readFilterState(new FormData(form)));
}
 
const updateFromSearch = debounce(updateFromForm, 250);
 
form.addEventListener('input', (event) => {
  if (isFormField(event.target) && event.target.name === 'query') {
    updateFromSearch();
  }
});
 
form.addEventListener('change', (event) => {
  if (isFormField(event.target) && event.target.name !== 'query') {
    updateFromForm();
  }
});
 
form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateFromForm();
});
 
form.addEventListener('reset', () => {
  setState({ ...DEFAULT_STATE });
});
 
view.retryButton.addEventListener('click', () => {
  cache = null;
  void refresh();
});
 
list.addEventListener('click', createCatalogClickHandler({
  list,
  counter,
  favorites,
  onReset: () => form.reset(),
}));
 
updateFavoritesCounter(counter, favorites);
void refresh();
 