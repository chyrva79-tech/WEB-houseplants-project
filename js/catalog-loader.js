import { renderCatalogState } from './catalog-view.js';
import { filterByLight, getComparator } from './collection.js';
import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { toErrorState, toListState } from './load-state.js';
import { retry } from './retry.js';
export function showItems(view, filter, items) {
    const visible = filterByLight(items, filter.light).toSorted(getComparator(filter.sort));
    renderCatalogState(view, toListState(visible), filter);
}
export async function loadCatalog(service, view, filter, outer) {
    renderCatalogState(view, { status: 'loading' }, filter);
    try {
        const items = await retry(() => service.searchPlants(filter.query, withTimeout(outer, REQUEST_TIMEOUT_MS)), { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS, signal: outer });
        showItems(view, filter, items);
        return items;
    }
    catch (error) {
        if (isAbortError(error) && outer.aborted) {
            return null;
        }
        console.error(error);
        renderCatalogState(view, toErrorState(error), filter);
        return null;
    }
}
//# sourceMappingURL=catalog-loader.js.map