export function readText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}
 
export function readTexts(data: FormData, name: string): string[] {
  const values: string[] = [];
  for (const value of data.getAll(name)) {
    if (typeof value === 'string') {
      values.push(value);
    }
  }
  return values;
}
 
export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}
 
export function textOrNull(value: string): string | null {
  const text = normalizeText(value);
  return text === '' ? null : text;
}
 
export function parseOptionalNumber(value: string): number | null {
  const text = value.trim();
  if (text === '') {
    return null;
  }
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}
 