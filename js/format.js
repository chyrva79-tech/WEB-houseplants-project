const LOCALE = 'uk-UA';
const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: 'long', timeZone: 'UTC' });
const averageFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const pluralRules = new Intl.PluralRules(LOCALE);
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
export function formatMonth(month) {
    const name = monthFormat.format(new Date(Date.UTC(2027, month - 1, 1)));
    return name.charAt(0).toUpperCase() + name.slice(1);
}
export function formatMonthValue(month) {
    return `2027-${String(month).padStart(2, '0')}`;
}
export function formatLight(light) {
    switch (light) {
        case 'bright':
            return 'яскраве';
        case 'diffused':
            return 'розсіяне';
        case 'shade':
            return 'півтінь';
        default: {
            const unreachable = light;
            return unreachable;
        }
    }
}
export function formatSeason(season) {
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
            const unreachable = season;
            return unreachable;
        }
    }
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
export function formatPageStatus(total, page, pages) {
    return `${formatResultsCount(total)}. Сторінка ${page} з ${pages}`;
}
//# sourceMappingURL=format.js.map