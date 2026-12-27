import { renderPlantsTable } from './admin-table.js';
import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS, readDataSource } from './config.js';
import { setupCreateForm } from './create-page.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import { retry } from './retry.js';
import type { Plant } from './types/plant.js';
 
const form = requireElement('#plant-form', HTMLFormElement);
const summary = requireElement('#plant-form-summary', HTMLElement);
const status = requireElement('#form-status', HTMLParagraphElement);
const tableBody = requireElement('.data-table tbody', HTMLTableSectionElement);
const tableStatus = requireElement('#plants-status', HTMLParagraphElement);
const tableError = requireElement('#plants-error', HTMLElement);
const tableErrorText = requireElement('#plants-error-text', HTMLParagraphElement);
const tableRetry = requireElement('#plants-retry', HTMLButtonElement);
 
const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);
const controller = new AbortController();
window.addEventListener('pagehide', () => controller.abort());
 
let known: readonly Plant[] = [];
 
async function loadTable(): Promise<void> {
  tableError.hidden = true;
  tableStatus.textContent = 'Завантаження списку…';
  try {
    known = await retry(
      () => service.getPlants(withTimeout(controller.signal, REQUEST_TIMEOUT_MS)),
      { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS, signal: controller.signal },
    );
    renderPlantsTable(tableBody, known);
    tableStatus.textContent = `Рослин у каталозі: ${known.length}`;
  } catch (error) {
    if (isAbortError(error) && controller.signal.aborted) {
      return;
    }
    console.error(error);
    tableBody.replaceChildren();
    tableStatus.textContent = '';
    const info = describeError(error);
    tableErrorText.textContent = info.message;
    tableRetry.hidden = !info.canRetry;
    tableError.hidden = false;
  }
}
 
tableRetry.addEventListener('click', () => {
  void loadTable();
});
 
setupCreateForm({ form, summary, status }, service, () => known);
void loadTable();
 