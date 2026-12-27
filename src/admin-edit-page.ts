import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { readIdParam, requireElement } from './dom.js';
import { setupEditPage } from './edit-page.js';
import type { Plant } from './types/plant.js';
 
const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);
 
let known: readonly Plant[] = [];
 
void service.getPlants(AbortSignal.timeout(REQUEST_TIMEOUT_MS)).then(
  (plants) => {
    known = plants;
  },
  () => {
    known = [];
  },
);
 
setupEditPage(
  {
    form: requireElement('#edit-form', HTMLFormElement),
    summary: requireElement('#plant-form-summary', HTMLElement),
    status: requireElement('#form-status', HTMLParagraphElement),
    intro: requireElement('.admin-edit__intro', HTMLParagraphElement),
    crumb: requireElement('.breadcrumbs__link[aria-current="page"]', HTMLAnchorElement),
    loadError: requireElement('#load-error', HTMLElement),
    loadErrorText: requireElement('#load-error-text', HTMLParagraphElement),
    loadRetry: requireElement('#load-retry', HTMLButtonElement),
    deleteButton: requireElement('#delete-button', HTMLButtonElement),
    dialog: requireElement('#delete-dialog', HTMLDialogElement),
    dialogText: requireElement('#delete-dialog-text', HTMLParagraphElement),
  },
  service,
  readIdParam(window.location.search),
  () => known,
);
 