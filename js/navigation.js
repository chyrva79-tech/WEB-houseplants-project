const CARRIED_PARAMS = ['source', 'delay', 'failureRate'];
export function buildPageUrl(path, params, notice, currentSearch, baseHref) {
    const url = new URL(path, baseHref);
    const current = new URLSearchParams(currentSearch);
    for (const name of CARRIED_PARAMS) {
        const value = current.get(name);
        if (value !== null) {
            url.searchParams.set(name, value);
        }
    }
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    if (notice !== null) {
        url.searchParams.set('notice', notice);
    }
    return url.href;
}
export function redirectTo(path, params = {}, notice = null) {
    window.location.assign(buildPageUrl(path, params, notice, window.location.search, document.baseURI));
}
//# sourceMappingURL=navigation.js.map