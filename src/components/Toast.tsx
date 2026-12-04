import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export type ToastMessage = { id: string; title: string; message?: string; kind: ToastKind; durationMs?: number };

type ToastContextValue = { toast: (title: string, options?: { message?: string; kind?: ToastKind; durationMs?: number }) => void; dismiss: (id: string) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((title: string, options: { message?: string; kind?: ToastKind; durationMs?: number } = {}) => {
    const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    const kind = options.kind ?? 'info';
    setToasts((items) => [...items, { id, title, message: options.message, kind, durationMs: options.durationMs ?? 4200 }]);
  }, []);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((item) => window.setTimeout(() => dismiss(item.id), item.durationMs ?? 4200));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [toasts, dismiss]);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-atomic="false" aria-label="Notificações">
        {toasts.map((item) => (
          <div key={item.id} className={`toast toast-${item.kind}`} role={item.kind === 'error' ? 'alert' : 'status'}>
            <div>
              <strong>{item.title}</strong>
              {item.message && <p>{item.message}</p>}
            </div>
            <button type="button" className="icon-button" aria-label="Fechar notificação" onClick={() => dismiss(item.id)}>✕</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast deve ser usado dentro de ToastProvider');
  return context;
}
