import type { Item } from '../domain/types';
import { formatMoney } from '../utils/currency';

export function Positions({ items }: { items: Item[] }) {
  return (
    <section className="positions" aria-labelledby="items-title">
      <h2 id="items-title">Что вы запросили и что мы предлагаем</h2>
      <ol>
        {items.map((i) => (
          <li key={i.id} id={`pos-${i.id}`} className={`position ${i.status}`} tabIndex={-1}>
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
          </li>
        ))}
      </ol>
    </section>
  );
}
