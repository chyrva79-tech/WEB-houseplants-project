import {
  buildDetailsUrl,
  formatDays,
  formatHeight,
  formatLight,
  formatMonth,
  formatMonthValue,
  formatPetSafe,
} from './format.js';
 
// створює картку з об'єкта даних за шаблоном
// дані потрапляють лише в textContent і атрибути, рядок не розбирається як розмітка
// функція нічого нікуди не вставляє: це вирішує код, який її викликав
export function createCard(plant, template) {
  const fragment = template.content.cloneNode(true);
  const item = fragment.firstElementChild;
  const card = item.querySelector('.plant-card');
  const descriptionId = `description-${plant.id}`;
 
  card.dataset.id = plant.id;
  card.dataset.light = plant.light;
 
  const link = card.querySelector('.plant-card__link');
  link.textContent = plant.title;
  link.href = buildDetailsUrl(plant.id, document.baseURI);
 
  const image = card.querySelector('.plant-card__image');
  image.src = plant.imageSmall;
  image.srcset = `${plant.imageSmall} 320w, ${plant.image} 800w`;
  image.alt = plant.imageAlt;
  image.title = plant.title;
 
  const badge = card.querySelector('.plant-card__badge');
  badge.dataset.light = plant.light;
  badge.textContent = `Світло: ${formatLight(plant.light)}`;
 
  card.querySelector('.plant-card__height').textContent = formatHeight(plant.maxHeight);
 
  const repot = card.querySelector('.plant-card__repot');
  repot.dateTime = formatMonthValue(plant.repotMonth);
  repot.textContent = formatMonth(plant.repotMonth).toLowerCase();
 
  card.querySelector('.plant-card__text').textContent = plant.summary;
 
  const description = card.querySelector('.plant-card__description');
  description.id = descriptionId;
  description.textContent = plant.description;
 
  const toggle = card.querySelector('[data-action="toggle-description"]');
  toggle.setAttribute('aria-controls', descriptionId);
 
  const water = card.querySelector('.plant-card__number');
  water.value = String(plant.watering);
  water.textContent = formatDays(plant.watering);
 
  const pet = card.querySelector('.plant-card__pet');
  pet.dataset.petSafe = String(plant.petSafe);
  pet.textContent = `Безпечна для тварин: ${formatPetSafe(plant.petSafe)}`;
 
  return item;
}
 