import { buildDetailsUrl, formatLight, formatPetSafe } from './format.js';
function cell(text, className) {
    const td = document.createElement('td');
    td.textContent = text;
    if (className) {
        td.className = className;
    }
    return td;
}
function actionLink(href, text, title) {
    const link = document.createElement('a');
    link.className = 'button button--secondary';
    link.href = href;
    const hidden = document.createElement('span');
    hidden.className = 'visually-hidden';
    hidden.textContent = ` ${title}`;
    link.append(text, hidden);
    return link;
}
// у таблиці «півтінь» уже самодостатня, решта категорій потребують слова «світло»
function lightLabel(light) {
    return light === 'shade' ? formatLight(light) : `${formatLight(light)} світло`;
}
function createRow(plant) {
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
    list.append(actionLink(`admin-edit.html?id=${encodeURIComponent(plant.id)}`, 'Редагувати', plant.title), actionLink(buildDetailsUrl(plant.id, document.baseURI), 'Переглянути', plant.title));
    actions.append(list);
    row.append(name, cell(lightLabel(plant.light)), water, pet, actions);
    return row;
}
// таблиця адміністратора будується з того самого масиву, що й каталог
export function renderPlantsTable(tbody, plants) {
    tbody.replaceChildren(...plants.map(createRow));
}
//# sourceMappingURL=admin-table.js.map