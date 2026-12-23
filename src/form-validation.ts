import { getFields, getFieldsByName } from './form-fields.js';
import type { FormField } from './form-fields.js';
import { readTexts } from './form-values.js';
import { getNativeMessage } from './messages.js';
import type { FormValues, Rule, ValidationContext } from './types/validation.js';
 
export type RulesMap = ReadonlyMap<string, readonly Rule[]>;
 
export type BaseContext = Omit<ValidationContext, 'values'>;
 
export interface FieldError {
  name: string;
  id: string;
  label: string;
  message: string;
}
 
export function toRulesMap(rules: Readonly<Record<string, readonly Rule[]>>): RulesMap {
  return new Map(Object.entries(rules));
}
 
function getRules(rules: RulesMap, name: string): readonly Rule[] {
  return rules.get(name) ?? [];
}
 
function isGroup(controls: readonly FormField[]): boolean {
  const [first] = controls;
  return controls.length > 1 || (first instanceof HTMLInputElement && first.type === 'radio');
}
 
export function readValues(form: HTMLFormElement): FormValues {
  const data = new FormData(form);
  const values: Record<string, string | boolean | readonly string[]> = {};
  for (const element of getFields(form)) {
    if (element.name === '' || (element instanceof HTMLInputElement && (element.type === 'submit' || element.type === 'reset'))) {
      continue;
    }
    if (isGroup(getFieldsByName(form, element.name))) {
      values[element.name] = readTexts(data, element.name);
    } else if (element instanceof HTMLInputElement && element.type === 'checkbox') {
      values[element.name] = element.checked;
    } else {
      values[element.name] = element.value;
    }
  }
  return values;
}
 
function fieldValue(field: FormField): string {
  if (field instanceof HTMLInputElement && field.type === 'checkbox') {
    return field.checked ? field.value : '';
  }
  return field.value;
}
 
export function validateField(field: FormField, rules: RulesMap, context: ValidationContext): string {
  field.setCustomValidity('');
  const nativeMessage = getNativeMessage(field);
  if (nativeMessage !== '') {
    return nativeMessage;
  }
  const value = fieldValue(field);
  for (const rule of getRules(rules, field.name)) {
    if (rule.kind !== 'value') {
      continue;
    }
    const message = rule.check(value, context);
    if (message !== '') {
      field.setCustomValidity(message);
      return message;
    }
  }
  return '';
}
 
function readGroupValues(values: FormValues, name: string): readonly string[] {
  const value = values[name];
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}
 
function validateGroup(
  controls: readonly FormField[],
  values: FormValues,
  rules: RulesMap,
  context: ValidationContext,
): string {
  for (const control of controls) {
    control.setCustomValidity('');
  }
  const [first] = controls;
  if (first === undefined) {
    return '';
  }
  const groupValues = readGroupValues(values, first.name);
  for (const rule of getRules(rules, first.name)) {
    if (rule.kind !== 'group') {
      continue;
    }
    const message = rule.check(groupValues, context);
    if (message !== '') {
      first.setCustomValidity(message);
      return message;
    }
  }
  return '';
}
 
export function validateControl(
  form: HTMLFormElement,
  name: string,
  rules: RulesMap,
  baseContext: BaseContext,
): string {
  const controls = getFieldsByName(form, name);
  const [first] = controls;
  if (first === undefined) {
    return '';
  }
  const values = readValues(form);
  const context: ValidationContext = { ...baseContext, values };
  return isGroup(controls)
    ? validateGroup(controls, values, rules, context)
    : validateField(first, rules, context);
}
 
function errorElement(name: string): HTMLElement | null {
  return document.getElementById(`${name}-error`);
}
 
export function showFieldError(form: HTMLFormElement, name: string, message: string): void {
  const element = errorElement(name);
  if (element === null) {
    return;
  }
  element.textContent = message;
  for (const control of getFieldsByName(form, name)) {
    control.setAttribute('aria-invalid', 'true');
  }
}
 
export function clearFieldError(form: HTMLFormElement, name: string): void {
  const element = errorElement(name);
  if (element === null) {
    return;
  }
  element.textContent = '';
  for (const control of getFieldsByName(form, name)) {
    control.removeAttribute('aria-invalid');
  }
}
 
export function hasShownError(form: HTMLFormElement, name: string): boolean {
  const [first] = getFieldsByName(form, name);
  return first?.getAttribute('aria-invalid') === 'true';
}
 
export function checkAndShow(
  form: HTMLFormElement,
  name: string,
  rules: RulesMap,
  context: BaseContext,
): string {
  const message = validateControl(form, name, rules, context);
  if (message === '') {
    clearFieldError(form, name);
  } else {
    showFieldError(form, name, message);
  }
  return message;
}
 
export function validatableNames(form: HTMLFormElement): string[] {
  const names = getFields(form).map((field) => field.name).filter((name) => name !== '');
  return [...new Set(names)].filter((name) => errorElement(name) !== null);
}
 
function labelOf(form: HTMLFormElement, control: FormField): string {
  const isGroupControl = control instanceof HTMLInputElement
    && (control.type === 'radio' || (control.type === 'checkbox' && getFieldsByName(form, control.name).length > 1));
  if (isGroupControl) {
    const legend = control.closest('fieldset')?.querySelector('legend');
    return legend?.textContent?.trim() ?? control.name;
  }
  const label = form.querySelector(`label[for="${control.id}"]`) ?? control.closest('label');
  return label?.textContent?.trim().replace(/\s+/g, ' ') ?? control.name;
}
 
export function validateForm(form: HTMLFormElement, rules: RulesMap, context: BaseContext): FieldError[] {
  const errors: FieldError[] = [];
  for (const name of validatableNames(form)) {
    const [control] = getFieldsByName(form, name);
    if (control === undefined) {
      continue;
    }
    const message = checkAndShow(form, name, rules, context);
    if (message !== '') {
      errors.push({ name, id: control.id, label: labelOf(form, control), message });
    }
  }
  return errors;
}
 
export function renderErrorSummary(summary: HTMLElement, errors: readonly FieldError[]): void {
  if (errors.length === 0) {
    summary.hidden = true;
    summary.replaceChildren();
    return;
  }
  const title = document.createElement('h2');
  title.className = 'error-summary__title';
  title.textContent = `У формі є помилки: ${errors.length}`;
  const list = document.createElement('ul');
  list.className = 'error-summary__list';
  for (const error of errors) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${error.id}`;
    link.textContent = `${error.label}: ${error.message}`;
    item.append(link);
    list.append(item);
  }
  summary.replaceChildren(title, list);
  summary.hidden = false;
}
 
export function clearAllErrors(form: HTMLFormElement, summary: HTMLElement): void {
  for (const name of validatableNames(form)) {
    for (const control of getFieldsByName(form, name)) {
      control.setCustomValidity('');
    }
    clearFieldError(form, name);
  }
  renderErrorSummary(summary, []);
}
 