import { requireElement } from './dom.js';
import type { LookupResult } from './collection.js';
import {
  formatDays,
  formatHeight,
  formatLight,
  formatMonth,
  formatMonthValue,
  formatPetSafe,
  formatSeason,
} from './format.js';
import {
  PORTRAIT_SIZES,
  SQUARE_SIZES,
  buildPortraitSrcset,
  buildSquareSrcset,
  hasResponsiveImages,
} from './image-sources.js';
import type { ErrorInfo } from './load-state.js';
import { SEASONS } from './types/plant.js';
import type { Plant, Season, SeasonCare } from './types/plant.js';
 
function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}
 
function createSpecRow(term: string, value: string | Node): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'specs__row';
  const dt = document.createElement('dt');
  dt.className = 'specs__term';
  dt.textContent = term;
  const dd = document.createElement('dd');
  dd.className = 'specs__value';
  dd.append(value);
  row.append(dt, dd);
  return row;
}
 
function createDataValue(text: string, value: number): HTMLDataElement {
  const element = document.createElement('data');
  element.textContent = text;
  element.value = String(value);
  return element;
}
 
function createTimeValue(text: string, dateTime: string): HTMLTimeElement {
  const element = document.createElement('time');
  element.textContent = text;
  element.dateTime = dateTime;
  return element;
}
 
function createCareRow(season: Season, entry: SeasonCare): HTMLTableRowElement {
  const row = document.createElement('tr');
  const name = document.createElement('th');
  name.scope = 'row';
  name.textContent = formatSeason(season);
  const watering = document.createElement('td');
  watering.className = 'data-table__num';
  watering.dataset.label = 'Частота поливу';
  watering.append('раз на ', createDataValue(formatDays(entry.watering), entry.watering));
  const light = document.createElement('td');
  light.dataset.label = 'Освітлення';
  light.textContent = entry.lightText;
  row.append(name, watering, light);
  return row;
}
 
export function createDetails(plant: Plant, template: HTMLTemplateElement): HTMLElement {
  const fragment = document.importNode(template.content, true);
  const article = requireElement('.plant-details', HTMLElement, fragment);
  article.dataset.id = plant.id;
 
  requireElement('.plant-details__title', HTMLHeadingElement, article).textContent = plant.fullTitle;
  requireElement('.plant-details__description', HTMLParagraphElement, article).textContent = plant.description;
 
  const image = requireElement('.photo__image', HTMLImageElement, article);
  if (hasResponsiveImages(plant.id, plant.image)) {
    const source = requireElement('.photo__source', HTMLSourceElement, article);
    source.srcset = buildPortraitSrcset(plant.id);
    source.sizes = PORTRAIT_SIZES;
    image.sizes = SQUARE_SIZES;
    image.srcset = buildSquareSrcset(plant.id);
    image.src = `images/${encodeURIComponent(plant.id)}-square-720.webp`;
  } else {
    article.querySelector('.photo__source')?.remove();
    image.removeAttribute('width');
    image.removeAttribute('height');
    image.src = plant.image;
  }
  image.alt = plant.imageAlt;
  requireElement('.photo__caption', HTMLElement, article).textContent = `${plant.fullTitle} в домашніх умовах`;
 
  requireElement('.specs', HTMLDListElement, article).append(
    createSpecRow('Вимоги до світла', `${capitalize(formatLight(plant.light))} світло`),
    createSpecRow('Частота поливу', createDataValue(`раз на ${formatDays(plant.watering)}`, plant.watering)),
    createSpecRow('Максимальна висота', createDataValue(`до ${formatHeight(plant.maxHeight)}`, plant.maxHeight)),
    createSpecRow(
      'Найкращий час пересадки',
      createTimeValue(formatMonth(plant.repotMonth).toLowerCase(), formatMonthValue(plant.repotMonth)),
    ),
    createSpecRow('Безпечна для тварин', capitalize(formatPetSafe(plant.petSafe))),
  );
 
  requireElement('.data-table__caption', HTMLTableCaptionElement, article).textContent =
    `Догляд за рослиною протягом року: ${plant.fullTitle}`;
  requireElement('.data-table tbody', HTMLTableSectionElement, article).append(
    ...SEASONS.map((season) => createCareRow(season, plant.careBySeason[season])),
  );
 
  return article;
}
 
export function createNotFound(): HTMLElement {
  const section = document.createElement('section');
  section.className = 'not-found';
  const title = document.createElement('h1');
  title.textContent = 'Рослину не знайдено';
  const text = document.createElement('p');
  text.textContent = 'Такої рослини немає в каталозі. Перевірте адресу або поверніться до каталогу.';
  const back = document.createElement('p');
  const link = document.createElement('a');
  link.href = 'index.html';
  link.className = 'button button--secondary';
  link.textContent = 'Повернутися до каталогу';
  back.append(link);
  section.append(title, text, back);
  return section;
}
 
export function createLoadError(info: ErrorInfo): HTMLElement {
  const section = document.createElement('section');
  section.className = 'not-found';
  section.setAttribute('role', 'alert');
  const title = document.createElement('h1');
  title.textContent = 'Не вдалося завантажити рослину';
  const text = document.createElement('p');
  text.textContent = info.message;
  const actions = document.createElement('p');
  actions.className = 'not-found__actions';
  if (info.canRetry) {
    const retryButton = document.createElement('button');
    retryButton.type = 'button';
    retryButton.className = 'button button--primary';
    retryButton.dataset.action = 'retry';
    retryButton.textContent = 'Спробувати ще раз';
    actions.append(retryButton, ' ');
  }
  const link = document.createElement('a');
  link.href = 'index.html';
  link.className = 'button button--secondary';
  link.textContent = 'Повернутися до каталогу';
  actions.append(link);
  section.append(title, text, actions);
  return section;
}
 
export function renderDetails(
  root: HTMLElement,
  result: LookupResult,
  template: HTMLTemplateElement,
): void {
  switch (result.status) {
    case 'found':
      root.replaceChildren(createDetails(result.item, template));
      break;
    case 'not-found':
      root.replaceChildren(createNotFound());
      break;
    default: {
      const unreachable: never = result;
      throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
  }
}
 