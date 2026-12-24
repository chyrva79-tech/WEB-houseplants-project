import { describeNoResults, renderCatalog } from './catalog.js';
import { calculateStats, countByLight } from './collection.js';
import { requireElement } from './dom.js';
import { formatLight, formatResultsCount } from './format.js';
import { renderStats } from './stats.js';
export const SKELETON_COUNT = 6;
function createSkeletons(template) {
    return Array.from({ length: SKELETON_COUNT }, () => {
        const fragment = document.importNode(template.content, true);
        return requireElement('.catalog-list__item', HTMLLIElement, fragment);
    });
}
function renderEmptyStats(view) {
    renderStats(view.statsList, calculateStats([]), countByLight([]));
}
export function renderCatalogState(view, state, filter) {
    view.errorBox.hidden = state.status !== 'error';
    switch (state.status) {
        case 'loading':
            view.list.setAttribute('aria-busy', 'true');
            view.list.replaceChildren(...createSkeletons(view.skeletonTemplate));
            view.status.textContent = 'Завантаження…';
            break;
        case 'success':
            view.list.removeAttribute('aria-busy');
            renderCatalog(view.list, state.data, view.template, {
                query: filter.query,
                favorites: view.favorites,
            });
            renderStats(view.statsList, calculateStats(state.data), countByLight(state.data));
            view.status.textContent = formatResultsCount(state.data.length);
            break;
        case 'empty': {
            view.list.removeAttribute('aria-busy');
            const lightLabel = filter.light === 'all' ? null : formatLight(filter.light);
            renderCatalog(view.list, [], view.template, {
                emptyMessage: describeNoResults(filter.query, lightLabel),
                canReset: true,
            });
            renderEmptyStats(view);
            view.status.textContent = formatResultsCount(0);
            break;
        }
        case 'error':
            view.list.removeAttribute('aria-busy');
            view.list.replaceChildren();
            renderEmptyStats(view);
            view.status.textContent = '';
            view.errorText.textContent = state.message;
            view.retryButton.hidden = !state.canRetry;
            break;
        default: {
            const unreachable = state;
            throw new Error(`Невідомий стан ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=catalog-view.js.map