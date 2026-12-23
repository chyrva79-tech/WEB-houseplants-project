// точка входу сторінки деталей
import { plants } from './data.js';
import { requireElement } from './dom.js';
import { renderDetails } from './details.js';
const SITE_NAME = 'Зелений дім';
const root = requireElement('#details-root');
const template = requireElement('#details-template');
const crumb = requireElement('.breadcrumbs__link[aria-current="page"]');
const review = requireElement('#review');
// id з адреси може бути будь-яким, тому шукаємо його в даних
const id = new URLSearchParams(window.location.search).get('id');
const plant = plants.find((item) => item.id === id) ?? null;
renderDetails(root, plant, template);
if (plant) {
    document.title = `${plant.fullTitle} – ${SITE_NAME}`;
    crumb.textContent = plant.title;
    crumb.href = `details.html?id=${encodeURIComponent(plant.id)}`;
}
else {
    document.title = `Рослину не знайдено – ${SITE_NAME}`;
    crumb.textContent = 'Рослину не знайдено';
    review.hidden = true;
}
//# sourceMappingURL=details-page.js.map