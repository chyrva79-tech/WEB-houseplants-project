// чисті функції форматування: беруть значення з параметрів, повертають рядок і не торкаються DOM
const LOCALE = 'uk-UA';
const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: 'long', timeZone: 'UTC' });
const averageFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const pluralRules = new Intl.PluralRules(LOCALE);
const LIGHT_LABELS = {
    bright: 'яскраве',
    diffused: 'розсіяне',
    shade: 'півтінь',
};
export const PLANT_FORMS = {
    one: 'рослина',
    few: 'рослини',
    many: 'рослин',
    other: 'рослини',
};
export const DAY_FORMS = {
    one: 'день',
    few: 'дні',
    many: 'днів',
    other: 'дня',
};
export function pluralize(count, forms) {
    return forms[pluralRules.select(count)];
}
// 4 → «Квітень»: назву місяця дає Intl, власного масиву не потрібно
export function formatMonth(month) {
    const name = monthFormat.format(new Date(Date.UTC(2027, month - 1, 1)));
    return name.charAt(0).toUpperCase() + name.slice(1);
}
// 4 → «2027-04» для атрибута datetime
export function formatMonthValue(month) {
    return `2027-${String(month).padStart(2, '0')}`;
}
export function formatLight(light) {
    return LIGHT_LABELS[light] ?? light;
}
export function formatDays(days) {
    return `${days} ${pluralize(days, DAY_FORMS)}`;
}
export function formatHeight(centimeters) {
    return `${centimeters} см`;
}
export function formatPetSafe(petSafe) {
    return petSafe ? 'так' : 'ні';
}
export function formatFavoritesCount(count) {
    return `У вибраному ${count} ${pluralize(count, PLANT_FORMS)}`;
}
// адреса сторінки деталей: значення кодує searchParams, а не склеювання рядків
export function buildDetailsUrl(id, baseHref) {
    const url = new URL('details.html', baseHref);
    url.searchParams.set('id', id);
    return url.href;
}
export function formatAverageDays(days) {
    return `${averageFormat.format(days)} дн.`;
}
export function formatResultsCount(count) {
    return `Знайдено ${count} ${pluralize(count, PLANT_FORMS)}`;
}
//# sourceMappingURL=format.js.map