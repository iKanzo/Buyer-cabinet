const rub = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' });
export const formatMoney = (kopecks: number): string => rub.format(kopecks / 100);
