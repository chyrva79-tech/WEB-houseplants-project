import { createCard } from './card.js';
import type { Plant } from './types/plant.js';
 
export interface CatalogOptions {
  query?: string;
  favorites?: ReadonlySet<string>;
  emptyMessage?: string;
  canReset?: boolean;
}
 
export function createEmptyState(message: string, withReset: boolean): HTMLLIElement {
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
 
export function describeNoResults(query: string, lightLabel: string | null): string {
  const where = lightLabel === null ? 'серед усіх рослин' : `серед рослин з освітленням «${lightLabel}»`;
  const trimmed = query.trim();
  return trimmed === ''
    ? `${where.charAt(0).toUpperCase()}${where.slice(1)} нічого не знайдено.`
    : `За запитом «${trimmed}» ${where} нічого не знайдено.`;
}
 
export function renderCatalog(
  list: HTMLElement,
  plants: readonly Plant[],
  template: HTMLTemplateElement,
  options: CatalogOptions = {},
): number {
  const { query = '', favorites, emptyMessage = 'Нічого не знайдено.', canReset = false } = options;
  if (plants.length === 0) {
    list.replaceChildren(createEmptyState(emptyMessage, canReset));
    return 0;
  }
  const cards = plants.map((plant) => createCard(plant, template, { query, favorites }));
  list.replaceChildren(...cards);
  return cards.length;
}
 