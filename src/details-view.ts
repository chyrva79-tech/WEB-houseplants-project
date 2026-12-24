import { createCard } from './card.js';
import type { DetailsData } from './details-loader.js';
import { createLoadError, createNotFound, renderDetails } from './details.js';
import { requireElement } from './dom.js';
import type { LoadState } from './load-state.js';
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
 
const SITE_NAME = 'Зелений дім';
 
export interface DetailsView {
  root: HTMLElement;
  template: HTMLTemplateElement;
  cardTemplate: HTMLTemplateElement;
  skeletonTemplate: HTMLTemplateElement;
  crumb: HTMLAnchorElement;
  review: HTMLElement;
  status: HTMLElement;
  tipsSection: HTMLElement;
  tipsContent: HTMLElement;
  relatedSection: HTMLElement;
  relatedList: HTMLUListElement;
}
 
function showFailure(view: DetailsView, title: string): void {
  document.title = `${title} – ${SITE_NAME}`;
  view.crumb.textContent = title;
  view.review.hidden = true;
  view.tipsSection.hidden = true;
  view.relatedSection.hidden = true;
  view.status.textContent = '';
  view.root.removeAttribute('aria-busy');
}
 
export function renderDetailsState(view: DetailsView, state: LoadState<DetailsData>): void {
  switch (state.status) {
    case 'loading':
      view.root.setAttribute('aria-busy', 'true');
      view.root.replaceChildren(document.importNode(view.skeletonTemplate.content, true));
      view.review.hidden = true;
      view.tipsSection.hidden = true;
      view.relatedSection.hidden = true;
      view.status.textContent = 'Завантаження…';
      break;
    case 'success': {
      const { plant, tips, related } = state.data;
      renderDetails(view.root, { status: 'found', item: plant }, view.template);
      renderTips(view.tipsContent, tips);
      renderRelated(view.relatedList, related, view.cardTemplate);
      view.tipsSection.hidden = false;
      view.relatedSection.hidden = false;
      document.title = `${plant.fullTitle} – ${SITE_NAME}`;
      view.crumb.textContent = plant.title;
      view.crumb.href = `details.html?id=${encodeURIComponent(plant.id)}`;
      view.review.hidden = false;
      view.status.textContent = '';
      view.root.removeAttribute('aria-busy');
      break;
    }
    case 'empty':
      view.root.replaceChildren(createNotFound());
      showFailure(view, 'Рослину не знайдено');
      break;
    case 'error':
      view.root.replaceChildren(createLoadError(state));
      showFailure(view, 'Помилка завантаження');
      break;
    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан ${String(unreachable)}`);
    }
  }
}
 