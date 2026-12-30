import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

// The browser can offer installation before React mounts.
let installEvent: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const setInstallEvent = (event: InstallPromptEvent | null) => {
  installEvent = event;
  listeners.forEach(listener => listener());
};
addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  setInstallEvent(event as InstallPromptEvent);
});
addEventListener('appinstalled', () => setInstallEvent(null));

export type OfflineStatus = 'preparing' | 'ready' | 'failed' | 'unsupported';

export function usePwa() {
  const [offline, setOffline] = useState<OfflineStatus>(import.meta.env.PROD && 'serviceWorker' in navigator ? 'preparing' : 'unsupported');
  const [, refresh] = useState(0);
  const { needRefresh: [updateReady], updateServiceWorker } = useRegisterSW({ onRegisterError: () => setOffline('failed') });

  useEffect(() => {
    const listener = () => refresh(count => count + 1);
    listeners.add(listener);
    // Resolves once a worker has finished caching and is active.
    if (offline === 'preparing') void navigator.serviceWorker.ready.then(() => setOffline('ready'));
    return () => { listeners.delete(listener); };
  }, []);

  return {
    offline,
    updateReady,
    update: () => void updateServiceWorker(true),
    installed: matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true,
    /** Shows the browser's own prompt. Returns false when there is none. */
    promptInstall(): boolean {
      if (!installEvent) return false;
      void installEvent.prompt();
      setInstallEvent(null);
      return true;
    }
  };
}
