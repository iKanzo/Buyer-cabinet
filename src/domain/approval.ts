import { matchedTotal } from './calc';
import type { Item, MatchedItem } from './types';

export type Decision = 'accepted' | 'rejected';
export type BuyerEvent = { type: Decision | 'cleared' | 'changed'; id: number; to?: Decision } | { type: 'confirmed'; count: number };
export interface Approval { decisions: Partial<Record<number, Decision>>; confirmed: boolean; events: BuyerEvent[] }
export type ApprovalAction = { type: 'decide'; id: number; decision: Decision | null } | { type: 'confirm' };

export const emptyApproval: Approval = { decisions: {}, confirmed: false, events: [] };
const offers = (items: Item[]) => items.filter((i): i is MatchedItem => i.status === 'matched');

export function summarizeApproval(items: Item[], { decisions }: Approval) {
  const matched = offers(items);
  const accepted = matched.filter((i) => decisions[i.id] === 'accepted');
  const rejected = matched.filter((i) => decisions[i.id] === 'rejected');
  return {
    matched: matched.length, accepted, rejected,
    undecided: matched.length - accepted.length - rejected.length,
    waiting: items.filter((i) => i.status === 'pending'),
    amount: accepted.length ? matchedTotal(accepted) : null,
  };
}

/** Запрещённое действие возвращает то же состояние. */
export function applyApproval(items: Item[], state: Approval, action: ApprovalAction): Approval {
  if (state.confirmed) return state;
  if (action.type === 'confirm') {
    const count = summarizeApproval(items, state).accepted.length;
    return count ? { ...state, confirmed: true, events: [...state.events, { type: 'confirmed', count }] } : state;
  }
  const { id, decision } = action;
  const previous = state.decisions[id] ?? null;
  if (previous === decision || !offers(items).some((i) => i.id === id)) return state;
  const decisions = { ...state.decisions };
  if (decision) decisions[id] = decision; else delete decisions[id];
  const event: BuyerEvent = !decision ? { type: 'cleared', id } : previous ? { type: 'changed', id, to: decision } : { type: decision, id };
  return { ...state, decisions, events: [...state.events, event] };
}

/** Состояние для демо-сценария, где выбор уже зафиксирован. */
export const fixedApproval = (items: Item[]): Approval =>
  ({ decisions: Object.fromEntries(offers(items).map((i) => [i.id, 'accepted' as const])), confirmed: true, events: [] });
