import type { Approval, Decision } from '../domain/approval';
import type { Item } from '../domain/types';
import { formatMoney } from '../utils/currency';

interface Props { items: Item[]; approval: Approval; enabled: boolean; onDecide: (id: number, decision: Decision | null) => void }
const LABEL = { accepted: 'Принято', rejected: 'Отклонено' };

export function Positions({ items, approval, enabled, onDecide }: Props) {
  return (
    <section className="positions" aria-labelledby="items-title">
      <h2 id="items-title">Что вы запросили и что мы предлагаем</h2>
      <ol>
        {items.map((i) => (
          <li key={i.id} id={`pos-${i.id}`} className={`position ${i.status} ${approval.decisions[i.id] ?? ''}`} tabIndex={-1}>
            <span className="num">{i.id}</span>
            <div className="request"><span className="label">Ваш запрос</span><p>{i.clientName}</p><b className="qty">{i.quantity} {i.unit}</b></div>
            <div className="offer">
              <span className="label">Предложение поставщика</span>
              {i.status === 'matched'
                ? <><p>{i.supplierName}</p><small>Артикул {i.supplierSku}</small><small className="eta">Отгрузка: {i.shippingEta}</small></>
                : <><p>Подбираем поставщика</p><small>Срок отгрузки пока неизвестен</small></>}
            </div>
            <div className="price">
              {i.status === 'matched'
                ? <><strong>{formatMoney(i.lineTotalKopecks)}</strong><small>{formatMoney(i.unitPriceKopecks)} за {i.unit}</small></>
                : <small>Цена и сумма будут рассчитаны после подбора</small>}
            </div>
            <div className="decide">
              {i.status === 'pending' ? <span>Согласовать нельзя: предложения пока нет</span> : <>
                <b>{approval.decisions[i.id] ? LABEL[approval.decisions[i.id] ?? 'accepted'] : enabled ? 'Ожидает решения' : 'Без решения'}</b>
                {enabled && (['accepted', 'rejected'] as const).map((d) => {
                  const on = approval.decisions[i.id] === d;
                  return <button key={d} className={d} aria-pressed={on} aria-label={`${d === 'accepted' ? 'Принять' : 'Отклонить'} позицию ${i.id}`} onClick={() => onDecide(i.id, on ? null : d)}>{d === 'accepted' ? 'Принять' : 'Отклонить'}</button>;
                })}
              </>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
