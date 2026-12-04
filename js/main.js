// точка входу каталогу
import { plants } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
 
const list = requireElement('.catalog-list');
const template = requireElement('#card-template');
const counter = requireElement('#favorites-counter');
 
renderCatalog(list, plants, template);
updateFavoritesCounter(list, counter);
list.addEventListener('click', createCatalogClickHandler(counter));
 