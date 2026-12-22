import type { Item, PaymentStatus, ProcessStatus } from '../domain/types';
export interface Scenario { status: ProcessStatus; label: string; payments: PaymentStatus[]; invoice: boolean; offers: boolean }
export const SCENARIOS: Scenario[] = [
  { status: 'received', label: 'Только получена', payments: ['unpaid'], invoice: false, offers: false },
  { status: 'matching', label: 'Подбор (данные задания)', payments: ['unpaid'], invoice: true, offers: true },
  { status: 'partial_offer', label: 'Частичное предложение', payments: ['unpaid', 'paid'], invoice: true, offers: true },
  { status: 'awaiting_customer', label: 'Нужно ваше решение', payments: ['unpaid'], invoice: true, offers: true },
  { status: 'confirmed', label: 'Часть подтверждена', payments: ['unpaid', 'paid'], invoice: true, offers: true },
];
/** Скрывает предложения, ничего не выдумывая и не меняя исходный массив. */
export const scenarioItems = (s: Scenario, items: Item[]): Item[] =>
  s.offers ? items : items.map(({ id, clientName, quantity, unit }) => ({ id, clientName, quantity, unit, status: 'pending' }));
