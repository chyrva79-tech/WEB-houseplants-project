export type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
 
export function isFormField(value: unknown): value is FormField {
  return value instanceof HTMLInputElement
    || value instanceof HTMLSelectElement
    || value instanceof HTMLTextAreaElement;
}
 
export function getFields(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(isFormField);
}
 
export function getFieldsByName(form: HTMLFormElement, name: string): FormField[] {
  const control = form.elements.namedItem(name);
  if (control === null) {
    return [];
  }
  const nodes: Node[] = control instanceof RadioNodeList ? Array.from(control) : [control];
  return nodes.filter(isFormField);
}
 
export function requireField(form: HTMLFormElement, name: string): FormField {
  const [field] = getFieldsByName(form, name);
  if (field === undefined) {
    throw new Error(`У формі немає поля ${name}`);
  }
  return field;
}
 
export function requireInput(form: HTMLFormElement, name: string): HTMLInputElement {
  const field = requireField(form, name);
  if (!(field instanceof HTMLInputElement)) {
    throw new Error(`Поле ${name} не є елементом input`);
  }
  return field;
}
 