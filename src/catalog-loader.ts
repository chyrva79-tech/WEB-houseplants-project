import { renderCatalogState } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import { filterByLight, getComparator } from './collection.js';
import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { toErrorState, toListState } from './load-state.js';
import type { PlantService } from './plant-service.js';
import { retry } from './retry.js';
import type { FilterState } from './types/filter-state.js';
import type { Plant } from './types/plant.js';
 
export function showItems(view: CatalogView, filter: FilterState, items: readonly Plant[]): void {
  const visible = filterByLight(items, filter.light).toSorted(getComparator(filter.sort));
  renderCatalogState(view, toListState(visible), filter);
}
 
export async function loadCatalog(
  service: PlantService,
  view: CatalogView,
  filter: FilterState,
  outer: AbortSignal,
): Promise<readonly Plant[] | null> {
  renderCatalogState(view, { status: 'loading' }, filter);
  try {
    const items = await retry(
      () => service.searchPlants(filter.query, withTimeout(outer, REQUEST_TIMEOUT_MS)),
      { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS, signal: outer },
    );
    showItems(view, filter, items);
    return items;
  } catch (error) {
    if (isAbortError(error) && outer.aborted) {
      return null;
    }
    console.error(error);
    renderCatalogState(view, toErrorState(error), filter);
    return null;
  }
}
 