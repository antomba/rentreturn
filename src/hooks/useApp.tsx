import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { exampleProperties } from '../services/examples';
import { KEYS, loadDraft, loadProperties, loadSettings, saveDraft, saveProperties, saveSettings } from '../services/storage';
import type { Property, Settings } from '../types';
import { draftFromProperty, emptyDraft, evaluateDraft, isDirty, reformatDraft, type Draft } from '../utils/draft';
import { formatMoney, formatNumber, formatPercent } from '../utils/format';
import { translate, type TranslationKey } from '../utils/translations';

type Notice = 'storageFailed' | 'storageUnreadable' | null;

interface AppState {
  properties: Property[];
  settings: Settings;
  draft: Draft;
  dirty: boolean;
  /** Changes when the calculator loads something else, so uncontrolled parts can reset. */
  draftKey: number;
  notice: Notice;
  pendingDraft: Draft | null;
  updateSettings(change: Partial<Settings>): void;
  setDraft(change: (draft: Draft) => Draft): void;
  /** Opens a property, or a blank form, asking first if unsaved changes would be lost. */
  openDraft(property: Property | null): void;
  resolvePending(discard: boolean): void;
  /** Saves the calculator. The caller checks that it is valid. */
  saveDraftAsProperty(): void;
  replaceProperties(properties: Property[]): void;
  duplicateProperty(property: Property): void;
  loadExamples(): void;
}

/** The form is at the top of the page; the property list is below it. */
const showForm = () => {
  scrollTo(0, 0);
  document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
};

const AppContext = createContext<AppState | null>(null);

// randomUUID needs a secure context, which a phone testing over plain http does not have.
const newId = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function AppProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => ({ loaded: loadProperties(), settings: loadSettings(), draft: loadDraft() }));
  const [properties, setProperties] = useState(initial.loaded.properties);
  const [settings, setSettings] = useState(initial.settings);
  const [draft, setDraftState] = useState(initial.draft);
  const [draftKey, setDraftKey] = useState(0);
  const [pendingDraft, setPendingDraft] = useState<Draft | null>(null);
  const [notice, setNotice] = useState<Notice>(
    initial.loaded.status === 'ok' ? null : initial.loaded.status === 'unreadable' ? 'storageUnreadable' : 'storageFailed');
  const latest = useRef({ properties, draft, settings });
  latest.current = { properties, draft, settings };

  const report = useCallback((saved: boolean) => {
    if (!saved) setNotice('storageFailed');
    else setNotice(current => current === 'storageFailed' ? null : current);
  }, []);

  const applyDraft = useCallback((next: Draft) => {
    setDraftState(next);
    setDraftKey(key => key + 1);
    setPendingDraft(null);
    report(saveDraft(next));
  }, [report]);

  /** Keeps an untouched calculator in step when its property changes elsewhere. */
  const adoptProperties = useCallback((next: Property[]) => {
    const { draft: current, properties: previous, settings: { language } } = latest.current;
    if (current.editingId !== null && !isDirty(current, previous)) {
      const updated = next.find(property => property.id === current.editingId);
      if (!updated) applyDraft(emptyDraft());
      else if (isDirty(current, next)) applyDraft(draftFromProperty(updated, language));
    }
    setProperties(next);
  }, [applyDraft]);

  const replaceProperties = useCallback((next: Property[]) => {
    adoptProperties(next);
    report(saveProperties(next));
  }, [adoptProperties, report]);

  useEffect(() => {
    // Another tab saved. A null key means storage was cleared.
    const sync = (event: StorageEvent) => {
      if (event.key === KEYS.properties || event.key === null) adoptProperties(loadProperties().properties);
      if (event.key === KEYS.settings) setSettings(loadSettings());
    };
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, [adoptProperties]);

  const dirty = useMemo(() => isDirty(draft, properties), [draft, properties]);

  const state: AppState = {
    properties, settings, draft, dirty, draftKey, notice, pendingDraft, replaceProperties,
    updateSettings(change) {
      const next = { ...settings, ...change };
      setSettings(next);
      const nextDraft = change.language ? reformatDraft(draft, change.language) : draft;
      setDraftState(nextDraft);
      const stored = saveDraft(nextDraft);
      report(saveSettings(next) && stored);
    },
    setDraft(change) {
      const next = change(latest.current.draft);
      latest.current.draft = next;
      setDraftState(next);
      report(saveDraft(next));
    },
    openDraft(property) {
      const next = property ? draftFromProperty(property, settings.language) : emptyDraft();
      const alreadyOpen = property !== null && property.id === draft.editingId;
      if (dirty && !alreadyOpen) {
        setPendingDraft(next);
        return;
      }
      if (!alreadyOpen) applyDraft(next);
      showForm();
    },
    resolvePending(discard) {
      if (discard && pendingDraft) {
        applyDraft(pendingDraft);
        showForm();
      } else setPendingDraft(null);
    },
    saveDraftAsProperty() {
      const { values, scenarios } = evaluateDraft(draft);
      const now = new Date().toISOString();
      const existing = properties.find(property => property.id === draft.editingId);
      const saved: Property = {
        id: existing?.id ?? newId(), name: draft.name.trim(), location: draft.location.trim(), values, scenarios,
        createdAt: existing?.createdAt ?? now, updatedAt: now
      };
      const next = existing ? properties.map(property => property.id === saved.id ? saved : property) : [...properties, saved];
      const nextDraft = { ...draft, editingId: saved.id };
      setProperties(next);
      setDraftState(nextDraft);
      const stored = saveProperties(next);
      report(saveDraft(nextDraft) && stored);
    },
    duplicateProperty(property) {
      const now = new Date().toISOString();
      const copy = { ...structuredClone(property), id: newId(), name: translate(settings.language, 'copyName', { name: property.name }), createdAt: now, updatedAt: now };
      replaceProperties(properties.flatMap(item => item.id === property.id ? [item, copy] : [item]));
    },
    loadExamples() {
      const known = new Set(properties.map(property => property.id));
      replaceProperties([...properties, ...exampleProperties().filter(property => !known.has(property.id))]);
    }
  };
  return <AppContext value={state}>{children}</AppContext>;
}

export function useApp(): AppState {
  const state = useContext(AppContext);
  if (!state) throw new Error('useApp needs AppProvider');
  return state;
}

/** Text and number formatting in the current language. */
export function useI18n() {
  const { language } = useApp().settings;
  return useMemo(() => ({
    language,
    t: (key: TranslationKey, params?: Record<string, string | number>) => translate(language, key, params),
    money: (value: number | null) => formatMoney(value, language),
    percent: (value: number | null) => formatPercent(value, language),
    number: (value: number | null) => formatNumber(value, language)
  }), [language]);
}
