import { formatDays, formatHeight, formatLight, formatMonth, formatMonthValue, formatPetSafe, formatSeason, } from './format.js';
import { SEASONS } from './types/plant.js';
function createSpecRow(term, value) {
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
function createValue(tagName, text, attributes) {
    const element = document.createElement(tagName);
    element.textContent = text;
    Object.assign(element, attributes);
    return element;
}
function createCareRow(seasonName, entry) {
    const row = document.createElement('tr');
    const season = document.createElement('th');
    season.scope = 'row';
    season.textContent = formatSeason(seasonName);
    const watering = document.createElement('td');
    watering.className = 'data-table__num';
    watering.append('раз на ', createValue('data', formatDays(entry.watering), { value: String(entry.watering) }));
    const light = document.createElement('td');
    light.textContent = entry.lightText;
    row.append(season, watering, light);
    return row;
}
export function createDetails(plant, template) {
    const fragment = template.content.cloneNode(true);
    const article = fragment.querySelector('.plant-details');
    article.dataset.id = plant.id;
    article.querySelector('.plant-details__title').textContent = plant.fullTitle;
    article.querySelector('.plant-details__description').textContent = plant.description;
    const image = article.querySelector('.photo__image');
    image.src = plant.image;
    image.alt = plant.imageAlt;
    article.querySelector('.photo__caption').textContent = `${plant.fullTitle} в домашніх умовах`;
    article.querySelector('.specs').append(createSpecRow('Вимоги до світла', `${formatLight(plant.light)[0].toUpperCase()}${formatLight(plant.light).slice(1)} світло`), createSpecRow('Частота поливу', createValue('data', `раз на ${formatDays(plant.watering)}`, { value: String(plant.watering) })), createSpecRow('Максимальна висота', createValue('data', `до ${formatHeight(plant.maxHeight)}`, { value: String(plant.maxHeight) })), createSpecRow('Найкращий час пересадки', createValue('time', formatMonth(plant.repotMonth).toLowerCase(), {
        dateTime: formatMonthValue(plant.repotMonth),
    })), createSpecRow('Безпечна для тварин', formatPetSafe(plant.petSafe)[0].toUpperCase() + formatPetSafe(plant.petSafe).slice(1)));
    article.querySelector('.data-table__caption').textContent = `Догляд за рослиною протягом року: ${plant.fullTitle}`;
    article.querySelector('.data-table tbody').append(...SEASONS.map((season) => createCareRow(season, plant.careBySeason[season])));
    return fragment.firstElementChild;
}
export function createNotFound() {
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
export function renderDetails(root, plant, template) {
    root.replaceChildren(plant ? createDetails(plant, template) : createNotFound());
}
//# sourceMappingURL=details.js.map