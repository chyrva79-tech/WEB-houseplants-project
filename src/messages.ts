import type { FormField } from './form-fields.js';
 
const VALIDITY_KEYS = [
  'valueMissing',
  'badInput',
  'typeMismatch',
  'patternMismatch',
  'tooShort',
  'tooLong',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
] as const;
 
type ValidityKey = (typeof VALIDITY_KEYS)[number];
 
function missing(field: FormField): string {
  if (field instanceof HTMLInputElement && field.type === 'checkbox') {
    return 'Позначте це поле';
  }
  return field instanceof HTMLSelectElement ? 'Оберіть значення зі списку' : 'Заповніть це поле';
}
 
function minLengthOf(field: FormField): number {
  return field instanceof HTMLSelectElement ? 0 : field.minLength;
}
 
function maxLengthOf(field: FormField): number {
  return field instanceof HTMLSelectElement ? 0 : field.maxLength;
}
 
function minOf(field: FormField): string {
  return field instanceof HTMLInputElement ? field.min : '';
}
 
function maxOf(field: FormField): string {
  return field instanceof HTMLInputElement ? field.max : '';
}
 
function stepOf(field: FormField): string {
  return field instanceof HTMLInputElement ? field.step : '';
}
 
const MESSAGES = {
  valueMissing: missing,
  badInput: () => 'Введіть число',
  typeMismatch: (field) => (field.type === 'email'
    ? 'Введіть адресу у форматі name@example.com'
    : 'Введіть повну адресу, що починається з https://'),
  patternMismatch: (field) => field.dataset.patternMessage ?? 'Введіть значення у вказаному форматі',
  tooShort: (field) => `Введіть щонайменше ${minLengthOf(field)} символів`,
  tooLong: (field) => `Введіть не більше ${maxLengthOf(field)} символів`,
  rangeUnderflow: (field) => (field.type === 'date'
    ? `Дата не може бути раніше ${minOf(field)}`
    : `Значення має бути не менше ${minOf(field)}`),
  rangeOverflow: (field) => (field.type === 'date'
    ? `Дата не може бути пізніше ${maxOf(field)}`
    : `Значення має бути не більше ${maxOf(field)}`),
  stepMismatch: (field) => `Введіть число з кроком ${stepOf(field)}`,
} satisfies Record<ValidityKey, (field: FormField) => string>;
 
export function getNativeMessage(field: FormField): string {
  const failed = VALIDITY_KEYS.find((key) => field.validity[key]);
  return failed === undefined ? '' : MESSAGES[failed](field);
}
 