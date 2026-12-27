import { createNotFoundMessage, todayIso } from './dom.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { isAbortError, NotFoundError } from './errors.js';
import { fillForm, formDataToNewPlant, PARSE_MESSAGES } from './form-data.js';
import { describeSaveError, isPending, setPending } from './form-state.js';
import { attachValidation } from './form-timing.js';
import { showFieldError } from './form-validation.js';
import { diffItem, isEmptyPatch, mergeWithOriginal } from './item-diff.js';
import { describeError } from './load-state.js';
import { redirectTo } from './navigation.js';
import { retry } from './retry.js';
import { RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS } from './config.js';
import { withTimeout } from './latest-request.js';
import { PLANT_DEPENDENCIES, PLANT_RULES } from './validators.js';
export function setupEditPage(elements, service, id, getKnownPlants) {
    const { form, summary, status, intro, crumb, loadError, loadErrorText, loadRetry } = elements;
    const { deleteButton, dialog, dialogText } = elements;
    const controller = new AbortController();
    window.addEventListener('pagehide', () => controller.abort());
    let original = null;
    let validationAttached = false;
    function showNotFound() {
        form.hidden = true;
        loadError.hidden = true;
        crumb.textContent = 'Рослину не знайдено';
        const message = createNotFoundMessage('Рослину не знайдено.');
        const link = document.createElement('a');
        link.href = 'admin.html';
        link.textContent = 'Повернутися до списку рослин';
        message.append(' ', link);
        intro.replaceWith(message);
        status.textContent = '';
    }
    function show(plant) {
        original = plant;
        fillForm(form, plant, document.baseURI);
        crumb.textContent = `Редагування: ${plant.title}`;
        document.title = `Редагування: ${plant.title} – Зелений дім`;
        dialogText.textContent = `Рослину «${plant.title}» буде видалено з каталогу без можливості відновлення.`;
    }
    async function save() {
        if (original === null || isPending(form)) {
            return;
        }
        const parsed = formDataToNewPlant(new FormData(form));
        if (!parsed.ok) {
            showFieldError(form, parsed.field, PARSE_MESSAGES[parsed.field]);
            return;
        }
        const current = original;
        const patch = diffItem(current, mergeWithOriginal(current, parsed.plant, document.baseURI));
        if (isEmptyPatch(patch)) {
            status.textContent = 'Змін немає';
            return;
        }
        setPending(form, true);
        status.textContent = 'Збереження…';
        try {
            const updated = await service.updatePlant(current.id, patch, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
            show(updated);
            status.textContent = 'Зміни збережено';
        }
        catch (error) {
            if (error instanceof NotFoundError) {
                showNotFound();
                return;
            }
            if (!isAbortError(error)) {
                console.error(error);
            }
            status.textContent = describeSaveError(error);
        }
        finally {
            setPending(form, false);
        }
    }
    async function remove() {
        if (original === null || isPending(form)) {
            return;
        }
        setPending(form, true);
        status.textContent = 'Видалення…';
        let redirected = false;
        try {
            await service.deletePlant(original.id, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
            redirected = true;
            redirectTo('index.html', {}, 'deleted');
        }
        catch (error) {
            if (error instanceof NotFoundError) {
                showNotFound();
                return;
            }
            if (!isAbortError(error)) {
                console.error(error);
            }
            status.textContent = describeSaveError(error);
        }
        finally {
            if (!redirected) {
                setPending(form, false);
            }
        }
    }
    function attach() {
        if (validationAttached) {
            return;
        }
        validationAttached = true;
        attachValidation(form, {
            rules: PLANT_RULES,
            dependencies: PLANT_DEPENDENCIES,
            getContext: () => ({
                items: getKnownPlants(),
                currentId: original?.id ?? null,
                today: todayIso(),
            }),
            summary,
            onReset: () => {
                if (original !== null) {
                    fillForm(form, original, document.baseURI);
                    status.textContent = 'Поля повернуто до збережених значень';
                }
            },
            onSuccess: () => {
                void save();
            },
        });
    }
    async function load() {
        if (id === null) {
            showNotFound();
            return;
        }
        loadError.hidden = true;
        status.textContent = 'Завантаження…';
        try {
            const plant = await retry(() => service.getPlant(id, withTimeout(controller.signal, REQUEST_TIMEOUT_MS)), { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS, signal: controller.signal });
            show(plant);
            form.hidden = false;
            status.textContent = '';
            attach();
        }
        catch (error) {
            if (isAbortError(error) && controller.signal.aborted) {
                return;
            }
            if (error instanceof NotFoundError) {
                showNotFound();
                return;
            }
            console.error(error);
            status.textContent = '';
            const info = describeError(error);
            loadErrorText.textContent = info.message;
            loadRetry.hidden = !info.canRetry;
            loadError.hidden = false;
        }
    }
    deleteButton.addEventListener('click', () => {
        if (!isPending(form)) {
            dialog.returnValue = '';
            dialog.showModal();
        }
    });
    dialog.addEventListener('close', () => {
        if (dialog.returnValue === 'confirm') {
            void remove();
        }
    });
    loadRetry.addEventListener('click', () => {
        void load();
    });
    form.hidden = true;
    void load();
}
//# sourceMappingURL=edit-page.js.map