import { formatLight } from './format.js';
import { getFieldsByName, requireField, requireInput } from './form-fields.js';
import { normalizeText, parseOptionalNumber, readText, readTexts, textOrNull } from './form-values.js';
import { isLightLevel, isMonth } from './guards.js';
export const PARSE_MESSAGES = {
    title: 'Вкажіть назву рослини',
    light: 'Оберіть вимоги до світла',
    waterDays: 'Вкажіть, як часто поливати',
    maxHeight: 'Вкажіть максимальну висоту',
    repotMonths: 'Оберіть щонайменше один місяць, придатний для пересадки',
};
function buildCare(watering, light) {
    const entry = { watering, light, lightText: formatLight(light) };
    return {
        spring: { ...entry },
        summer: { ...entry },
        autumn: { ...entry },
        winter: { ...entry },
    };
}
function readMonths(data) {
    const months = readTexts(data, 'repotMonths').map((value) => Number(value));
    return months.length > 0 && months.every(isMonth) ? months : null;
}
export function formDataToNewPlant(data) {
    const title = normalizeText(readText(data, 'title'));
    if (title === '') {
        return { ok: false, field: 'title' };
    }
    const light = normalizeText(readText(data, 'light'));
    if (!isLightLevel(light)) {
        return { ok: false, field: 'light' };
    }
    const watering = parseOptionalNumber(readText(data, 'waterDays'));
    if (watering === null) {
        return { ok: false, field: 'waterDays' };
    }
    const maxHeight = parseOptionalNumber(readText(data, 'maxHeight'));
    if (maxHeight === null) {
        return { ok: false, field: 'maxHeight' };
    }
    const repotMonths = readMonths(data);
    if (repotMonths === null) {
        return { ok: false, field: 'repotMonths' };
    }
    const [repotMonth] = repotMonths;
    if (repotMonth === undefined) {
        return { ok: false, field: 'repotMonths' };
    }
    const petSafe = data.has('petSafe');
    const description = normalizeText(readText(data, 'description'));
    const image = textOrNull(readText(data, 'image')) ?? '';
    return {
        ok: true,
        plant: {
            title,
            fullTitle: title,
            plantCode: normalizeText(readText(data, 'plantCode')),
            light,
            watering,
            maxHeight,
            addedAt: normalizeText(readText(data, 'addedAt')),
            repotMonths,
            repotMonth,
            petSafe,
            toxicNote: petSafe ? null : textOrNull(readText(data, 'toxicNote')),
            image,
            imageSmall: image,
            imageAlt: title,
            summary: description,
            description,
            careBySeason: buildCare(watering, light),
        },
    };
}
export function formDataToPlant(data, id) {
    const parsed = formDataToNewPlant(data);
    return parsed.ok ? { ok: true, plant: { ...parsed.plant, id } } : parsed;
}
export function formDataToReview(data, careDifficulty) {
    return {
        authorName: textOrNull(readText(data, 'authorName')),
        email: normalizeText(readText(data, 'email')),
        phone: textOrNull(readText(data, 'phone')),
        ownedSince: normalizeText(readText(data, 'ownedSince')),
        repottedAt: normalizeText(readText(data, 'repottedAt')),
        rating: parseOptionalNumber(readText(data, 'rating')),
        careDifficulty,
        comment: normalizeText(readText(data, 'comment')),
        agree: data.has('agree'),
    };
}
export function fillForm(form, plant, baseHref) {
    requireInput(form, 'id').value = plant.id;
    requireField(form, 'title').value = plant.title;
    requireField(form, 'plantCode').value = plant.plantCode;
    requireField(form, 'light').value = plant.light;
    requireField(form, 'waterDays').value = String(plant.watering);
    requireField(form, 'maxHeight').value = String(plant.maxHeight);
    requireField(form, 'addedAt').value = plant.addedAt;
    requireField(form, 'image').value = plant.image === '' ? '' : new URL(plant.image, baseHref).href;
    requireField(form, 'description').value = plant.description;
    requireInput(form, 'petSafe').checked = plant.petSafe;
    requireField(form, 'toxicNote').value = plant.toxicNote ?? '';
    for (const box of getFieldsByName(form, 'repotMonths')) {
        if (box instanceof HTMLInputElement) {
            box.checked = plant.repotMonths.includes(Number(box.value));
        }
    }
}
//# sourceMappingURL=form-data.js.map