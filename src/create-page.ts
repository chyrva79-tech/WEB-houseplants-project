import { REQUEST_TIMEOUT_MS } from './config.js';
import { isAbortError } from './errors.js';
import { formDataToNewPlant, PARSE_MESSAGES } from './form-data.js';
import { describeSaveError, isPending, setPending } from './form-state.js';
import { attachValidation } from './form-timing.js';
import { showFieldError } from './form-validation.js';
import { redirectTo } from './navigation.js';
import type { PlantService } from './plant-service.js';
import type { Plant } from './types/plant.js';
import { todayIso } from './dom.js';
import { PLANT_DEPENDENCIES, PLANT_RULES } from './validators.js';
 
export interface CreateElements {
  form: HTMLFormElement;
  summary: HTMLElement;
  status: HTMLElement;
}
 
export function setupCreateForm(
  elements: CreateElements,
  service: PlantService,
  getKnownPlants: () => readonly Plant[],
): void {
  const { form, summary, status } = elements;
 
  async function save(): Promise<void> {
    if (isPending(form)) {
      return;
    }
    const parsed = formDataToNewPlant(new FormData(form));
    if (!parsed.ok) {
      showFieldError(form, parsed.field, PARSE_MESSAGES[parsed.field]);
      return;
    }
    setPending(form, true);
    status.textContent = 'Збереження…';
    let redirected = false;
    try {
      const created = await service.createPlant(parsed.plant, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
      redirected = true;
      redirectTo('details.html', { id: created.id }, 'created');
    } catch (error) {
      if (!isAbortError(error)) {
        console.error(error);
      }
      status.textContent = describeSaveError(error);
    } finally {
      if (!redirected) {
        setPending(form, false);
      }
    }
  }
 
  attachValidation(form, {
    rules: PLANT_RULES,
    dependencies: PLANT_DEPENDENCIES,
    getContext: () => ({ items: getKnownPlants(), currentId: null, today: todayIso() }),
    summary,
    onSuccess: () => {
      void save();
    },
  });
}
 