// точка входу сторінки додавання рослини
import { plants } from './data.js';
import { requireElement, todayIso } from './dom.js';
import { PLANT_DEPENDENCIES, PLANT_RULES } from './validators.js';
import { attachValidation } from './form-timing.js';
import { formDataToPlant } from './form-data.js';
import { createCard } from './card.js';
import { renderPlantsTable } from './admin-table.js';
const PLACEHOLDER = 'images/logo.svg';
const form = requireElement('#plant-form');
const summary = requireElement('#plant-form-summary');
const preview = requireElement('#preview');
const previewList = requireElement('#preview-list');
const previewJson = requireElement('#preview-json');
const status = requireElement('#form-status');
const template = requireElement('#card-template');
const tableBody = requireElement('.data-table tbody');
renderPlantsTable(tableBody, plants);
attachValidation(form, {
    rules: PLANT_RULES,
    dependencies: PLANT_DEPENDENCIES,
    getContext: () => ({ items: plants, currentId: null, today: todayIso() }),
    summary,
    onSuccess: () => {
        const plant = formDataToPlant(new FormData(form), { id: crypto.randomUUID() });
        const shown = {
            ...plant,
            image: plant.image ?? PLACEHOLDER,
            imageSmall: plant.imageSmall ?? PLACEHOLDER,
        };
        previewList.replaceChildren(createCard(shown, template));
        previewJson.textContent = JSON.stringify(plant, null, 2);
        preview.hidden = false;
        status.textContent = `Рослину «${plant.title}» показано в попередньому перегляді`;
    },
});
//# sourceMappingURL=admin-page.js.map