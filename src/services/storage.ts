import { HORIZONS } from '../calculations/defaults';
import type { Property, Settings } from '../types';
import { emptyDraft, type Draft } from '../utils/draft';
import { readProperty } from './schema';

// GitHub Pages projects of one account share an origin, so every key carries the app name.
export const KEYS = {
  properties: 'rentreturn.properties',
  setAside: 'rentreturn.properties.unreadable',
  settings: 'rentreturn.settings',
  draft: 'rentreturn.draft'
};

export const DEFAULT_SETTINGS: Settings = { language: 'EN', theme: 'system', horizon: 10 };

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadProperties(): { properties: Property[]; status: 'ok' | 'unreadable' | 'unavailable' } {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEYS.properties);
  } catch {
    return { properties: [], status: 'unavailable' };
  }
  if (raw === null) return { properties: [], status: 'ok' };
  let items: unknown;
  try {
    items = (JSON.parse(raw) as { properties?: unknown } | null)?.properties;
  } catch {
    items = null;
  }
  const properties = Array.isArray(items) ? items.map(readProperty).filter(item => item !== null) : [];
  if (Array.isArray(items) && properties.length === items.length) return { properties, status: 'ok' };
  // Keep the original text so the next save cannot destroy it.
  try {
    localStorage.setItem(KEYS.setAside, raw);
  } catch { /* Storage is full; the notice still tells the user. */ }
  return { properties, status: 'unreadable' };
}

export const saveProperties = (properties: Property[]): boolean => write(KEYS.properties, { version: 1, properties });

export function loadSettings(): Settings {
  const saved = read(KEYS.settings) as Partial<Settings> | null;
  return {
    language: saved && ['EN', 'EE', 'RU'].includes(saved.language!) ? saved.language! : DEFAULT_SETTINGS.language,
    theme: saved && ['system', 'light', 'dark'].includes(saved.theme!) ? saved.theme! : DEFAULT_SETTINGS.theme,
    horizon: saved && HORIZONS.includes(saved.horizon!) ? saved.horizon! : DEFAULT_SETTINGS.horizon
  };
}
export const saveSettings = (settings: Settings): boolean => write(KEYS.settings, settings);

export function loadDraft(): Draft {
  const draft = emptyDraft();
  const saved = read(KEYS.draft) as Partial<Draft> | null;
  if (!saved || typeof saved !== 'object') return draft;
  const copyStrings = (target: Record<string, string>, source: unknown) => {
    if (!source || typeof source !== 'object') return;
    for (const key of Object.keys(target)) {
      const value = (source as Record<string, unknown>)[key];
      if (typeof value === 'string') target[key] = value;
    }
  };
  if (typeof saved.editingId === 'string') draft.editingId = saved.editingId;
  if (typeof saved.name === 'string') draft.name = saved.name;
  if (typeof saved.location === 'string') draft.location = saved.location;
  copyStrings(draft.fields, saved.fields);
  copyStrings(draft.scenarios.conservative, saved.scenarios?.conservative);
  copyStrings(draft.scenarios.base, saved.scenarios?.base);
  copyStrings(draft.scenarios.optimistic, saved.scenarios?.optimistic);
  return draft;
}
export const saveDraft = (draft: Draft): boolean => write(KEYS.draft, draft);
