import type { BuyerEvent } from '../domain/approval';
import type { ProcessStatus } from '../domain/types';
import { STATUS } from '../domain/status';

const describe = (e: BuyerEvent): string => {
  if (e.type === 'confirmed') return `Вы подтвердили позиции (${e.count}). Решение зафиксировано в демонстрации`;
  const what = { accepted: 'приняли предложение', rejected: 'отклонили предложение', cleared: 'сняли решение', changed: `изменили решение на «${e.to === 'accepted' ? 'принято' : 'отклонено'}»` }[e.type];
  return `Вы ${what} по позиции ${e.id}`;
};

export function ActivityTimeline({ status, events, preset }: { status: ProcessStatus; events: BuyerEvent[]; preset: boolean }) {
  const step = STATUS[status].step;
  const system = ['Заявка получена', ...(step > 0 ? ['Начат подбор товаров', 'Предложения по подобранным позициям доступны вам'] : []), ...(preset ? ['Решение зафиксировано условиями демо-сценария'] : [])];
  const entries = [
    ...system.map((text) => ({ text, kind: 'system' })),
    ...events.map((e) => ({ text: describe(e), kind: e.type === 'confirmed' ? 'buyer confirm' : 'buyer' })),
  ];
  return (
    <section className="history" aria-labelledby="history-title">
      <h2 id="history-title">История заявки</h2>
      <p className="history-note">Этапы обработки заявки и ваши действия по порядку.</p>
      <ol>
        {entries.map(({ text, kind }, n) => {
          const latest = n === entries.length - 1;
          const group = n === 0 ? 'Обработка заявки' : n === system.length ? 'Ваши действия' : null;
          return (
            <li key={n} className={`event ${kind} ${latest ? 'latest' : ''}`} aria-current={latest ? 'true' : undefined}>
              {group && <span className="event-group">{group}</span>}
              <span className="event-text">{text}{latest && <small>Последнее событие</small>}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
