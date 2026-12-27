export const EDITABLE_FIELDS = [
    'title',
    'plantCode',
    'light',
    'watering',
    'maxHeight',
    'addedAt',
    'repotMonth',
    'repotMonths',
    'petSafe',
    'toxicNote',
    'image',
    'imageSmall',
    'description',
];
function isSameValue(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}
function copyField(patch, source, key) {
    patch[key] = source[key];
}
export function mergeWithOriginal(original, parsed, baseHref) {
    const absoluteImage = original.image === '' ? '' : new URL(original.image, baseHref).href;
    const imageChanged = parsed.image !== absoluteImage;
    const repotMonth = parsed.repotMonths.includes(original.repotMonth)
        ? original.repotMonth
        : parsed.repotMonth;
    return {
        ...parsed,
        repotMonth,
        fullTitle: original.fullTitle,
        summary: original.summary,
        imageAlt: original.imageAlt,
        careBySeason: original.careBySeason,
        image: imageChanged ? parsed.image : original.image,
        imageSmall: imageChanged ? parsed.imageSmall : original.imageSmall,
    };
}
export function diffItem(original, edited) {
    const patch = {};
    for (const key of EDITABLE_FIELDS) {
        if (!isSameValue(original[key], edited[key])) {
            copyField(patch, edited, key);
        }
    }
    return patch;
}
export function isEmptyPatch(patch) {
    return Object.keys(patch).length === 0;
}
//# sourceMappingURL=item-diff.js.map