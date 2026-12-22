import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityTimeline } from './components/ActivityTimeline';
import { ApprovalDialog } from './components/ApprovalDialog';
import { ApprovalPanel } from './components/ApprovalPanel';
import { Toast, type Message } from './components/Toast';
import { applyApproval, emptyApproval, fixedApproval, summarizeApproval, type ApprovalAction, type Decision } from './domain/approval';
import { canTransition, STATUS } from './domain/status';
import { Invoice } from './components/Invoice';
import { Positions } from './components/Positions';
import { Progress, StatusPanel } from './components/StatusPanel';
import raw from './data/order.json';
import { SCENARIOS, scenarioItems } from './data/scenarios';
import { summarize } from './domain/calc';
import { parseOrder } from './domain/parse';
import type { PaymentStatus, ProcessStatus } from './domain/types';
import { formatMoney } from './utils/currency';

const order = parseOrder(raw);

function DemoMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const restore = () => toggle.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); restore(); } };
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Node) || root.current?.contains(e.target)) return;
      const active = document.activeElement;
      if (active === document.body || root.current?.contains(active)) restore();
      setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }, [open]);
  return (
    <div className="demo" ref={root} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <button ref={toggle} type="button" className="demo-toggle" aria-expanded={open} aria-controls="demo-panel" onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        <span className="dot" aria-hidden="true" />Демо-режим
      </button>
      <div id="demo-panel" className="demo-panel" role="group" aria-label="Демонстрационные настройки" hidden={!open}>{children}</div>
    </div>
  );
}

export default function App() {
  const [status, setStatus] = useState<ProcessStatus>('matching');
  const [payment, setPayment] = useState<PaymentStatus>(order.paymentStatus);
  const [approval, setApproval] = useState(emptyApproval);
  const [review, setReview] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const notify = (text: string, error = false) => setMessage((m) => ({ key: (m?.key ?? 0) + 1, text, error }));
  const closeToast = useCallback(() => setMessage(null), []);
  const scenario = SCENARIOS.find((s) => s.status === status) ?? SCENARIOS[1];
  const items = scenarioItems(scenario, order.items);
  const sum = summarize(items);
  const choose = (next: ProcessStatus) => {
    const dirty = approval.events.length > 0;
    setStatus(next); setReview(false);
    setApproval(next === 'confirmed' ? fixedApproval(order.items) : emptyApproval);
    if (dirty) notify('Сценарий изменён: решения и история сброшены.');
    else setMessage(null);
    setPayment('unpaid');
  };
  const enabled = scenario.offers && status !== 'confirmed' && !approval.confirmed;
  const choice = summarizeApproval(items, approval);
  const dispatch = (action: ApprovalAction) => {
    const next = applyApproval(items, approval, action);
    if (next === approval) { notify('Действие недоступно.', true); return false; }
    setApproval(next);
    return true;
  };
  const decide = (id: number, decision: Decision | null) => {
    const changed = approval.decisions[id] !== undefined;
    if (dispatch({ type: 'decide', id, decision })) notify(changed ? `Решение по позиции ${id} изменено.` : `Позиция ${id} ${decision === 'accepted' ? 'принята' : 'отклонена'}.`);
  };
  const confirm = () => {
    if (!dispatch({ type: 'confirm' })) return;
    setReview(false);
    if (canTransition(status, 'confirmed', items)) setStatus('confirmed');
    notify('Выбор подтверждён (демо). Данные никуда не отправлены.');
    setTimeout(() => document.getElementById('approval-title')?.focus(), 0);
  };
  const reset = () => { choose('matching'); setPayment(order.paymentStatus); notify('Демонстрация сброшена.'); };
  const action = approval.confirmed ? 'Решение зафиксировано (демо).'
    : !enabled ? STATUS[status].action
    : status === 'awaiting_customer' ? 'Нужно ваше решение по предложению.'
    : 'Можно частично согласовать готовые позиции, пока идёт подбор.';
  const nextStep = payment === 'paid' ? 'Оплата отмечена (демо). Отгрузка подтверждённых позиций в указанные сроки.' : STATUS[status].next;
  return (
    <>
      <header className="top">
        <span className="brand">Кабинет покупателя<small>{order.payer.name}</small></span>
        <DemoMenu>
          <label>Сценарий заявки
            <select value={status} onChange={(e) => { const s = SCENARIOS.find((x) => x.status === e.target.value); if (s) choose(s.status); }}>
              {SCENARIOS.map((s) => <option key={s.status} value={s.status}>{s.label}</option>)}
            </select>
          </label>
          <label>Статус оплаты
            <select value={payment} disabled={!approval.confirmed} aria-describedby={approval.confirmed ? undefined : 'pay-hint'} onChange={(e) => setPayment(e.target.value === 'paid' ? 'paid' : 'unpaid')}>
              <option value="unpaid">Не оплачено</option><option value="paid">Оплачено</option>
            </select>
          </label>
          {!approval.confirmed && <small id="pay-hint">«Оплачено» доступно после подтверждения выбора.</small>}
          <button type="button" className="reset" onClick={reset}>Сбросить демонстрацию</button>
        </DemoMenu>
      </header>
      <main>
        <div className="hero">
          <div className="wrap">
            <h1>Заявка <span>№{order.number}</span></h1>
            <StatusPanel status={status} items={items} matched={sum.matched} action={action} next={nextStep} canDecide={enabled} />
            <section className="money" aria-labelledby="sum-title">
              <h2 id="sum-title">Предварительная стоимость подобранных позиций</h2>
              <p className="amount">{sum.amount === null ? 'Пока не рассчитана' : formatMoney(sum.amount)}</p>
              {sum.pending > 0 && <p>Сумма может измениться. Ожидает подбора: {sum.pending} поз., их стоимость будет добавлена позже.</p>}
              <p className={`pay ${payment}`}><span>Оплата</span><b>{payment === 'paid' ? 'Оплачено (демо)' : 'Не оплачено'}</b></p>
              <a className="jump" href="#documents">Перейти к счёту</a>
            </section>
          </div>
        </div>
        <div className="wrap">
          <Progress status={status} />
          <Positions items={items} approval={approval} enabled={enabled} onDecide={decide} />
          <ApprovalPanel sum={choice} confirmed={approval.confirmed} enabled={enabled} onReview={() => (choice.amount === null ? notify('Нельзя подтвердить пустой выбор: примите хотя бы одну позицию.', true) : setReview(true))} />
          <ActivityTimeline status={status} events={approval.events} preset={approval.confirmed && approval.events.length === 0} />
          <div className="documents" id="documents">
            <Invoice number={order.invoice.number} url={order.invoice.url} issued={scenario.invoice} />
            <section className="payer" aria-labelledby="payer-title">
              <h2 id="payer-title">Плательщик</h2>
              <dl>
                {([['Организация', order.payer.name], ['ИНН', order.payer.inn], ['КПП', order.payer.kpp], ['Адрес', order.payer.address], ['Email', order.payer.email]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <p className="note">Вымышленные учебные реквизиты. Не для реальных платежей.</p>
            </section>
          </div>
        </div>
      </main>
      <a className="dock" href="#approval"><span>Принято: {choice.accepted.length} из {choice.matched}<b>{choice.amount === null ? 'ничего не выбрано' : formatMoney(choice.amount)}</b></span><span>К решению</span></a>
      {review && <ApprovalDialog sum={choice} onClose={() => setReview(false)} onConfirm={confirm} />}
      <Toast key={message?.key} message={message} onClose={closeToast} />
    </>
  );
}
