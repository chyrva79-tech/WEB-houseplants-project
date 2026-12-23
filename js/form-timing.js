// момент перевірки: пізно повідомити про помилку, швидко її зняти
// усі обробники стоять на формі, конкретне поле беремо з event.target
import { checkAndShow, clearAllErrors, hasShownError, renderErrorSummary, validateForm, } from './form-validation.js';
const CHANGE_TYPES = new Set(['checkbox', 'radio', 'select-one']);
export function attachValidation(form, options) {
    const { rules, dependencies = {}, getContext, summary, onSuccess, onReset } = options;
    // без JavaScript атрибута novalidate немає, і працює вбудована перевірка браузера
    form.noValidate = true;
    function recheckDependents(name) {
        for (const dependent of dependencies[name] ?? []) {
            if (hasShownError(form, dependent)) {
                checkAndShow(form, dependent, rules, getContext());
            }
        }
    }
    // під час введення помилку лише знімаємо, якщо вона вже показана
    form.addEventListener('input', (event) => {
        const { name, type } = event.target;
        if (!name || CHANGE_TYPES.has(type)) {
            return;
        }
        if (hasShownError(form, name)) {
            checkAndShow(form, name, rules, getContext());
        }
        recheckDependents(name);
    });
    // перша перевірка поля – після втрати фокуса
    form.addEventListener('focusout', (event) => {
        const { name, type } = event.target;
        if (!name || CHANGE_TYPES.has(type) || type === 'submit' || type === 'reset') {
            return;
        }
        checkAndShow(form, name, rules, getContext());
    });
    // для прапорців, перемикачів і списків момент вибору і є моментом перевірки
    form.addEventListener('change', (event) => {
        const { name, type } = event.target;
        if (!name || !CHANGE_TYPES.has(type)) {
            return;
        }
        checkAndShow(form, name, rules, getContext());
        recheckDependents(name);
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, rules, getContext());
        renderErrorSummary(summary, errors);
        if (errors.length > 0) {
            summary.focus();
            return;
        }
        onSuccess(form);
    });
    form.addEventListener('reset', (event) => {
        clearAllErrors(form, summary);
        if (onReset) {
            event.preventDefault();
            onReset(form);
        }
    });
}
//# sourceMappingURL=form-timing.js.map