import { createCard } from './card.js';
import { requireElement } from './dom.js';
import type { Plant } from './types/plant.js';
import type { Tip } from './types/tip.js';
 
export const RELATED_LIMIT = 3;
 
function createTipItem(tip: Tip): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'tips__item';
  const text = document.createElement('p');
  text.className = 'tips__text';
  text.textContent = tip.text;
  const author = document.createElement('p');
  author.className = 'tips__author';
  author.textContent = `${tip.author}, оцінка ${tip.rating} з 5`;
  item.append(text, author);
  return item;
}
 
export function renderTips(container: HTMLElement, tips: readonly Tip[] | null): void {
  if (tips === null) {
    const note = document.createElement('p');
    note.textContent = 'Поради тимчасово недоступні';
    container.replaceChildren(note);
    return;
  }
  if (tips.length === 0) {
    const note = document.createElement('p');
    note.textContent = 'Порад поки немає';
    container.replaceChildren(note);
    return;
  }
  const list = document.createElement('ul');
  list.className = 'tips__list';
  list.append(...tips.map(createTipItem));
  container.replaceChildren(list);
}
 
export function renderRelated(
  list: HTMLUListElement,
  related: readonly Plant[],
  template: HTMLTemplateElement,
): void {
  const cards = related.slice(0, RELATED_LIMIT).map((plant) => {
    const card = createCard(plant, template);
    requireElement('.plant-card__actions', HTMLElement, card).remove();
    return card;
  });
  if (cards.length === 0) {
    const empty = document.createElement('li');
    empty.textContent = 'Схожих рослин поки немає';
    list.replaceChildren(empty);
    return;
  }
  list.replaceChildren(...cards);
}
 