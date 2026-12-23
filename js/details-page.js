import { lookupPlant } from './collection.js';
import { plants } from './data.js';
import { readIdParam, requireElement } from './dom.js';
import { renderDetails } from './details.js';
const SITE_NAME = 'Зелений дім';
const root = requireElement('#details-root', HTMLElement);
const template = requireElement('#details-template', HTMLTemplateElement);
const crumb = requireElement('.breadcrumbs__link[aria-current="page"]', HTMLAnchorElement);
const review = requireElement('#review', HTMLElement);
const result = lookupPlant(plants, readIdParam(window.location.search));
renderDetails(root, result, template);
switch (result.status) {
    case 'found':
        document.title = `${result.item.fullTitle} – ${SITE_NAME}`;
        crumb.textContent = result.item.title;
        crumb.href = `details.html?id=${encodeURIComponent(result.item.id)}`;
        break;
    case 'not-found':
        document.title = `Рослину не знайдено – ${SITE_NAME}`;
        crumb.textContent = 'Рослину не знайдено';
        review.hidden = true;
        break;
    default: {
        const unreachable = result;
        throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
}
//# sourceMappingURL=details-page.js.map