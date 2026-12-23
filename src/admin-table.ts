import { buildDetailsUrl, formatLight, formatPetSafe } from './format.js';
import type { LightLevel, Plant } from './types/plant.js';
 
function cell(text: string, className?: string): HTMLTableCellElement {
  const td = document.createElement('td');
  td.textContent = text;
  if (className !== undefined) {
    td.className = className;
  }
  return td;
}
 
function actionLink(href: string, text: string, title: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.className = 'button button--secondary';
  link.href = href;
  const hidden = document.createElement('span');
  hidden.className = 'visually-hidden';
  hidden.textContent = ` ${title}`;
  link.append(text, hidden);
  return link;
}
 
function lightLabel(light: LightLevel): string {
  return light === 'shade' ? formatLight(light) : `${formatLight(light)} світло`;
}
 
function createRow(plant: Plant): HTMLTableRowElement {
  const row = document.createElement('tr');
  const name = document.createElement('th');
  name.scope = 'row';
  name.textContent = plant.title;
 
  const water = document.createElement('td');
  water.className = 'data-table__num';
  const value = document.createElement('data');
  value.value = String(plant.watering);
  value.textContent = String(plant.watering);
  water.append(value);
 
  const pet = cell(formatPetSafe(plant.petSafe), 'data-table__pet');
  pet.dataset.petSafe = String(plant.petSafe);
 
  const actions = document.createElement('td');
  const list = document.createElement('p');
  list.className = 'data-table__actions';
  list.append(
    actionLink(`admin-edit.html?id=${encodeURIComponent(plant.id)}`, 'Редагувати', plant.title),
    actionLink(buildDetailsUrl(plant.id, document.baseURI), 'Переглянути', plant.title),
  );
  actions.append(list);
 
  row.append(name, cell(lightLabel(plant.light)), water, pet, actions);
  return row;
}
 
export function renderPlantsTable(tbody: HTMLElement, plants: readonly Plant[]): void {
  tbody.replaceChildren(...plants.map(createRow));
}
 