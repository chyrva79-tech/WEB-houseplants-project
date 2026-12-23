// пошук обов'язкового елемента: якщо його немає, помилка видна в консолі одразу
export function requireElement(selector, root = document) {
    const element = root.querySelector(selector);
    if (element === null) {
        throw new Error(`Не знайдено обов'язковий елемент: ${selector}`);
    }
    return element;
}
// сьогоднішня дата у форматі yyyy-mm-dd для порівняння зі значенням поля type="date"
export function todayIso() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}
// повідомлення для сторінок, що відкриваються за параметром id
export function createNotFoundMessage(text) {
    const paragraph = document.createElement('p');
    paragraph.className = 'form__status';
    paragraph.textContent = text;
    return paragraph;
}
//# sourceMappingURL=dom.js.map