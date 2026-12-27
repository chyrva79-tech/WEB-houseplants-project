import { buildCatalogUrl } from './catalog-query.js';
function createLink(query, page, label) {
    const link = document.createElement('a');
    link.className = 'pagination__link';
    link.href = buildCatalogUrl({ ...query, page }, document.baseURI);
    link.dataset.page = String(page);
    link.textContent = label;
    return link;
}
function createItem(content) {
    const item = document.createElement('li');
    item.className = 'pagination__item';
    item.append(content);
    return item;
}
export function renderPagination(nav, query, current, pages) {
    nav.hidden = pages <= 1;
    if (pages <= 1) {
        nav.replaceChildren();
        return;
    }
    const list = document.createElement('ul');
    list.className = 'pagination__list';
    if (current > 1) {
        const previous = createLink(query, current - 1, 'Назад');
        previous.rel = 'prev';
        list.append(createItem(previous));
    }
    for (let page = 1; page <= pages; page += 1) {
        if (page === current) {
            const marker = document.createElement('span');
            marker.className = 'pagination__current';
            marker.setAttribute('aria-current', 'page');
            marker.textContent = String(page);
            list.append(createItem(marker));
        }
        else {
            list.append(createItem(createLink(query, page, String(page))));
        }
    }
    if (current < pages) {
        const next = createLink(query, current + 1, 'Далі');
        next.rel = 'next';
        list.append(createItem(next));
    }
    nav.replaceChildren(list);
}
export function readLinkTarget(event) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return null;
    }
    if (!(event.target instanceof Element)) {
        return null;
    }
    const link = event.target.closest('a[data-page]');
    if (!(link instanceof HTMLAnchorElement)) {
        return null;
    }
    const page = Number(link.dataset.page);
    return Number.isInteger(page) && page > 0 ? page : null;
}
//# sourceMappingURL=pagination-view.js.map