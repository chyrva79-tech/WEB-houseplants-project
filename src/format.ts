import type { LightLevel, Season } from './types/plant.js';
 
const LOCALE = 'uk-UA';
 
const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: 'long', timeZone: 'UTC' });
const averageFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const pluralRules = new Intl.PluralRules(LOCALE);
 
export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}
 
export const PLANT_FORMS: PluralForms = {
  one: 'рослина',
  few: 'рослини',
  many: 'рослин',
  other: 'рослини',
};
 
export const DAY_FORMS: PluralForms = {
  one: 'день',
  few: 'дні',
  many: 'днів',
  other: 'дня',
};
 
export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
    case 'few':
    case 'many':
      return forms[rule];
    default:
      return forms.other;
  }
}
 
export function formatMonth(month: number): string {
  const name = monthFormat.format(new Date(Date.UTC(2027, month - 1, 1)));
  return name.charAt(0).toUpperCase() + name.slice(1);
}
 
export function formatMonthValue(month: number): string {
  return `2027-${String(month).padStart(2, '0')}`;
}
 
export function formatLight(light: LightLevel): string {
  switch (light) {
    case 'bright':
      return 'яскраве';
    case 'diffused':
      return 'розсіяне';
    case 'shade':
      return 'півтінь';
    default: {
      const unreachable: never = light;
      return unreachable;
    }
  }
}
 
export function formatSeason(season: Season): string {
  switch (season) {
    case 'spring':
      return 'Весна';
    case 'summer':
      return 'Літо';
    case 'autumn':
      return 'Осінь';
    case 'winter':
      return 'Зима';
    default: {
      const unreachable: never = season;
      return unreachable;
    }
  }
}
 
export function formatDays(days: number): string {
  return `${days} ${pluralize(days, DAY_FORMS)}`;
}
 
export function formatHeight(centimeters: number): string {
  return `${centimeters} см`;
}
 
export function formatPetSafe(petSafe: boolean): string {
  return petSafe ? 'так' : 'ні';
}
 
export function formatFavoritesCount(count: number): string {
  return `У вибраному ${count} ${pluralize(count, PLANT_FORMS)}`;
}
 
export function buildDetailsUrl(id: string, baseHref: string): string {
  const url = new URL('details.html', baseHref);
  url.searchParams.set('id', id);
  return url.href;
}
 
export function formatAverageDays(days: number): string {
  return `${averageFormat.format(days)} дн.`;
}
 
export function formatResultsCount(count: number): string {
  return `Знайдено ${count} ${pluralize(count, PLANT_FORMS)}`;
}
 
export function formatPageStatus(total: number, page: number, pages: number): string {
  return `${formatResultsCount(total)}. Сторінка ${page} з ${pages}`;
}
 