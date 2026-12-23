import { createCard } from './card.js';
// порожній стан без класу catalog-list__item, щоб на нього не діяла підсітка картки
export function createEmptyState(message, withReset) {
    const item = document.createElement('li');
    item.className = 'catalog-list__empty';
    const text = document.createElement('p');
    text.className = 'catalog-list__empty-text';
    text.textContent = message;
    item.append(text);
    if (withReset) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button--secondary';
        button.dataset.action = 'reset-filters';
        button.textContent = 'Скинути фільтри';
        item.append(button);
    }
    return item;
}
// текст порожнього стану з умовами, за якими нічого не знайдено
export function describeNoResults(query, lightLabel) {
    const where = lightLabel === null ? 'серед усіх рослин' : `серед рослин з освітленням «${lightLabel}»`;
    const trimmed = query.trim();
    return trimmed === ''
        ? `${where.charAt(0).toUpperCase()}${where.slice(1)} нічого не знайдено.`
        : `За запитом «${trimmed}» ${where} нічого не знайдено.`;
}
// замінює вміст списку одним викликом і повертає кількість карток
export function renderCatalog(list, plants, template, options = {}) {
    const { query = '', favorites, emptyMessage = 'Нічого не знайдено.', canReset = false } = options;
    if (plants.length === 0) {
        list.replaceChildren(createEmptyState(emptyMessage, canReset));
        return 0;
    }
    const cards = plants.map((plant) => createCard(plant, template, { query, favorites }));
    list.replaceChildren(...cards);
    return cards.length;
}
//# sourceMappingURL=catalog.js.map