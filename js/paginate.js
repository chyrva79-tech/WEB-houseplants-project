export function paginate(items, page, perPage) {
    const total = items.length;
    const pages = Math.ceil(total / perPage);
    const requested = Number.isFinite(page) ? Math.trunc(page) : 1;
    const current = Math.min(Math.max(1, requested), Math.max(1, pages));
    const start = (current - 1) * perPage;
    return { data: items.slice(start, start + perPage), page: current, pages, total };
}
//# sourceMappingURL=paginate.js.map