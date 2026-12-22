import { useEffect, useRef } from 'react';
import type { summarizeApproval } from '../domain/approval';
import { formatMoney } from '../utils/currency';

interface Props { sum: ReturnType<typeof summarizeApproval>; onClose: () => void; onConfirm: () => void }

export function ApprovalDialog({ sum, onClose, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    return () => { if (typeof d.close === 'function') d.close(); };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <h2 id="dialog-title">Подтвердить выбор?</h2>
      <p>Принимаете позиций: {sum.accepted.length}</p>
      <ul>{sum.accepted.map((i) => <li key={i.id}>{i.id}. {i.supplierName}, {i.quantity} {i.unit}: {formatMoney(i.lineTotalKopecks)}</li>)}</ul>
      <p className="dialog-sum">Сумма: <b>{formatMoney(sum.amount ?? 0)}</b></p>
      <p>Отклонено: {sum.rejected.length}. Без решения (не войдут): {sum.undecided}.</p>
      {sum.waiting.map((i) => <p key={i.id}>Ожидает подбора: {i.clientName}</p>)}
      <p className="note">Демонстрация: заказ не отправляется, оплата не выполняется. Изменить решение после подтверждения нельзя.</p>
      <div className="buttons"><button className="button secondary" onClick={onClose}>Вернуться</button><button className="button" onClick={onConfirm}>Подтвердить (демо)</button></div>
    </dialog>
  );
}
