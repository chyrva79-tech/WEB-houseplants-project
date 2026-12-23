import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';
export const CARD_ACTIONS = ['favorite', 'toggle-description', 'reset-filters'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
function toggleFavorite(button, card, favorites) {
    const id = card.dataset.id;
    if (id === undefined) {
        return;
    }
    const pressed = button.getAttribute('aria-pressed') === 'true';
    if (pressed) {
        favorites.delete(id);
    }
    else {
        favorites.add(id);
    }
    button.setAttribute('aria-pressed', String(!pressed));
}
function toggleDescription(button, card) {
    const id = button.getAttribute('aria-controls');
    if (id === null) {
        return;
    }
    const description = requireElement(`#${id}`, HTMLElement, card);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
    description.hidden = expanded;
}
export function updateFavoritesCounter(counter, favorites) {
    counter.textContent = formatFavoritesCount(favorites.size);
}
function findCard(button) {
    const card = button.closest('.plant-card');
    return card instanceof HTMLElement ? card : null;
}
function runAction(action, button, options) {
    switch (action) {
        case 'favorite': {
            const card = findCard(button);
            if (card !== null) {
                toggleFavorite(button, card, options.favorites);
                updateFavoritesCounter(options.counter, options.favorites);
            }
            break;
        }
        case 'toggle-description': {
            const card = findCard(button);
            if (card !== null) {
                toggleDescription(button, card);
            }
            break;
        }
        case 'reset-filters':
            options.onReset();
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
export function createCatalogClickHandler(options) {
    return (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }
        const button = event.target.closest('[data-action]');
        if (!(button instanceof HTMLButtonElement) || !options.list.contains(button)) {
            return;
        }
        const action = button.dataset.action;
        if (!isCardAction(action)) {
            return;
        }
        runAction(action, button, options);
    };
}
//# sourceMappingURL=actions.js.map