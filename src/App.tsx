import { useState } from 'react';
import { Invoice } from './components/Invoice';
import { Positions } from './components/Positions';
import { StatusPanel } from './components/StatusPanel';
import raw from './data/order.json';
import { SCENARIOS, scenarioItems } from './data/scenarios';
import { summarize } from './domain/calc';
import { parseOrder } from './domain/parse';
import type { PaymentStatus, ProcessStatus } from './domain/types';
import { formatMoney } from './utils/currency';

const order = parseOrder(raw);

export default function App() {
  const [status, setStatus] = useState<ProcessStatus>('matching');
  const [payment, setPayment] = useState<PaymentStatus>(order.paymentStatus);
  const [notice, setNotice] = useState('');
  const scenario = SCENARIOS.find((s) => s.status === status) ?? SCENARIOS[1];
  const items = scenarioItems(scenario, order.items);
  const sum = summarize(items);
  const choose = (next: ProcessStatus) => {
    setStatus(next); setNotice('');
    if (!SCENARIOS.find((s) => s.status === next)?.payments.includes(payment)) setPayment('unpaid');
  };
  return (
    <>
      <header className="top"><span>Кабинет покупателя</span><span className="badge">Демо</span></header>
      <main>
        <div className="demo" role="group" aria-label="Демонстрационные настройки">
          <label>Демо: сценарий
            <select value={status} onChange={(e) => { const s = SCENARIOS.find((x) => x.status === e.target.value); if (s) choose(s.status); }}>
              {SCENARIOS.map((s) => <option key={s.status} value={s.status}>{s.label}</option>)}
            </select>
          </label>
          <label>Демо: оплата
            <select value={payment} disabled={scenario.payments.length < 2} onChange={(e) => setPayment(e.target.value === 'paid' ? 'paid' : 'unpaid')}>
              <option value="unpaid">Не оплачено</option><option value="paid">Оплачено</option>
            </select>
          </label>
        </div>
        <div className="title"><h1>Заявка №{order.number}</h1><p className={`pay ${payment}`}>Оплата: <b>{payment === 'paid' ? 'Оплачено (демо)' : 'Не оплачено'}</b></p></div>
        <p role="status" className="notice">{notice}</p>
        <div className="overview">
          <StatusPanel status={status} items={items} matched={sum.matched} onConfirm={() => { choose('confirmed'); setNotice('Демонстрация: заказ показан как подтверждённый. Данные никуда не отправлялись.'); }} />
          <aside>
            <section className="panel money" aria-labelledby="sum-title">
              <h2 id="sum-title">Предварительная стоимость подобранных позиций</h2>
              <p className="amount">{sum.amount === null ? 'Пока не рассчитана' : formatMoney(sum.amount)}</p>
              <dl><div><dt>Подобрано</dt><dd>{sum.matched} из {sum.total}</dd></div><div><dt>Ожидает подбора</dt><dd>{sum.pending} поз.</dd></div></dl>
              {sum.pending > 0 && <p className="note">Сумма не окончательная: стоимость неподобранных позиций ({sum.pending}) будет добавлена после подбора поставщика.</p>}
            </section>
            <Invoice number={order.invoice.number} url={order.invoice.url} issued={scenario.invoice} />
          </aside>
        </div>
        <Positions items={items} />
        <section className="panel" aria-labelledby="payer-title">
          <h2 id="payer-title">Плательщик</h2>
          <dl className="payer">
            {([['Организация', order.payer.name], ['ИНН', order.payer.inn], ['КПП', order.payer.kpp], ['Адрес', order.payer.address], ['Email', order.payer.email]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="note">Вымышленные учебные реквизиты. Не для реальных платежей.</p>
        </section>
      </main>
    </>
  );
}
