import { describe, expect, it } from 'vitest';
import raw from '../data/order.json';
import { SCENARIOS, scenarioItems } from '../data/scenarios';
import { matchedTotal, summarize } from '../domain/calc';
import { parseOrder } from '../domain/parse';
import { canTransition, STATUS } from '../domain/status';
import { formatMoney } from '../utils/currency';

const order = parseOrder(raw);
const plain = (s: string) => s.replace(/\s/g, ' ');

describe('суммы и позиции', () => {
  it('считает только подобранные позиции', () => {
    expect(matchedTotal(order.items)).toBe(13_178_600);
    expect(summarize(order.items)).toMatchObject({ total: 10, matched: 9, pending: 1 });
    expect(matchedTotal([])).toBe(0);
    expect(matchedTotal(order.items.slice(0, 1))).toBe(1_630_400);
    expect(summarize(order.items.slice(9)).amount).toBeNull();
  });
  it('проверяет суммы строк', () => {
    const lines = order.items.flatMap((i) => (i.status === 'matched' ? [i.lineTotalKopecks] : []));
    expect(lines).toEqual([1630400, 2896000, 492000, 455000, 588000, 371000, 152000, 4870000, 1724200]);
  });
  it('форматирует копейки', () => {
    expect(plain(formatMoney(0))).toBe('0,00 ₽');
    expect(plain(formatMoney(203800))).toBe('2 038,00 ₽');
    expect(plain(formatMoney(13178600))).toBe('131 786,00 ₽');
  });
});
describe('валидация', () => {
  const [first, ...rest] = raw.items;
  it.each([
    ['чужой итог', { ...raw, totalKopecks: 1 }],
    ['отрицательное количество', { ...raw, items: [{ ...first, quantity: -8 }, ...rest] }],
    ['неверная строка', { ...raw, items: [{ ...first, lineTotalKopecks: 5 }, ...rest] }],
    ['неизвестный статус', { ...raw, items: [{ ...first, status: 'x' }, ...rest] }],
  ])('отклоняет: %s', (_, data) => expect(() => parseOrder(data)).toThrow());
});
describe('статусы', () => {
  it('переходы', () => {
    expect(canTransition('received', 'matching', order.items)).toBe(true);
    expect(canTransition('matching', 'offer_ready', order.items)).toBe(false);
    expect(canTransition('matching', 'offer_ready', order.items.slice(0, 9))).toBe(true);
    expect(canTransition('received', 'confirmed', order.items)).toBe(false);
    expect(canTransition('confirmed', 'matching', order.items)).toBe(false);
  });
  it('сценарии согласованы и не меняют источник', () => {
    for (const s of SCENARIOS) { expect(STATUS[s.status].next).toBeTruthy(); expect(s.status).not.toBe('offer_ready'); }
    expect(summarize(scenarioItems(SCENARIOS[0], order.items)).matched).toBe(0);
    expect(summarize(order.items).matched).toBe(9);
  });
});
