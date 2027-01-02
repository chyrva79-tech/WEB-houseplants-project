export const IMAGE_WIDTHS = [320, 480, 640, 960];
export const CARD_SIZES = '(width >= 64rem) 22rem, (width >= 38rem) calc(50vw - 4rem), calc(100vw - 4.5rem)';
export const CARD_IMAGE_WIDTH = 960;
export const CARD_FALLBACK_WIDTH = 640;
export const DETAIL_WIDTHS = [480, 720];
export const SQUARE_SIZES = 'calc(100vw - 2.5rem)';
export const PORTRAIT_SIZES = '(width >= 64rem) 26rem, calc(50vw - 2rem)';
export function buildImagePath(id, width) {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
export function buildSrcset(id, widths = IMAGE_WIDTHS) {
    return widths.map((width) => `${buildImagePath(id, width)} ${width}w`).join(', ');
}
export function hasResponsiveImages(id, image) {
    return image === buildImagePath(id, CARD_IMAGE_WIDTH);
}
function buildVariantSrcset(id, variant, widths) {
    return widths
        .map((width) => `images/${encodeURIComponent(id)}-${variant}-${width}.webp ${width}w`)
        .join(', ');
}
export function buildSquareSrcset(id) {
    return buildVariantSrcset(id, 'square', DETAIL_WIDTHS);
}
export function buildPortraitSrcset(id) {
    return buildVariantSrcset(id, 'portrait', DETAIL_WIDTHS);
}
//# sourceMappingURL=image-sources.js.map