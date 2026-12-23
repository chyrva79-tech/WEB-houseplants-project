import { requireElement, todayIso } from './dom.js';
import { formDataToReview } from './form-data.js';
import { attachValidation } from './form-timing.js';
import { REVIEW_DEPENDENCIES, REVIEW_RULES } from './validators.js';
const form = requireElement('#review-form', HTMLFormElement);
const summary = requireElement('#review-form-summary', HTMLElement);
const status = requireElement('#review-status', HTMLParagraphElement);
const difficulty = requireElement('#review-difficulty', HTMLInputElement);
attachValidation(form, {
    rules: REVIEW_RULES,
    dependencies: REVIEW_DEPENDENCIES,
    getContext: () => ({ items: [], currentId: null, today: todayIso() }),
    summary,
    onSuccess: () => {
        const review = formDataToReview(new FormData(form), difficulty.valueAsNumber);
        const name = review.authorName === null ? '' : `, ${review.authorName}`;
        status.textContent = `Дякуємо${name}! Відгук з оцінкою ${review.rating} отримано.`;
        form.reset();
    },
});
//# sourceMappingURL=feedback.js.map