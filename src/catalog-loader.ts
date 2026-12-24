import { describeNoResults, renderCatalog } from './catalog.js';
import {
  calculateStats,
  countByLight,
  filterByLight,
  getComparator,
} from './collection.js';
import { isAbortError, isTimeoutError } from './errors.js';
import { formatLight, formatResultsCount } from './format.js';
import { withTimeout } from './latest-request.js';
import type { PlantService } from './plant-service.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import type { Plant } from './types/plant.js';
 
export const REQUEST_TIMEOUT_MS = 5000;
 
export interface CatalogView {
  list: HTMLUListElement;
  status: HTMLElement;
  statsList: HTMLElement;
  template: HTMLTemplateElement;
  favorites: ReadonlySet<string>;
}
 
function showLoading(view: CatalogView): void {
  view.list.setAttribute('aria-busy', 'true');
  view.status.textContent = 'Завантаження…';
}
 
export function showItems(view: CatalogView, state: FilterState, items: readonly Plant[]): void {
  view.list.removeAttribute('aria-busy');
  const visible = filterByLight(items, state.light).toSorted(getComparator(state.sort));
  const lightLabel = state.light === 'all' ? null : formatLight(state.light);
  renderCatalog(view.list, visible, view.template, {
    query: state.query,
    favorites: view.favorites,
    emptyMessage: describeNoResults(state.query, lightLabel),
    canReset: true,
  });
  renderStats(view.statsList, calculateStats(visible), countByLight(visible));
  view.status.textContent = formatResultsCount(visible.length);
}
 
function showError(view: CatalogView, error: unknown): void {
  const message = isTimeoutError(error)
    ? 'Сервер відповідає надто довго. Спробуйте пізніше.'
    : 'Не вдалося завантажити каталог. Спробуйте пізніше.';
  renderCatalog(view.list, [], view.template, { emptyMessage: message, canReset: false });
  renderStats(view.statsList, calculateStats([]), countByLight([]));
  view.status.textContent = message;
}
 
export async function loadCatalog(
  service: PlantService,
  view: CatalogView,
  state: FilterState,
  outer: AbortSignal,
): Promise<readonly Plant[] | null> {
  showLoading(view);
  const signal = withTimeout(outer, REQUEST_TIMEOUT_MS);
  try {
    const items = await service.searchPlants(state.query, signal);
    showItems(view, state, items);
    return items;
  } catch (error) {
    if (isAbortError(error) && outer.aborted) {
      return null;
    }
    showError(view, error);
    console.error(error);
    return null;
  } finally {
    if (!outer.aborted) {
      view.list.removeAttribute('aria-busy');
    }
  }
}
 