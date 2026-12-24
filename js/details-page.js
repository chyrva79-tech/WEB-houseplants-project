import { requireElement, readIdParam } from './dom.js';
import { loadDetails } from './details-loader.js';
import { createLoadError, renderDetails } from './details.js';
import { renderRelated, renderTips } from './details-view.js';
import { isAbortError, isTimeoutError, NotFoundError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { createMockService, readMockOptions } from './mock-service.js';
const SITE_NAME = 'Зелений дім';
const REQUEST_TIMEOUT_MS = 5000;
const root = requireElement('#details-root', HTMLElement);
const template = requireElement('#details-template', HTMLTemplateElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const crumb = requireElement('.breadcrumbs__link[aria-current="page"]', HTMLAnchorElement);
const review = requireElement('#review', HTMLElement);
const status = requireElement('#details-status', HTMLParagraphElement);
const tipsSection = requireElement('#tips', HTMLElement);
const tipsContent = requireElement('#tips-content', HTMLDivElement);
const relatedSection = requireElement('#related', HTMLElement);
const relatedList = requireElement('#related-list', HTMLUListElement);
const service = createMockService(readMockOptions(window.location.search));
const controller = new AbortController();
window.addEventListener('pagehide', () => controller.abort());
function showFailure(title) {
    document.title = `${title} – ${SITE_NAME}`;
    crumb.textContent = title;
    review.hidden = true;
}
async function showPage() {
    const started = performance.now();
    const id = readIdParam(window.location.search);
    root.setAttribute('aria-busy', 'true');
    status.textContent = 'Завантаження…';
    try {
        if (id === null) {
            throw new NotFoundError('');
        }
        const data = await loadDetails(service, id, withTimeout(controller.signal, REQUEST_TIMEOUT_MS));
        renderDetails(root, { status: 'found', item: data.plant }, template);
        renderTips(tipsContent, data.tips);
        renderRelated(relatedList, data.related, cardTemplate);
        tipsSection.hidden = false;
        relatedSection.hidden = false;
        document.title = `${data.plant.fullTitle} – ${SITE_NAME}`;
        crumb.textContent = data.plant.title;
        crumb.href = `details.html?id=${encodeURIComponent(data.plant.id)}`;
        review.hidden = false;
        status.textContent = '';
    }
    catch (error) {
        if (isAbortError(error) && controller.signal.aborted) {
            return;
        }
        if (error instanceof NotFoundError) {
            renderDetails(root, { status: 'not-found', id }, template);
            showFailure('Рослину не знайдено');
        }
        else {
            root.replaceChildren(createLoadError(isTimeoutError(error)));
            showFailure('Помилка завантаження');
            console.error(error);
        }
        status.textContent = '';
    }
    finally {
        root.removeAttribute('aria-busy');
        console.log(`Сторінку деталей завантажено за ${Math.round(performance.now() - started)} мс`);
    }
}
void showPage();
//# sourceMappingURL=details-page.js.map