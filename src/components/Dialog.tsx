import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../hooks/useApp';

interface Action {
  label: string;
  onClick(): void;
  tone?: 'primary' | 'danger';
}

/** Modal question or message. Escape and the close button both call onClose. */
export function Dialog({ title, children, actions, onClose }: { title: string; children: ReactNode; actions: Action[]; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { t } = useI18n();
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={event => { event.preventDefault(); onClose(); }}
      className="card max-h-[calc(100svh-32px)] w-[calc(100%-32px)] max-w-[430px] overflow-auto p-7 text-ink">
      <div className="-mt-2 flex items-center justify-between gap-3">
        <h2 id={id} className="font-serif text-2xl leading-tight tracking-tight">{title}</h2>
        <button type="button" aria-label={t('close')} onClick={onClose} className="-mr-2.5 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-hover"><X size={20} /></button>
      </div>
      <div className="mt-2 mb-6 space-y-3 text-[13px] leading-relaxed text-muted">{children}</div>
      <div className="flex flex-wrap gap-2">
        {actions.map(action => (
          <button key={action.label} type="button" onClick={action.onClick} className={`btn flex-1 ${action.tone === 'primary' ? 'btn-primary' : action.tone === 'danger' ? 'btn-danger' : ''}`}>{action.label}</button>
        ))}
      </div>
    </dialog>
  );
}
