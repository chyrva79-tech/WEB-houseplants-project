import { normalize } from './collection.js';
import type { NewPlant } from './types/plant.js';
import type { NewReview } from './types/review.js';
import type { GroupValidator, Rule, ValidationContext, Validator } from './types/validation.js';
 
export function valueRule(check: Validator): Rule {
  return { kind: 'value', check };
}
 
export function groupRule(check: GroupValidator): Rule {
  return { kind: 'group', check };
}
 
export function minTrimmedLength(min: number): Validator {
  return (value) => {
    const length = value.trim().length;
    return length > 0 && length < min
      ? `Введіть щонайменше ${min} символів без урахування пробілів на краях`
      : '';
  };
}
 
export function requiredTrimmed(message: string): Validator {
  return (value) => (value.trim() === '' ? message : '');
}
 
export function validateTitleUnique(value: string, context: ValidationContext): string {
  const needle = normalize(value);
  if (needle === '') {
    return '';
  }
  const duplicate = context.items.some(
    (plant) => plant.id !== context.currentId && normalize(plant.title) === needle,
  );
  return duplicate ? 'Рослина з такою назвою вже є в каталозі' : '';
}
 
export function validateNotInFuture(value: string, context: ValidationContext): string {
  return value !== '' && value > context.today ? 'Дата не може бути в майбутньому' : '';
}
 
export function validateAtLeastOne(message: string): GroupValidator {
  return (values) => (values.length === 0 ? message : '');
}
 
export function validateToxicNote(value: string, context: ValidationContext): string {
  return !context.values['petSafe'] && value.trim() === ''
    ? 'Для рослини, небезпечної для тварин, опишіть, чим саме вона шкідлива'
    : '';
}
 
export function validateAfterOwned(value: string, context: ValidationContext): string {
  const owned = context.values['ownedSince'];
  return typeof owned === 'string' && value !== '' && owned !== '' && value < owned
    ? 'Пересадка не може бути раніше, ніж рослина з’явилася'
    : '';
}
 
export const PLANT_RULES = {
  title: [valueRule(minTrimmedLength(2)), valueRule(validateTitleUnique)],
  addedAt: [valueRule(validateNotInFuture)],
  repotMonths: [groupRule(validateAtLeastOne('Оберіть щонайменше один місяць, придатний для пересадки'))],
  description: [valueRule(minTrimmedLength(10))],
  toxicNote: [valueRule(validateToxicNote)],
} satisfies Partial<Record<keyof NewPlant, readonly Rule[]>>;
 
export const PLANT_DEPENDENCIES = {
  petSafe: ['toxicNote'],
} satisfies Partial<Record<keyof NewPlant, readonly (keyof NewPlant)[]>>;
 
export const REVIEW_RULES = {
  authorName: [valueRule(minTrimmedLength(2))],
  ownedSince: [valueRule(validateNotInFuture)],
  repottedAt: [valueRule(validateNotInFuture), valueRule(validateAfterOwned)],
  rating: [groupRule(validateAtLeastOne('Оберіть оцінку рослини'))],
  comment: [valueRule(requiredTrimmed('Напишіть коментар')), valueRule(minTrimmedLength(20))],
} satisfies Partial<Record<keyof NewReview, readonly Rule[]>>;
 
export const REVIEW_DEPENDENCIES = {
  ownedSince: ['repottedAt'],
} satisfies Partial<Record<keyof NewReview, readonly (keyof NewReview)[]>>;
 