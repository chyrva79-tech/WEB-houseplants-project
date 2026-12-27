export const NOTICES = {
  created: 'Рослину додано до каталогу',
  deleted: 'Рослину видалено з каталогу',
} as const;
 
export type Notice = keyof typeof NOTICES;
 
const NOTICE_PARAM = 'notice';
 
export function isNotice(value: string): value is Notice {
  return Object.hasOwn(NOTICES, value);
}
 
export function readNotice(search: string): Notice | null {
  const value = new URLSearchParams(search).get(NOTICE_PARAM);
  return value !== null && isNotice(value) ? value : null;
}
 
export function stripNotice(href: string): string {
  const url = new URL(href);
  url.searchParams.delete(NOTICE_PARAM);
  return url.href;
}
 
export function showNotice(element: HTMLElement): Notice | null {
  const notice = readNotice(window.location.search);
  if (notice === null) {
    return null;
  }
  element.textContent = NOTICES[notice];
  element.hidden = false;
  window.history.replaceState(null, '', stripNotice(window.location.href));
  return notice;
}
 