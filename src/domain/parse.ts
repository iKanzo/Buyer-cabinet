import type { Item, Order } from './types';
import { matchedTotal } from './calc';

type Rec = Record<string, unknown>;
const fail = (m: string): never => { throw new Error(`Некорректные данные заявки: ${m}`); };
const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const rec = (v: unknown): Rec => (isRec(v) ? v : fail('ожидался объект'));
const str = (o: Rec, k: string): string => { const v = o[k]; return typeof v === 'string' && v ? v : fail(k); };
const int = (o: Rec, k: string): number => { const v = o[k]; return typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : fail(k); };

function parseItem(value: unknown): Item {
  const o = rec(value);
  const base = { id: int(o, 'id'), clientName: str(o, 'clientName'), quantity: int(o, 'quantity') || fail('quantity'), unit: str(o, 'unit') };
  if (o.status === 'pending') {
    const extra = ['supplierName', 'supplierSku', 'unitPriceKopecks', 'lineTotalKopecks', 'shippingEta'].some((k) => o[k] !== null);
    return extra ? fail(`позиция ${base.id}: у pending есть предложение`) : { ...base, status: 'pending' };
  }
  if (o.status !== 'matched') return fail('status');
  const item: Item = { ...base, status: 'matched', supplierName: str(o, 'supplierName'), supplierSku: str(o, 'supplierSku'), unitPriceKopecks: int(o, 'unitPriceKopecks'), lineTotalKopecks: int(o, 'lineTotalKopecks'), shippingEta: str(o, 'shippingEta') };
  return item.quantity * item.unitPriceKopecks === item.lineTotalKopecks ? item : fail(`сумма позиции ${item.id}`);
}

export function parseOrder(value: unknown): Order {
  const o = rec(value), p = rec(o.payer), inv = rec(o.invoice);
  const items = Array.isArray(o.items) ? o.items.map(parseItem) : fail('items');
  const totalKopecks = int(o, 'totalKopecks');
  if (matchedTotal(items) !== totalKopecks) fail('totalKopecks не равен сумме строк');
  if (int(o, 'totalCount') !== items.length || int(o, 'processedCount') !== items.filter((i) => i.status === 'matched').length) fail('счётчики позиций');
  const paymentStatus = o.paymentStatus === 'unpaid' || o.paymentStatus === 'paid' ? o.paymentStatus : fail('paymentStatus');
  return {
    number: str(o, 'number'), totalKopecks, paymentStatus, items,
    payer: { name: str(p, 'name'), inn: str(p, 'inn'), kpp: str(p, 'kpp'), address: str(p, 'address'), email: str(p, 'email') },
    invoice: { number: str(inv, 'number'), url: str(inv, 'url') },
  };
}
