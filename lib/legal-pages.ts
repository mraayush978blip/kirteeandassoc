/** Simple text pages edited in the admin console. */
export const LEGAL_PAGES = [
  { key: 'page_warranty', slug: 'warranty', label: 'Warranty' },
  { key: 'page_terms', slug: 'terms', label: 'Terms and Conditions' },
] as const;

export type LegalPageKey = (typeof LEGAL_PAGES)[number]['key'];

export interface LegalPageContent {
  title: string;
  content: string;
}

export const LEGAL_TITLE_MAX = 120;
export const LEGAL_CONTENT_MAX = 50000;

export function isLegalPageKey(key: unknown): key is LegalPageKey {
  return LEGAL_PAGES.some((p) => p.key === key);
}

export function sanitizeLegalPage(key: LegalPageKey, input: unknown): LegalPageContent {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const fallback = LEGAL_PAGES.find((p) => p.key === key)!.label;
  const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, LEGAL_TITLE_MAX) : '';
  const content = typeof raw.content === 'string' ? raw.content.replace(/\r\n/g, '\n').slice(0, LEGAL_CONTENT_MAX) : '';
  return { title: title || fallback, content };
}
