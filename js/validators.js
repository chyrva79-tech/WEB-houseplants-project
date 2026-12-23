import { normalize } from './collection.js';
export function valueRule(check) {
    return { kind: 'value', check };
}
export function groupRule(check) {
    return { kind: 'group', check };
}
export function minTrimmedLength(min) {
    return (value) => {
        const length = value.trim().length;
        return length > 0 && length < min
            ? `Введіть щонайменше ${min} символів без урахування пробілів на краях`
            : '';
    };
}
export function requiredTrimmed(message) {
    return (value) => (value.trim() === '' ? message : '');
}
export function validateTitleUnique(value, context) {
    const needle = normalize(value);
    if (needle === '') {
        return '';
    }
    const duplicate = context.items.some((plant) => plant.id !== context.currentId && normalize(plant.title) === needle);
    return duplicate ? 'Рослина з такою назвою вже є в каталозі' : '';
}
export function validateNotInFuture(value, context) {
    return value !== '' && value > context.today ? 'Дата не може бути в майбутньому' : '';
}
export function validateAtLeastOne(message) {
    return (values) => (values.length === 0 ? message : '');
}
export function validateToxicNote(value, context) {
    return !context.values['petSafe'] && value.trim() === ''
        ? 'Для рослини, небезпечної для тварин, опишіть, чим саме вона шкідлива'
        : '';
}
export function validateAfterOwned(value, context) {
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
};
export const PLANT_DEPENDENCIES = {
    petSafe: ['toxicNote'],
};
export const REVIEW_RULES = {
    authorName: [valueRule(minTrimmedLength(2))],
    ownedSince: [valueRule(validateNotInFuture)],
    repottedAt: [valueRule(validateNotInFuture), valueRule(validateAfterOwned)],
    rating: [groupRule(validateAtLeastOne('Оберіть оцінку рослини'))],
    comment: [valueRule(requiredTrimmed('Напишіть коментар')), valueRule(minTrimmedLength(20))],
};
export const REVIEW_DEPENDENCIES = {
    ownedSince: ['repottedAt'],
};
//# sourceMappingURL=validators.js.map