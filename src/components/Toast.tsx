import { useEffect } from 'react';
export interface Message { key: number; text: string; error?: boolean }

export function Toast({ message, onClose }: { message: Message | null; onClose: () => void }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [message, onClose]);
  return (
    <div className="toasts" aria-live="polite">
      {message && <div className={`toast ${message.error ? 'error' : ''}`} role={message.error ? 'alert' : 'status'}><p>{message.text}</p><button aria-label="Закрыть уведомление" onClick={onClose}>×</button></div>}
    </div>
  );
}
