import { describeNoResults, renderCatalog } from './catalog.js';
import { calculateStats, countByLight } from './collection.js';
import { requireElement } from './dom.js';
import { formatLight, formatPageStatus, formatResultsCount } from './format.js';
import type { LoadState } from './load-state.js';
import { renderStats } from './stats.js';
import { renderPagination } from './pagination-view.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Plant } from './types/plant.js';
 
export const SKELETON_COUNT = 6;
 
export interface CatalogView {
  list: HTMLUListElement;
  status: HTMLElement;
  statsList: HTMLElement;
  template: HTMLTemplateElement;
  skeletonTemplate: HTMLTemplateElement;
  errorBox: HTMLElement;
  errorText: HTMLElement;
  retryButton: HTMLButtonElement;
  pagination: HTMLElement;
  favorites: ReadonlySet<string>;
}
 
function createSkeletons(template: HTMLTemplateElement): HTMLLIElement[] {
  return Array.from({ length: SKELETON_COUNT }, () => {
    const fragment = document.importNode(template.content, true);
    return requireElement('.catalog-list__item', HTMLLIElement, fragment);
  });
}
 
function renderEmptyStats(view: CatalogView): void {
  renderStats(view.statsList, calculateStats([]), countByLight([]));
}
 
export function renderCatalogState(
  view: CatalogView,
  state: LoadState<Page<Plant>>,
  filter: CatalogQuery,
): void {
  view.errorBox.hidden = state.status !== 'error';
  switch (state.status) {
    case 'loading':
      view.list.setAttribute('aria-busy', 'true');
      view.list.replaceChildren(...createSkeletons(view.skeletonTemplate));
      view.status.textContent = 'Завантаження…';
      break;
    case 'success':
      view.list.removeAttribute('aria-busy');
      renderCatalog(view.list, state.data.data, view.template, {
        query: filter.query,
        favorites: view.favorites,
      });
      renderStats(view.statsList, calculateStats(state.data.data), countByLight(state.data.data));
      renderPagination(view.pagination, filter, state.data.page, state.data.pages);
      view.status.textContent = formatPageStatus(state.data.total, state.data.page, state.data.pages);
      break;
    case 'empty': {
      view.list.removeAttribute('aria-busy');
      const lightLabel = filter.light === 'all' ? null : formatLight(filter.light);
      renderCatalog(view.list, [], view.template, {
        emptyMessage: describeNoResults(filter.query, lightLabel),
        canReset: true,
      });
      renderEmptyStats(view);
      renderPagination(view.pagination, filter, 1, 0);
      view.status.textContent = formatResultsCount(0);
      break;
    }
    case 'error':
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      renderEmptyStats(view);
      renderPagination(view.pagination, filter, 1, 0);
      view.status.textContent = '';
      view.errorText.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      break;
    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан ${String(unreachable)}`);
    }
  }
}
 