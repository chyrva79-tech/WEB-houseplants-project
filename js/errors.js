export class ServiceError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'ServiceError';
    }
}
export class NotFoundError extends ServiceError {
    id;
    constructor(id) {
        super(`Рослину «${id}» не знайдено`);
        this.name = 'NotFoundError';
        this.id = id;
    }
}
export function isAbortError(error) {
    return error instanceof DOMException
        && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
export function isTimeoutError(error) {
    return error instanceof DOMException && error.name === 'TimeoutError';
}
//# sourceMappingURL=errors.js.map