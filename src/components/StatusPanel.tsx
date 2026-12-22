import { STATUS, STEPS } from '../domain/status';
import type { Item, ProcessStatus } from '../domain/types';

export function StatusPanel({ status, items, matched, onConfirm }: { status: ProcessStatus; items: Item[]; matched: number; onConfirm: () => void }) {
  const s = STATUS[status];
  return (
    <section className={`panel status ${status === 'awaiting_customer' ? 'attention' : ''}`} aria-labelledby="status-title">
      <h2 id="status-title">{s.title}</h2>
      <p>{s.now}</p>
      <p className="count"><strong>{matched} из {items.length}</strong> позиций подобрано</p>
      <div className="strip" aria-hidden="true">{items.map((i) => <a key={i.id} href={`#pos-${i.id}`} tabIndex={-1} className={i.status}>{i.id}</a>)}</div>
      <ol className="steps">
        {STEPS.map((name, n) => {
          const state = n < s.step || status === 'confirmed' ? 'done' : n === s.step ? 'current' : 'todo';
          return <li key={name} className={state} aria-current={state === 'current' ? 'step' : undefined}>{name}<small>{{ done: 'пройден', current: 'сейчас', todo: 'впереди' }[state]}</small></li>;
        })}
      </ol>
      <dl className="next"><div><dt>Что дальше</dt><dd>{s.next}</dd></div><div><dt>Нужно ли действие</dt><dd>{s.action}</dd></div></dl>
      {status === 'awaiting_customer' && <button className="button" onClick={onConfirm}>Подтвердить {matched} позиций (демо)</button>}
    </section>
  );
}
