import { lookupPlant } from './collection.js';
import { plants } from './data.js';
import { createNotFoundMessage, readIdParam, requireElement, todayIso } from './dom.js';
import { fillForm, formDataToPlant, PARSE_MESSAGES } from './form-data.js';
import { attachValidation } from './form-timing.js';
import { showFieldError } from './form-validation.js';
import { PLANT_DEPENDENCIES, PLANT_RULES } from './validators.js';
const form = requireElement('#edit-form', HTMLFormElement);
const summary = requireElement('#plant-form-summary', HTMLElement);
const intro = requireElement('.admin-edit__intro', HTMLParagraphElement);
const crumb = requireElement('.breadcrumbs__link[aria-current="page"]', HTMLAnchorElement);
const status = requireElement('#form-status', HTMLParagraphElement);
const preview = requireElement('#preview', HTMLElement);
const previewJson = requireElement('#preview-json', HTMLPreElement);
const result = lookupPlant(plants, readIdParam(window.location.search));
switch (result.status) {
    case 'not-found':
        form.hidden = true;
        crumb.textContent = 'Рослину не знайдено';
        intro.replaceWith(createNotFoundMessage('Такої рослини немає в каталозі. Поверніться до списку й оберіть рослину для редагування.'));
        break;
    case 'found': {
        const plant = result.item;
        fillForm(form, plant, document.baseURI);
        crumb.textContent = `Редагування: ${plant.title}`;
        document.title = `Редагування: ${plant.title} – Зелений дім`;
        attachValidation(form, {
            rules: PLANT_RULES,
            dependencies: PLANT_DEPENDENCIES,
            getContext: () => ({ items: plants, currentId: plant.id, today: todayIso() }),
            summary,
            onReset: () => {
                fillForm(form, plant, document.baseURI);
                status.textContent = 'Поля повернуто до збережених значень';
                preview.hidden = true;
            },
            onSuccess: () => {
                const parsed = formDataToPlant(new FormData(form), plant.id);
                if (!parsed.ok) {
                    showFieldError(form, parsed.field, PARSE_MESSAGES[parsed.field]);
                    return;
                }
                previewJson.textContent = JSON.stringify(parsed.plant, null, 2);
                preview.hidden = false;
                status.textContent = `Зміни для рослини «${parsed.plant.title}» перевірено`;
            },
        });
        break;
    }
    default: {
        const unreachable = result;
        throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
}
//# sourceMappingURL=admin-edit-page.js.map