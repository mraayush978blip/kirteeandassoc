/** Makes a typed link absolute: "www.youtube.com/x" would otherwise open as a page of this site. */
export function externalUrl(value: string | undefined | null): string {
  const url = (value || '').trim();
  if (!url || url === '#') return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url.replace(/^\/+/, '')}`;
}
