import { renderPlantsTable } from './admin-table.js';
import { createCard } from './card.js';
import { plants } from './data.js';
import { requireElement, todayIso } from './dom.js';
import { formDataToPlant, PARSE_MESSAGES } from './form-data.js';
import { attachValidation } from './form-timing.js';
import { showFieldError } from './form-validation.js';
import { PLANT_DEPENDENCIES, PLANT_RULES } from './validators.js';
const PLACEHOLDER = 'images/logo.svg';
const form = requireElement('#plant-form', HTMLFormElement);
const summary = requireElement('#plant-form-summary', HTMLElement);
const preview = requireElement('#preview', HTMLElement);
const previewList = requireElement('#preview-list', HTMLUListElement);
const previewJson = requireElement('#preview-json', HTMLPreElement);
const status = requireElement('#form-status', HTMLParagraphElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const tableBody = requireElement('.data-table tbody', HTMLTableSectionElement);
renderPlantsTable(tableBody, plants);
attachValidation(form, {
    rules: PLANT_RULES,
    dependencies: PLANT_DEPENDENCIES,
    getContext: () => ({ items: plants, currentId: null, today: todayIso() }),
    summary,
    onSuccess: () => {
        const result = formDataToPlant(new FormData(form), crypto.randomUUID());
        if (!result.ok) {
            showFieldError(form, result.field, PARSE_MESSAGES[result.field]);
            return;
        }
        const plant = result.plant;
        const shown = {
            ...plant,
            image: plant.image === '' ? PLACEHOLDER : plant.image,
            imageSmall: plant.imageSmall === '' ? PLACEHOLDER : plant.imageSmall,
        };
        previewList.replaceChildren(createCard(shown, template));
        previewJson.textContent = JSON.stringify(plant, null, 2);
        preview.hidden = false;
        status.textContent = `Рослину «${plant.title}» показано в попередньому перегляді`;
    },
});
//# sourceMappingURL=admin-page.js.map