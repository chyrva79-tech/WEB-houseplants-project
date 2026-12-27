import { renderCatalogState } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { toErrorState } from './load-state.js';
import type { PlantService } from './plant-service.js';
import { retry } from './retry.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Plant } from './types/plant.js';
 
export async function loadCatalog(
  service: PlantService,
  view: CatalogView,
  query: CatalogQuery,
  outer: AbortSignal,
): Promise<Page<Plant> | null> {
  renderCatalogState(view, { status: 'loading' }, query);
  try {
    const page = await retry(
      () => service.getPage(query, withTimeout(outer, REQUEST_TIMEOUT_MS)),
      { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS, signal: outer },
    );
    const normalized = { ...query, page: page.page };
    if (page.data.length === 0) {
      renderCatalogState(view, { status: 'empty' }, normalized);
    } else {
      renderCatalogState(view, { status: 'success', data: page }, normalized);
    }
    return page;
  } catch (error) {
    if (isAbortError(error) && outer.aborted) {
      return null;
    }
    console.error(error);
    renderCatalogState(view, toErrorState(error), query);
    return null;
  }
}
 