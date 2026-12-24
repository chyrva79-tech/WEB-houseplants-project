import { createCard } from './card.js';
import { createLoadError, createNotFound, renderDetails } from './details.js';
import { requireElement } from './dom.js';
export const RELATED_LIMIT = 3;
function createTipItem(tip) {
    const item = document.createElement('li');
    item.className = 'tips__item';
    const text = document.createElement('p');
    text.className = 'tips__text';
    text.textContent = tip.text;
    const author = document.createElement('p');
    author.className = 'tips__author';
    author.textContent = `${tip.author}, оцінка ${tip.rating} з 5`;
    item.append(text, author);
    return item;
}
export function renderTips(container, tips) {
    if (tips === null) {
        const note = document.createElement('p');
        note.textContent = 'Поради тимчасово недоступні';
        container.replaceChildren(note);
        return;
    }
    if (tips.length === 0) {
        const note = document.createElement('p');
        note.textContent = 'Порад поки немає';
        container.replaceChildren(note);
        return;
    }
    const list = document.createElement('ul');
    list.className = 'tips__list';
    list.append(...tips.map(createTipItem));
    container.replaceChildren(list);
}
export function renderRelated(list, related, template) {
    const cards = related.slice(0, RELATED_LIMIT).map((plant) => {
        const card = createCard(plant, template);
        requireElement('.plant-card__actions', HTMLElement, card).remove();
        return card;
    });
    if (cards.length === 0) {
        const empty = document.createElement('li');
        empty.textContent = 'Схожих рослин поки немає';
        list.replaceChildren(empty);
        return;
    }
    list.replaceChildren(...cards);
}
const SITE_NAME = 'Зелений дім';
function showFailure(view, title) {
    document.title = `${title} – ${SITE_NAME}`;
    view.crumb.textContent = title;
    view.review.hidden = true;
    view.tipsSection.hidden = true;
    view.relatedSection.hidden = true;
    view.status.textContent = '';
    view.root.removeAttribute('aria-busy');
}
export function renderDetailsState(view, state) {
    switch (state.status) {
        case 'loading':
            view.root.setAttribute('aria-busy', 'true');
            view.root.replaceChildren(document.importNode(view.skeletonTemplate.content, true));
            view.review.hidden = true;
            view.tipsSection.hidden = true;
            view.relatedSection.hidden = true;
            view.status.textContent = 'Завантаження…';
            break;
        case 'success': {
            const { plant, tips, related } = state.data;
            renderDetails(view.root, { status: 'found', item: plant }, view.template);
            renderTips(view.tipsContent, tips);
            renderRelated(view.relatedList, related, view.cardTemplate);
            view.tipsSection.hidden = false;
            view.relatedSection.hidden = false;
            document.title = `${plant.fullTitle} – ${SITE_NAME}`;
            view.crumb.textContent = plant.title;
            view.crumb.href = `details.html?id=${encodeURIComponent(plant.id)}`;
            view.review.hidden = false;
            view.status.textContent = '';
            view.root.removeAttribute('aria-busy');
            break;
        }
        case 'empty':
            view.root.replaceChildren(createNotFound());
            showFailure(view, 'Рослину не знайдено');
            break;
        case 'error':
            view.root.replaceChildren(createLoadError(state));
            showFailure(view, 'Помилка завантаження');
            break;
        default: {
            const unreachable = state;
            throw new Error(`Невідомий стан ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=details-view.js.map