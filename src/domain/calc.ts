import type { Item } from './types';
export const matchedTotal = (items: Item[]): number => items.reduce((sum, i) => (i.status === 'matched' ? sum + i.lineTotalKopecks : sum), 0);
export function summarize(items: Item[]) {
  const matched = items.filter((i) => i.status === 'matched').length;
  return { total: items.length, matched, pending: items.length - matched, amount: matched ? matchedTotal(items) : null };
}
