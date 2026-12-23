import { formatFavoritesCount } from './format.js';
function toggleFavorite(button, card, favorites) {
    const pressed = button.getAttribute('aria-pressed') === 'true';
    if (pressed) {
        favorites.delete(card.dataset.id);
    }
    else {
        favorites.add(card.dataset.id);
    }
    button.setAttribute('aria-pressed', String(!pressed));
}
function toggleDescription(button, card) {
    const description = card.querySelector(`#${button.getAttribute('aria-controls')}`);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
    description.hidden = expanded;
}
export function updateFavoritesCounter(counter, favorites) {
    counter.textContent = formatFavoritesCount(favorites.size);
}
// вибране зберігається в наборі id, тому не губиться після фільтрації
export function createCatalogClickHandler({ counter, favorites, onReset }) {
    return function handleCatalogClick(event) {
        const list = event.currentTarget;
        const button = event.target.closest('[data-action]');
        if (button === null || !list.contains(button)) {
            return;
        }
        const card = button.closest('.plant-card');
        if (button.dataset.action === 'favorite') {
            toggleFavorite(button, card, favorites);
            updateFavoritesCounter(counter, favorites);
        }
        else if (button.dataset.action === 'toggle-description') {
            toggleDescription(button, card);
        }
        else if (button.dataset.action === 'reset-filters') {
            onReset();
        }
    };
}
//# sourceMappingURL=actions.js.map