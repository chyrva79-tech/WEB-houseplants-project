export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function readTexts(data, name) {
    const values = [];
    for (const value of data.getAll(name)) {
        if (typeof value === 'string') {
            values.push(value);
        }
    }
    return values;
}
export function normalizeText(value) {
    return value.trim().replace(/\s+/g, ' ');
}
export function textOrNull(value) {
    const text = normalizeText(value);
    return text === '' ? null : text;
}
export function parseOptionalNumber(value) {
    const text = value.trim();
    if (text === '') {
        return null;
    }
    const number = Number(text);
    return Number.isFinite(number) ? number : null;
}
//# sourceMappingURL=form-values.js.map