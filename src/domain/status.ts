import type { Item, ProcessStatus } from './types';

export const STEPS = ['Заявка получена', 'Подбор товаров', 'Предложение', 'Ваше решение', 'Подтверждение'];
export const STATUS: Record<ProcessStatus, { title: string; now: string; next: string; action: string; step: number }> = {
  received: { title: 'Заявка получена', step: 0, now: 'Заявка зарегистрирована, подбор ещё не начат.', next: 'Сотрудники начнут подбирать товары поставщиков.', action: 'От вас ничего не требуется.' },
  matching: { title: 'Подбираем товары', step: 1, now: 'Сотрудники подбирают оставшиеся позиции.', next: 'После подбора всех позиций подготовим полное предложение.', action: 'От вас ничего не требуется.' },
  partial_offer: { title: 'Частичное предложение готово', step: 2, now: 'Можно ознакомиться с подобранной частью. Остальное ещё не рассчитано.', next: 'Продолжим подбор или запросим ваше решение по готовой части.', action: 'Сейчас действий не требуется.' },
  offer_ready: { title: 'Предложение готово', step: 2, now: 'Подобраны все позиции.', next: 'Передадим предложение вам на согласование.', action: 'Сейчас действий не требуется.' },
  awaiting_customer: { title: 'Ожидаем вашего решения', step: 3, now: 'Подобранную часть предложено согласовать отдельно.', next: 'После решения подтвердим согласованные позиции.', action: 'Проверьте товары, цены и сроки и примите решение.' },
  confirmed: { title: 'Заказ подтверждён', step: 4, now: 'Подобранные позиции подтверждены.', next: 'Отгрузка — в указанные сроки после оплаты.', action: 'Подтверждать больше ничего не нужно.' },
};

const NEXT: Record<ProcessStatus, ProcessStatus[]> = {
  received: ['matching'], matching: ['partial_offer', 'offer_ready'], partial_offer: ['matching', 'offer_ready', 'awaiting_customer'],
  offer_ready: ['awaiting_customer'], awaiting_customer: ['confirmed', 'matching'], confirmed: [],
};
/** offer_ready невозможен, пока есть неподобранные позиции. */
export const canTransition = (from: ProcessStatus, to: ProcessStatus, items: Item[]): boolean =>
  NEXT[from].includes(to) && !(to === 'offer_ready' && items.some((i) => i.status === 'pending'));
