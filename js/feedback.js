// точка входу форми відгуку на сторінці рослини
import { requireElement, todayIso } from './dom.js';
import { REVIEW_DEPENDENCIES, REVIEW_RULES } from './validators.js';
import { attachValidation } from './form-timing.js';
import { formDataToReview } from './form-data.js';
const form = requireElement('#review-form');
const summary = requireElement('#review-form-summary');
const status = requireElement('#review-status');
attachValidation(form, {
    rules: REVIEW_RULES,
    dependencies: REVIEW_DEPENDENCIES,
    getContext: () => ({ today: todayIso() }),
    summary,
    onSuccess: () => {
        const review = formDataToReview(new FormData(form));
        const name = review.authorName === null ? '' : `, ${review.authorName}`;
        status.textContent = `Дякуємо${name}! Відгук з оцінкою ${review.rating} отримано.`;
        form.reset();
    },
});
//# sourceMappingURL=feedback.js.map