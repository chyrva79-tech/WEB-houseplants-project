import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';
 
export const CARD_ACTIONS = ['favorite', 'toggle-description', 'reset-filters'] as const;
 
export type CardAction = (typeof CARD_ACTIONS)[number];
 
export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}
 
export interface CatalogClickOptions {
  list: HTMLElement;
  counter: HTMLElement;
  favorites: Set<string>;
  onReset: () => void;
}
 
function toggleFavorite(button: HTMLButtonElement, card: HTMLElement, favorites: Set<string>): void {
  const id = card.dataset.id;
  if (id === undefined) {
    return;
  }
  const pressed = button.getAttribute('aria-pressed') === 'true';
  if (pressed) {
    favorites.delete(id);
  } else {
    favorites.add(id);
  }
  button.setAttribute('aria-pressed', String(!pressed));
}
 
function toggleDescription(button: HTMLButtonElement, card: HTMLElement): void {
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
 
export function updateFavoritesCounter(counter: HTMLElement, favorites: ReadonlySet<string>): void {
  counter.textContent = formatFavoritesCount(favorites.size);
}
 
function findCard(button: HTMLButtonElement): HTMLElement | null {
  const card = button.closest('.plant-card');
  return card instanceof HTMLElement ? card : null;
}
 
function runAction(action: CardAction, button: HTMLButtonElement, options: CatalogClickOptions): void {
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
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}
 
export function createCatalogClickHandler(options: CatalogClickOptions): (event: MouseEvent) => void {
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
 