import { describe, expect, it } from 'vitest';
import raw from '../data/order.json';
import { applyApproval, emptyApproval, summarizeApproval, type Approval, type Decision } from '../domain/approval';
import { parseOrder } from '../domain/parse';

const { items } = parseOrder(raw);
const decide = (s: Approval, id: number, decision: Decision | null) => applyApproval(items, s, { type: 'decide', id, decision });

describe('согласование', () => {
  it('принимает, отклоняет, снимает решение без двойного учёта', () => {
    const before = JSON.stringify(items);
    const one = decide(emptyApproval, 1, 'accepted');
    expect(decide(one, 1, 'accepted')).toBe(one);
    expect(summarizeApproval(items, one)).toMatchObject({ amount: 1_630_400, undecided: 8 });
    expect(summarizeApproval(items, decide(one, 1, 'rejected'))).toMatchObject({ amount: null, undecided: 8 });
    expect(summarizeApproval(items, decide(one, 1, null)).undecided).toBe(9);
    expect(JSON.stringify(items)).toBe(before);
  });
  it('соблюдает запреты', () => {
    expect(decide(emptyApproval, 10, 'accepted')).toBe(emptyApproval);
    expect(applyApproval(items, emptyApproval, { type: 'confirm' })).toBe(emptyApproval);
    const done = applyApproval(items, decide(emptyApproval, 1, 'accepted'), { type: 'confirm' });
    expect(done.confirmed).toBe(true);
    expect(applyApproval(items, done, { type: 'confirm' })).toBe(done);
    expect(decide(done, 2, 'accepted')).toBe(done);
  });
});
