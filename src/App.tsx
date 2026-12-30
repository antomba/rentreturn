import { useEffect, useState } from 'react';
import { ArrowUpRight, Lock, Settings } from 'lucide-react';
import { Dialog } from './components/Dialog';
import { SettingsDialog } from './components/SettingsDialog';
import { Notice } from './components/ui';
import { useApp, useI18n } from './hooks/useApp';
import { usePwa } from './hooks/usePwa';
import { useTheme } from './hooks/useTheme';
import { CalculatorPage } from './pages/CalculatorPage';
import { HTML_LANG } from './utils/translations';

export function App() {
  const { settings, notice, pendingDraft, resolvePending } = useApp();
  const { t } = useI18n();
  const pwa = usePwa();
  const [showInstall, setShowInstall] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  useTheme(settings.theme);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[settings.language];
    document.title = `Rentreturn · ${t('calculator')}`;
  }, [settings.language, t]);

  return (
    <div className="flex min-h-svh flex-col pr-[max(16px,env(safe-area-inset-right))] pb-[calc(60px+env(safe-area-inset-bottom))] pl-[max(16px,env(safe-area-inset-left))] sm:px-6 lg:pb-0">
      <header className="mx-auto flex min-h-[78px] w-full max-w-[1152px] items-center justify-between gap-1 border-b border-line pt-[env(safe-area-inset-top)] lg:min-h-[96px]">
        <a href="./" aria-label="Rentreturn" className="flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-[-0.8px] lg:text-[23px]">
          <svg aria-hidden="true" viewBox="0 0 512 512" className="size-[34px]"><rect width="512" height="512" rx="150" fill="#254c3b" /><path d="M166 354V166h52v32c13-24 35-37 64-37 9 0 16 1 23 3v53c-8-2-16-3-25-3-39 0-61 22-61 64v76z" fill="#f4f5f0" /><circle cx="336" cy="331" r="23" fill="#bdcda5" /></svg>
          <span>rentreturn<span className="text-accent">.</span></span>
        </a>
        <button type="button" aria-label={t('settings')} title={t('settings')} onClick={() => setShowSettings(true)} className="grid size-11 shrink-0 place-items-center rounded-[9px] text-muted hover:bg-hover"><Settings aria-hidden="true" size={19} /></button>
      </header>

      <main className="mx-auto w-full max-w-[1152px] flex-1 py-7 lg:py-9">
        <div role="status" className="space-y-3 not-empty:mb-6">
          {pwa.updateReady && <Notice><span className="flex flex-wrap items-center justify-between gap-3">{t('updateReady')}<button type="button" onClick={pwa.update} className="min-h-8 font-semibold underline underline-offset-4">{t('reload')}</button></span></Notice>}
          {notice && <Notice>{t(notice)}</Notice>}
        </div>
        <CalculatorPage />
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-[11px] text-muted"><Lock aria-hidden="true" size={13} />{t('privacy')}</p>
      </main>

      <footer className="mx-auto flex min-h-[72px] w-full max-w-[1152px] items-center justify-between gap-4 border-t border-line text-[11px] text-muted">
        <span role="status" className="flex items-center gap-2 leading-normal">
          {pwa.offline !== 'unsupported' && <>
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${pwa.offline === 'ready' ? 'bg-positive' : 'bg-muted/60'}`} />
            {t(pwa.offline === 'ready' ? 'offlineReady' : pwa.offline === 'failed' ? 'offlineFailed' : 'offlinePreparing')}
          </>}
        </span>
        {!pwa.installed && <button type="button" onClick={() => { if (!pwa.promptInstall()) setShowInstall(true); }} className="flex min-h-11 items-center gap-1.5 hover:underline">{t('install')}<ArrowUpRight aria-hidden="true" size={14} /></button>}
      </footer>

      {showSettings && <SettingsDialog onClose={() => setShowSettings(false)} />}
      {showInstall && <Dialog title={t('installTitle')} onClose={() => setShowInstall(false)} actions={[{ label: t('done'), tone: 'primary', onClick: () => setShowInstall(false) }]}>
        <p>{t('installApple')}</p><p>{t('installOther')}</p><p>{t('installOffline')}</p>
      </Dialog>}
      {pendingDraft && <Dialog title={t('discardTitle')} onClose={() => resolvePending(false)} actions={[
        { label: t('cancel'), onClick: () => resolvePending(false) },
        { label: t('discard'), tone: 'danger', onClick: () => resolvePending(true) }
      ]}><p>{t('discardText')}</p></Dialog>}
    </div>
  );
}
