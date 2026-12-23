import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import { describeNoResults, renderCatalog } from './catalog.js';
import { applyFilters, calculateStats, countByLight } from './collection.js';
import { plants } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import {
  buildStateUrl,
  readFilterState,
  readStateFromUrl,
  writeStateToForm,
} from './filters.js';
import { formatLight, formatResultsCount } from './format.js';
import { isFormField } from './form-fields.js';
import { renderStats } from './stats.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';
 
const form = requireElement('.filters', HTMLFormElement);
const list = requireElement('.catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-counter', HTMLParagraphElement);
const status = requireElement('#results-status', HTMLParagraphElement);
const statsList = requireElement('.stats__list', HTMLDListElement);
 
const favorites = new Set<string>();
let state = readStateFromUrl(window.location.search);
writeStateToForm(form, state);
 
function update(): void {
  const visible = applyFilters(plants, state);
  const lightLabel = state.light === 'all' ? null : formatLight(state.light);
  renderCatalog(list, visible, template, {
    query: state.query,
    favorites,
    emptyMessage: plants.length === 0
      ? 'У каталозі поки немає рослин.'
      : describeNoResults(state.query, lightLabel),
    canReset: plants.length > 0,
  });
  renderStats(statsList, calculateStats(visible), countByLight(visible));
  status.textContent = formatResultsCount(visible.length);
  window.history.replaceState(null, '', buildStateUrl(state, window.location.href));
}
 
function setState(next: FilterState): void {
  state = next;
  update();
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
 
list.addEventListener('click', createCatalogClickHandler({
  list,
  counter,
  favorites,
  onReset: () => form.reset(),
}));
 
updateFavoritesCounter(counter, favorites);
update();
 