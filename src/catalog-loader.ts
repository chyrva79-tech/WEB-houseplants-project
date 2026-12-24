import { describeNoResults, renderCatalog } from './catalog.js';
import {
  calculateStats,
  countByLight,
  filterByLight,
  getComparator,
} from './collection.js';
import { formatLight, formatResultsCount } from './format.js';
import type { PlantService } from './plant-service.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import type { Plant } from './types/plant.js';
 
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
 
function showError(view: CatalogView): void {
  const message = 'Не вдалося завантажити каталог. Спробуйте пізніше.';
  renderCatalog(view.list, [], view.template, { emptyMessage: message, canReset: false });
  renderStats(view.statsList, calculateStats([]), countByLight([]));
  view.status.textContent = message;
}
 
export async function loadCatalog(
  service: PlantService,
  view: CatalogView,
  state: FilterState,
): Promise<readonly Plant[] | null> {
  showLoading(view);
  try {
    const items = await service.searchPlants(state.query);
    showItems(view, state, items);
    return items;
  } catch (error) {
    showError(view);
    console.error(error);
    return null;
  } finally {
    view.list.removeAttribute('aria-busy');
  }
}
 