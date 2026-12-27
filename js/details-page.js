import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { loadDetails } from './details-loader.js';
import { renderDetailsState } from './details-view.js';
import { readIdParam, requireElement } from './dom.js';
import { isAbortError, NotFoundError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { toErrorState } from './load-state.js';
import { showNotice } from './notice.js';
import { retry } from './retry.js';
const root = requireElement('#details-root', HTMLElement);
showNotice(requireElement('#notice', HTMLParagraphElement));
const view = {
    root,
    template: requireElement('#details-template', HTMLTemplateElement),
    cardTemplate: requireElement('#card-template', HTMLTemplateElement),
    skeletonTemplate: requireElement('#details-skeleton-template', HTMLTemplateElement),
    crumb: requireElement('.breadcrumbs__link[aria-current="page"]', HTMLAnchorElement),
    review: requireElement('#review', HTMLElement),
    status: requireElement('#details-status', HTMLParagraphElement),
    tipsSection: requireElement('#tips', HTMLElement),
    tipsContent: requireElement('#tips-content', HTMLDivElement),
    relatedSection: requireElement('#related', HTMLElement),
    relatedList: requireElement('#related-list', HTMLUListElement),
};
const service = createService(readDataSource(new URL(window.location.href)), window.location.search);
const controller = new AbortController();
window.addEventListener('pagehide', () => controller.abort());
async function showPage() {
    const id = readIdParam(window.location.search);
    if (id === null) {
        renderDetailsState(view, { status: 'empty' });
        return;
    }
    renderDetailsState(view, { status: 'loading' });
    try {
        const data = await retry(() => loadDetails(service, id, withTimeout(controller.signal, REQUEST_TIMEOUT_MS)), {
            attempts: RETRY_ATTEMPTS,
            baseDelayMs: RETRY_BASE_DELAY_MS,
            signal: controller.signal,
        });
        renderDetailsState(view, { status: 'success', data });
    }
    catch (error) {
        if (isAbortError(error) && controller.signal.aborted) {
            return;
        }
        if (error instanceof NotFoundError) {
            renderDetailsState(view, { status: 'empty' });
            return;
        }
        console.error(error);
        renderDetailsState(view, toErrorState(error));
    }
}
root.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-action="retry"]') !== null) {
        void showPage();
    }
});
void showPage();
//# sourceMappingURL=details-page.js.map