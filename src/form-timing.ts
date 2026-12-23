import { isFormField } from './form-fields.js';
import {
  checkAndShow,
  clearAllErrors,
  hasShownError,
  renderErrorSummary,
  toRulesMap,
  validateForm,
} from './form-validation.js';
import type { BaseContext } from './form-validation.js';
import type { Rule } from './types/validation.js';
 
const CHANGE_TYPES: readonly string[] = ['checkbox', 'radio', 'select-one'];
 
export interface ValidationOptions {
  rules: Readonly<Record<string, readonly Rule[]>>;
  dependencies?: Readonly<Record<string, readonly string[]>>;
  getContext: () => BaseContext;
  summary: HTMLElement;
  onSuccess: (form: HTMLFormElement) => void;
  onReset?: (form: HTMLFormElement) => void;
}
 
function isChangeType(type: string): boolean {
  return CHANGE_TYPES.some((item) => item === type);
}
 
export function attachValidation(form: HTMLFormElement, options: ValidationOptions): void {
  const { dependencies = {}, getContext, summary, onSuccess, onReset } = options;
  const rules = toRulesMap(options.rules);
  const dependencyMap = new Map(Object.entries(dependencies));
 
  form.noValidate = true;
 
  function recheckDependents(name: string): void {
    for (const dependent of dependencyMap.get(name) ?? []) {
      if (hasShownError(form, dependent)) {
        checkAndShow(form, dependent, rules, getContext());
      }
    }
  }
 
  form.addEventListener('input', (event) => {
    const target = event.target;
    if (!isFormField(target) || target.name === '' || isChangeType(target.type)) {
      return;
    }
    if (hasShownError(form, target.name)) {
      checkAndShow(form, target.name, rules, getContext());
    }
    recheckDependents(target.name);
  });
 
  form.addEventListener('focusout', (event) => {
    const target = event.target;
    if (!isFormField(target) || target.name === '') {
      return;
    }
    if (isChangeType(target.type) || target.type === 'submit' || target.type === 'reset') {
      return;
    }
    checkAndShow(form, target.name, rules, getContext());
  });
 
  form.addEventListener('change', (event) => {
    const target = event.target;
    if (!isFormField(target) || target.name === '' || !isChangeType(target.type)) {
      return;
    }
    checkAndShow(form, target.name, rules, getContext());
    recheckDependents(target.name);
  });
 
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(form, rules, getContext());
    renderErrorSummary(summary, errors);
    if (errors.length > 0) {
      summary.focus();
      return;
    }
    onSuccess(form);
  });
 
  form.addEventListener('reset', (event) => {
    clearAllErrors(form, summary);
    if (onReset) {
      event.preventDefault();
      onReset(form);
    }
  });
}
 