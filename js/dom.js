export function requireElement(selector, type = Element, root = document) {
    const element = root.querySelector(selector);
    if (!(element instanceof type)) {
        throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
    }
    return element;
}
export function todayIso() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}
export function readIdParam(search) {
    return new URLSearchParams(search).get('id');
}
export function createNotFoundMessage(text) {
    const paragraph = document.createElement('p');
    paragraph.className = 'form__status';
    paragraph.textContent = text;
    return paragraph;
}
//# sourceMappingURL=dom.js.map