import fs from 'fs/promises';
import path from 'path';
import { query, persistenceOk } from '@/lib/db';
import { writeFileAtomic } from '@/lib/fs-atomic';

export * from './site-settings-types';
import { LegalPageContent, LegalPageKey, sanitizeLegalPage } from './legal-pages';
/** Only these keys may be read/written through the admin API (also prevents path traversal). */
export const ALLOWED_SETTING_KEYS = [
  'hero_slides',
  'site_projects',
  'project_settings',
  'site_contact',
  'home_philosophy',
  'home_why_choose_us',
  'home_process',
  'home_project_cta',
  'home_bespoke',
  'site_typography',
  'site_brand',
  'page_warranty',
  'page_terms',
] as const;

export function isAllowedSettingKey(key: unknown): key is (typeof ALLOWED_SETTING_KEYS)[number] {
  return typeof key === 'string' && (ALLOWED_SETTING_KEYS as readonly string[]).includes(key);
}

/** These live ONLY in the database: never read from or written to local files. */
const DB_ONLY_KEYS: readonly string[] = ['site_projects', 'project_settings', 'page_warranty', 'page_terms', 'home_bespoke'];

const LOCAL_STORAGE_DIR = path.join(process.cwd(), 'data');

async function getLocalSettings<T>(key: string, fallback: T): Promise<T> {
  if (DB_ONLY_KEYS.includes(key)) return fallback;
  try {
    const filePath = path.join(LOCAL_STORAGE_DIR, `${key}.json`);
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return fallback;
  }
}

async function setLocalSettings<T>(key: string, value: T): Promise<boolean> {
  if (!isAllowedSettingKey(key) || DB_ONLY_KEYS.includes(key)) return false;
  try {
    await writeFileAtomic(path.join(LOCAL_STORAGE_DIR, `${key}.json`), JSON.stringify(value, null, 2));
    return true;
  } catch (err) {
    console.warn(`[SiteSettings] Local file write failed for key "${key}":`, err instanceof Error ? err.message : err);
    return false;
  }
}

/**
 * Reads a setting: database first, then the local JSON file, then the built-in default.
 * There is deliberately no in-memory cache. Pages are cached by Next.js and rebuilt right after an
 * admin save; a second cache here made those rebuilt pages keep the OLD value for a whole minute.
 */
export async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  // 1. PostgreSQL / Supabase
  try {
    const res = await query<{ value: T }>(
      `SELECT value FROM site_settings WHERE key = $1 LIMIT 1`,
      [key]
    );
    if (res.rows && res.rows.length > 0 && res.rows[0].value !== undefined) {
      return res.rows[0].value;
    }
  } catch {
    // Database unreachable or table missing; continue to local fallback
  }

  // 2. Local JSON file / default
  return getLocalSettings<T>(key, defaultValue);
}

/**
 * Saves a setting to the database and (where the filesystem is writable) a local JSON file.
 * Reports failure honestly: on serverless hosts a save only succeeds if the database accepted it.
 */
export async function saveSetting<T>(
  key: string,
  value: T
): Promise<{ success: boolean; error?: string; warning?: string }> {
  if (!isAllowedSettingKey(key)) {
    return { success: false, error: `Unknown setting key "${key}".` };
  }

  // 1. Database
  let dbOk = false;
  let dbError = '';
  try {
    await query(
      `
      INSERT INTO site_settings (key, value, updated_at)
      VALUES ($1, $2::jsonb, CURRENT_TIMESTAMP)
      ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP
    `,
      [key, JSON.stringify(value)]
    );
    dbOk = true;
  } catch (err) {
    dbError = err instanceof Error ? err.message : String(err);
  }

  // 2. Local JSON file: offline fallback. When the database accepted the write it is authoritative,
  //    so the repo's data/*.json files are left untouched (unless MIRROR_DB_TO_LOCAL=true).
  const localOk =
    dbOk && process.env.MIRROR_DB_TO_LOCAL !== 'true' ? false : await setLocalSettings<T>(key, value);

  if (!persistenceOk(localOk, dbOk)) {
    return {
      success: false,
      error: dbError ? `Could not save to the database: ${dbError}` : 'Could not save: no writable storage is available.',
    };
  }

  return {
    success: true,
    warning: dbOk ? undefined : `Saved locally only; database sync failed (${dbError || 'not configured'}).`,
  };
}

import { BrandConfig, DEFAULT_BRAND, sanitizeBrand } from './site-settings-types';

/** Brand name + logo, always returned in a safe, complete shape. */
export async function getBrand(): Promise<BrandConfig> {
  return sanitizeBrand({ ...DEFAULT_BRAND, ...(await getSetting<Partial<BrandConfig>>('site_brand', DEFAULT_BRAND)) });
}

/** Warranty / Terms page text, always returned in a safe, complete shape. */
export async function getLegalPage(key: LegalPageKey): Promise<LegalPageContent> {
  return sanitizeLegalPage(key, await getSetting<unknown>(key, null));
}
