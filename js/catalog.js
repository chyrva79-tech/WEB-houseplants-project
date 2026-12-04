import { createCard } from './card.js';
 
// порожній стан – окремий елемент списку без класу catalog-list__item,
// щоб підсітка картки на нього не поширювалася
export function createEmptyState(message) {
  const item = document.createElement('li');
  item.className = 'catalog-list__empty';
  item.textContent = message;
  return item;
}
 
// замінює вміст списку одним викликом і повертає кількість карток
export function renderCatalog(list, plants, template) {
  if (plants.length === 0) {
    list.replaceChildren(createEmptyState('Нічого не знайдено. Спробуйте змінити умови пошуку.'));
    return 0;
  }
  const cards = plants.map((plant) => createCard(plant, template));
  list.replaceChildren(...cards);
  return cards.length;
}
 