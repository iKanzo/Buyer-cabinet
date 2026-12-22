import { STATUS, STEPS } from '../domain/status';
import type { Item, ProcessStatus } from '../domain/types';

const HINTS = ['Список товаров у нас', 'Ищем товары поставщиков', 'Цены и сроки', 'Согласование с вами', 'Заказ зафиксирован'];
interface Props { status: ProcessStatus; items: Item[]; matched: number; onConfirm: () => void }

export function StatusPanel({ status, items, matched, onConfirm }: Props) {
  const s = STATUS[status];
  return (
    <section key={status} className="status" aria-labelledby="status-title">
      <h2 id="status-title">{s.title}</h2>
      <p className="lead">{s.now}</p>
      <div className={`action ${status === 'awaiting_customer' ? 'required' : ''}`}>
        <p><b>{status === 'awaiting_customer' ? 'Нужно ваше решение. ' : ''}{s.action}</b><span>{s.next}</span></p>
        {status === 'awaiting_customer' && <button className="button" onClick={onConfirm}>Подтвердить {matched} позиций (демо)</button>}
      </div>
      <p className="count"><strong>{matched} из {items.length}</strong> позиций подобрано</p>
      <nav className="map" aria-label="Карта позиций">
        {items.map((i) => <a key={i.id} href={`#pos-${i.id}`} className={i.status} aria-label={`Позиция ${i.id}: ${i.status === 'matched' ? 'подобрана' : 'ожидает подбора'}`}>{i.id}</a>)}
      </nav>
    </section>
  );
}

export function Progress({ status }: { status: ProcessStatus }) {
  const step = STATUS[status].step;
  return (
    <ol className="steps" aria-label="Этапы обработки заявки">
      {STEPS.map((name, n) => {
        const state = n < step || status === 'confirmed' ? 'done' : n === step ? 'current' : 'todo';
        return (
          <li key={name} className={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="node" aria-hidden="true">{state === 'done' ? '✓' : n + 1}</span>
            <b>{name}</b><small>{HINTS[n]}</small><em>{{ done: 'Пройден', current: 'Вы здесь', todo: 'Впереди' }[state]}</em>
          </li>
        );
      })}
    </ol>
  );
}
