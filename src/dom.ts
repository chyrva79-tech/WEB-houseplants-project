export function requireElement<T extends Element>(
  selector: string,
  type: new () => T,
  root?: ParentNode,
): T;
export function requireElement(
  selector: string,
  type: new () => Element = Element,
  root: ParentNode = document,
): Element {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
  }
  return element;
}
 
export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
 
export function readIdParam(search: string): string | null {
  return new URLSearchParams(search).get('id');
}
 
export function createNotFoundMessage(text: string): HTMLParagraphElement {
  const paragraph = document.createElement('p');
  paragraph.className = 'form__status';
  paragraph.textContent = text;
  return paragraph;
}
 