// власні правила: чисті функції (value, context) → текст помилки або порожній рядок
// поточна дата приходить у context.today, тому функції не викликають new Date()
import { normalize } from './collection.js';
// довжина після trim: minlength рахує пробіли й не перевіряє значення, встановлені скриптом
export function minTrimmedLength(min) {
    return (value) => {
        const length = String(value).trim().length;
        return length > 0 && length < min
            ? `Введіть щонайменше ${min} символів без урахування пробілів на краях`
            : '';
    };
}
export function requiredTrimmed(message) {
    return (value) => (String(value).trim() === '' ? message : '');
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
// група прапорців або перемикачів: value – масив позначених значень
export function validateAtLeastOne(message) {
    return (values) => (values.length === 0 ? message : '');
}
// залежність: для небезпечної рослини потрібне пояснення
export function validateToxicNote(value, context) {
    return !context.values.petSafe && String(value).trim() === ''
        ? 'Для рослини, небезпечної для тварин, опишіть, чим саме вона шкідлива'
        : '';
}
// залежність: пересадка не може бути раніше, ніж рослина з'явилася
export function validateAfterOwned(value, context) {
    const owned = context.values.ownedSince;
    return value !== '' && owned !== '' && value < owned
        ? 'Пересадка не може бути раніше, ніж рослина з’явилася'
        : '';
}
// правила за атрибутами name полів форми адміністратора
export const PLANT_RULES = {
    title: [minTrimmedLength(2), validateTitleUnique],
    addedAt: [validateNotInFuture],
    repotMonths: [validateAtLeastOne('Оберіть щонайменше один місяць, придатний для пересадки')],
    description: [minTrimmedLength(10)],
    toxicNote: [validateToxicNote],
};
// поле → поля, які треба перевірити повторно після його зміни
export const PLANT_DEPENDENCIES = { petSafe: ['toxicNote'] };
export const REVIEW_RULES = {
    authorName: [minTrimmedLength(2)],
    ownedSince: [validateNotInFuture],
    repottedAt: [validateNotInFuture, validateAfterOwned],
    rating: [validateAtLeastOne('Оберіть оцінку рослини')],
    comment: [requiredTrimmed('Напишіть коментар'), minTrimmedLength(20)],
};
export const REVIEW_DEPENDENCIES = { ownedSince: ['repottedAt'] };
//# sourceMappingURL=validators.js.map