import type { BuyerEvent } from '../domain/approval';
import type { ProcessStatus } from '../domain/types';
import { STATUS } from '../domain/status';

const describe = (e: BuyerEvent): string => {
  if (e.type === 'confirmed') return `Вы подтвердили позиции (${e.count}). Решение зафиксировано в демонстрации`;
  const what = { accepted: 'приняли предложение', rejected: 'отклонили предложение', cleared: 'сняли решение', changed: `изменили решение на «${e.to === 'accepted' ? 'принято' : 'отклонено'}»` }[e.type];
  return `Вы ${what} по позиции ${e.id}`;
};

export function ActivityTimeline({ status, events }: { status: ProcessStatus; events: BuyerEvent[] }) {
  const step = STATUS[status].step;
  const system = ['Заявка получена', ...(step > 0 ? ['Начат подбор товаров', 'Предложения по подобранным позициям доступны вам'] : [])];
  return (
    <section className="history" aria-labelledby="history-title">
      <h2 id="history-title">История заявки</h2>
      <ol>
        {system.map((t) => <li key={t}>{t}</li>)}
        {events.map((e, n) => <li key={n} className="mine">{describe(e)}</li>)}
      </ol>
    </section>
  );
}
