import { requireElement } from './dom.js';
import {
  buildDetailsUrl,
  formatDays,
  formatHeight,
  formatLight,
  formatMonth,
  formatMonthValue,
  formatPetSafe,
} from './format.js';
import { createHighlightedText } from './highlight.js';
import {
  CARD_FALLBACK_WIDTH,
  CARD_SIZES,
  buildImagePath,
  buildSrcset,
  hasResponsiveImages,
} from './image-sources.js';
import type { Plant } from './types/plant.js';
 
export interface CardOptions {
  query?: string;
  favorites?: ReadonlySet<string>;
}
 
export function createCard(
  plant: Plant,
  template: HTMLTemplateElement,
  options: CardOptions = {},
): HTMLLIElement {
  const { query = '', favorites = new Set<string>() } = options;
  const fragment = document.importNode(template.content, true);
  const item = requireElement('.catalog-list__item', HTMLLIElement, fragment);
  const card = requireElement('.plant-card', HTMLElement, item);
  const descriptionId = `description-${plant.id}`;
 
  card.dataset.id = plant.id;
  card.dataset.light = plant.light;
 
  const link = requireElement('.plant-card__link', HTMLAnchorElement, card);
  link.replaceChildren(...createHighlightedText(plant.title, query));
  link.href = buildDetailsUrl(plant.id, document.baseURI);
 
  const image = requireElement('.plant-card__image', HTMLImageElement, card);
  if (hasResponsiveImages(plant.id, plant.image)) {
    image.sizes = CARD_SIZES;
    image.srcset = buildSrcset(plant.id);
    image.src = buildImagePath(plant.id, CARD_FALLBACK_WIDTH);
  } else {
    image.src = plant.imageSmall;
  }
  image.alt = plant.imageAlt;
  image.title = plant.title;
 
  const badge = requireElement('.plant-card__badge', HTMLParagraphElement, card);
  badge.dataset.light = plant.light;
  badge.textContent = `Світло: ${formatLight(plant.light)}`;
 
  requireElement('.plant-card__height', HTMLSpanElement, card).textContent = formatHeight(plant.maxHeight);
 
  const repot = requireElement('.plant-card__repot', HTMLTimeElement, card);
  repot.dateTime = formatMonthValue(plant.repotMonth);
  repot.textContent = formatMonth(plant.repotMonth).toLowerCase();
 
  requireElement('.plant-card__text', HTMLParagraphElement, card).textContent = plant.summary;
 
  const description = requireElement('.plant-card__description', HTMLParagraphElement, card);
  description.id = descriptionId;
  description.textContent = plant.description;
 
  const toggle = requireElement('[data-action="toggle-description"]', HTMLButtonElement, card);
  toggle.setAttribute('aria-controls', descriptionId);
 
  const favorite = requireElement('[data-action="favorite"]', HTMLButtonElement, card);
  favorite.setAttribute('aria-pressed', String(favorites.has(plant.id)));
 
  const water = requireElement('.plant-card__number', HTMLDataElement, card);
  water.value = String(plant.watering);
  water.textContent = formatDays(plant.watering);
 
  const pet = requireElement('.plant-card__pet', HTMLParagraphElement, card);
  pet.dataset.petSafe = String(plant.petSafe);
  pet.textContent = `Безпечна для тварин: ${formatPetSafe(plant.petSafe)}`;
 
  return item;
}
 