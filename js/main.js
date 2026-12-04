// точка входу каталогу
import { plants } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
 
const list = requireElement('.catalog-list');
const template = requireElement('#card-template');
 
renderCatalog(list, plants, template);
 