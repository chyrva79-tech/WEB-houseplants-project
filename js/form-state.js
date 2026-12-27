import { HttpError, NetworkError, NotFoundError, ParseError, isTimeoutError, } from './errors.js';
export function setPending(form, pending) {
    if (pending) {
        form.setAttribute('aria-busy', 'true');
    }
    else {
        form.removeAttribute('aria-busy');
    }
    for (const button of form.querySelectorAll('button')) {
        button.disabled = pending;
    }
}
export function isPending(form) {
    return form.getAttribute('aria-busy') === 'true';
}
export function describeSaveError(error) {
    if (error instanceof NotFoundError) {
        return 'Рослину не знайдено';
    }
    if (error instanceof NetworkError) {
        return 'Немає з’єднання із сервером. Зміни не збережено, спробуйте ще раз.';
    }
    if (isTimeoutError(error)) {
        return 'Сервер не відповів вчасно. Перевірте каталог, перш ніж повторювати дію.';
    }
    if (error instanceof ParseError) {
        return 'Сервер відповів некоректно. Перевірте каталог, перш ніж повторювати дію.';
    }
    if (error instanceof HttpError && error.status >= 500) {
        return 'Сервер тимчасово недоступний. Зміни не збережено, спробуйте ще раз.';
    }
    return 'Не вдалося зберегти зміни. Спробуйте ще раз.';
}
//# sourceMappingURL=form-state.js.map