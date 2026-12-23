export function isFormField(value) {
    return value instanceof HTMLInputElement
        || value instanceof HTMLSelectElement
        || value instanceof HTMLTextAreaElement;
}
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
export function getFieldsByName(form, name) {
    const control = form.elements.namedItem(name);
    if (control === null) {
        return [];
    }
    const nodes = control instanceof RadioNodeList ? Array.from(control) : [control];
    return nodes.filter(isFormField);
}
export function requireField(form, name) {
    const [field] = getFieldsByName(form, name);
    if (field === undefined) {
        throw new Error(`У формі немає поля ${name}`);
    }
    return field;
}
export function requireInput(form, name) {
    const field = requireField(form, name);
    if (!(field instanceof HTMLInputElement)) {
        throw new Error(`Поле ${name} не є елементом input`);
    }
    return field;
}
//# sourceMappingURL=form-fields.js.map