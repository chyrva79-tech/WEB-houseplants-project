// точка входу сторінки редагування: форма заповнюється за параметром id
import { plants } from './data.js';
import { createNotFoundMessage, requireElement, todayIso } from './dom.js';
import { PLANT_DEPENDENCIES, PLANT_RULES } from './validators.js';
import { attachValidation } from './form-timing.js';
import { fillForm, formDataToPlant } from './form-data.js';
const form = requireElement('#edit-form');
const summary = requireElement('#plant-form-summary');
const intro = requireElement('.admin-edit__intro');
const crumb = requireElement('.breadcrumbs__link[aria-current="page"]');
const status = requireElement('#form-status');
const preview = requireElement('#preview');
const previewJson = requireElement('#preview-json');
const id = new URLSearchParams(window.location.search).get('id');
const plant = plants.find((item) => item.id === id) ?? null;
if (plant === null) {
    form.hidden = true;
    crumb.textContent = 'Рослину не знайдено';
    intro.replaceWith(createNotFoundMessage('Такої рослини немає в каталозі. Поверніться до списку й оберіть рослину для редагування.'));
}
else {
    fillForm(form, plant, document.baseURI);
    crumb.textContent = `Редагування: ${plant.title}`;
    document.title = `Редагування: ${plant.title} – Зелений дім`;
    attachValidation(form, {
        rules: PLANT_RULES,
        dependencies: PLANT_DEPENDENCIES,
        getContext: () => ({ items: plants, currentId: plant.id, today: todayIso() }),
        summary,
        // форма редагування повертається до збережених даних, а не порожніє
        onReset: () => {
            fillForm(form, plant, document.baseURI);
            status.textContent = 'Поля повернуто до збережених значень';
            preview.hidden = true;
        },
        onSuccess: () => {
            const updated = formDataToPlant(new FormData(form), { id: plant.id });
            previewJson.textContent = JSON.stringify(updated, null, 2);
            preview.hidden = false;
            status.textContent = `Зміни для рослини «${updated.title}» перевірено`;
        },
    });
}
//# sourceMappingURL=admin-edit-page.js.map