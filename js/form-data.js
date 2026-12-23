// перетворення даних форми на об'єкт моделі й заповнення форми з об'єкта
export function normalizeText(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
}
function textOrNull(value) {
    const text = normalizeText(value);
    return text === '' ? null : text;
}
function numberOrNull(value) {
    const text = normalizeText(value);
    return text === '' ? null : Number(text);
}
// FormData → об'єкт за словником полів з docs/model.md
export function formDataToPlant(formData, { id }) {
    const repotMonths = formData.getAll('repotMonths').map(Number);
    const petSafe = formData.has('petSafe');
    return {
        id,
        title: normalizeText(formData.get('title')),
        fullTitle: normalizeText(formData.get('title')),
        plantCode: normalizeText(formData.get('plantCode')),
        light: normalizeText(formData.get('light')),
        watering: numberOrNull(formData.get('waterDays')),
        maxHeight: numberOrNull(formData.get('maxHeight')),
        addedAt: normalizeText(formData.get('addedAt')),
        repotMonths,
        repotMonth: repotMonths[0] ?? null,
        petSafe,
        toxicNote: petSafe ? null : textOrNull(formData.get('toxicNote')),
        image: textOrNull(formData.get('image')),
        imageSmall: textOrNull(formData.get('image')),
        imageAlt: normalizeText(formData.get('title')),
        summary: normalizeText(formData.get('description')),
        description: normalizeText(formData.get('description')),
        care: [],
    };
}
export function formDataToReview(formData) {
    return {
        authorName: textOrNull(formData.get('authorName')),
        email: normalizeText(formData.get('email')),
        phone: textOrNull(formData.get('phone')),
        ownedSince: normalizeText(formData.get('ownedSince')),
        repottedAt: normalizeText(formData.get('repottedAt')),
        rating: numberOrNull(formData.get('rating')),
        careDifficulty: numberOrNull(formData.get('careDifficulty')),
        comment: normalizeText(formData.get('comment')),
        agree: formData.has('agree'),
    };
}
// встановлює властивості полів, а не атрибути
// відносний шлях до фото перетворюється на повну адресу, бо поле має type="url"
export function fillForm(form, plant, baseHref) {
    const months = plant.repotMonths ?? [plant.repotMonth];
    form.elements.namedItem('id').value = plant.id;
    form.elements.title.value = plant.title;
    form.elements.plantCode.value = plant.plantCode ?? '';
    form.elements.light.value = plant.light;
    form.elements.waterDays.value = String(plant.watering);
    form.elements.maxHeight.value = String(plant.maxHeight);
    form.elements.addedAt.value = plant.addedAt ?? '';
    form.elements.image.value = plant.image ? new URL(plant.image, baseHref).href : '';
    form.elements.description.value = plant.description;
    form.elements.petSafe.checked = plant.petSafe;
    form.elements.toxicNote.value = plant.toxicNote ?? '';
    for (const box of form.querySelectorAll('input[name="repotMonths"]')) {
        box.checked = months.includes(Number(box.value));
    }
}
//# sourceMappingURL=form-data.js.map