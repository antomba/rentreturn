import { useRef, useState, type ChangeEvent } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { Dialog } from './Dialog';
import { Segmented } from './ui';
import { useApp, useI18n } from '../hooks/useApp';
import { downloadBackup, mergeProperties, parseBackup } from '../services/backup';
import type { Language, Property, Theme } from '../types';

const LANGUAGES: { value: Language; label: string }[] = [{ value: 'EN', label: 'English' }, { value: 'EE', label: 'Eesti' }, { value: 'RU', label: 'Русский' }];

export function SettingsDialog({ onClose }: { onClose(): void }) {
  const { settings, updateSettings, properties, replaceProperties } = useApp();
  const { t } = useI18n();
  const fileRef = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<Property[] | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);
  const themes: { value: Theme; label: string }[] = [{ value: 'system', label: t('themeSystem') }, { value: 'light', label: t('themeLight') }, { value: 'dark', label: t('themeDark') }];

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage(null);
    let text: string;
    try {
      text = await file.text();
    } catch {
      setMessage({ text: t('importRead'), failed: true });
      return;
    } finally {
      // Lets the same file be chosen again.
      if (fileRef.current) fileRef.current.value = '';
    }
    const result = parseBackup(text);
    if (result.ok) setIncoming(result.properties);
    else setMessage({ failed: true, text: result.reason === 'property' ? t('importProperty', { n: result.position ?? 0 }) : t(result.reason === 'version' ? 'importVersion' : 'importFormat') });
  };
  const finishImport = (next: Property[]) => {
    replaceProperties(next);
    setMessage({ text: t('imported', { n: incoming!.length }), failed: false });
    setIncoming(null);
  };
  const updated = incoming?.filter(item => properties.some(property => property.id === item.id)).length ?? 0;

  // Confirmations replace the settings, so dialogs never stack.
  if (incoming) return (
    <Dialog title={t('importTitle')} onClose={() => setIncoming(null)} actions={[
      { label: t('merge'), tone: 'primary', onClick: () => finishImport(mergeProperties(properties, incoming)) },
      { label: t('replace'), tone: 'danger', onClick: () => finishImport(incoming) }
    ]}><p>{t('importText', { added: incoming.length - updated, updated })}</p></Dialog>
  );
  if (confirmDelete) return (
    <Dialog title={t('deleteAllTitle')} onClose={() => setConfirmDelete(false)} actions={[
      { label: t('cancel'), onClick: () => setConfirmDelete(false) },
      { label: t('deleteAll'), tone: 'danger', onClick: () => { replaceProperties([]); setMessage(null); setConfirmDelete(false); } }
    ]}><p>{t('deleteAllText', { n: properties.length })}</p></Dialog>
  );
  return (
    <Dialog title={t('settings')} onClose={onClose} actions={[{ label: t('done'), tone: 'primary', onClick: onClose }]}>
      <div className="text-ink">
        <p className="mt-5 mb-2 text-xs font-semibold">{t('language')}</p>
        <div className="flex"><Segmented label={t('language')} value={settings.language} options={LANGUAGES} onChange={language => { setMessage(null); updateSettings({ language }); }} /></div>
        <p className="mt-5 mb-2 text-xs font-semibold">{t('theme')}</p>
        <div className="flex"><Segmented label={t('theme')} value={settings.theme} options={themes} onChange={theme => updateSettings({ theme })} /></div>
        <p className="mt-6 border-t border-line pt-5 text-xs font-semibold">{t('data')}</p>
        <p className="mt-1.5 mb-4 text-xs text-muted">{t('dataText')}</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={!properties.length} onClick={() => downloadBackup(properties)} className="btn disabled:opacity-50"><Download aria-hidden="true" />{t('exportData')}</button>
          <button type="button" onClick={() => fileRef.current?.click()} className="btn"><Upload aria-hidden="true" />{t('importData')}</button>
          <input ref={fileRef} type="file" accept=".json,application/json" aria-label={t('importData')} onChange={readFile} className="hidden" />
          <button type="button" disabled={!properties.length} onClick={() => setConfirmDelete(true)} className="btn btn-danger col-span-2 disabled:opacity-50"><Trash2 aria-hidden="true" />{t('deleteAll')}</button>
        </div>
        <p role="status" className={`mt-3 text-xs ${message?.failed ? 'text-negative' : 'text-positive'}`}>{message?.text}</p>
      </div>
    </Dialog>
  );
}
