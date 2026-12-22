import type { Item } from '../domain/types';
import { formatMoney } from '../utils/currency';

const Cell = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="cell"><span className="label">{label}</span>{children}</div>;

export function Positions({ items }: { items: Item[] }) {
  return (
    <section className="panel" aria-labelledby="items-title">
      <h2 id="items-title">Товары по заявке</h2>
      <div className="row head" aria-hidden="true"><span>№</span><span>Запрошено и подобрано</span><span>Количество</span><span>Цена за единицу</span><span>Сумма</span><span>Срок отгрузки</span></div>
      <ol className="items">
        {items.map((i) => (
          <li key={i.id} id={`pos-${i.id}`} className={`row ${i.status}`}>
            <span className="num">{i.id}</span>
            <div className="names">
              <span className="label always">Вы запросили</span><p>{i.clientName}</p>
              <span className="label always">{i.status === 'matched' ? 'Мы предлагаем' : 'Предложение'}</span>
              {i.status === 'matched' ? <p><b>{i.supplierName}</b><small>Артикул {i.supplierSku}</small></p> : <p><b className="waiting">Подбираем поставщика</b></p>}
            </div>
            <Cell label="Количество">{i.quantity} {i.unit}</Cell>
            {i.status === 'matched' ? <>
              <Cell label="Цена за единицу">{formatMoney(i.unitPriceKopecks)}</Cell>
              <Cell label="Сумма"><b>{formatMoney(i.lineTotalKopecks)}</b></Cell>
              <Cell label="Срок отгрузки">{i.shippingEta}</Cell>
            </> : <>
              <div className="cell wide"><span className="label">Цена и сумма</span>Будет рассчитано после подбора</div>
              <Cell label="Срок отгрузки">Пока неизвестен</Cell>
            </>}
          </li>
        ))}
      </ol>
    </section>
  );
}
