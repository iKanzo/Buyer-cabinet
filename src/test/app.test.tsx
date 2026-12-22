import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

const stub = (type: string) => vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { headers: { 'content-type': type } })));
const plain = () => document.body.textContent?.replace(/\s/g, ' ') ?? '';

describe('кабинет', () => {
  it('показывает заявку, 9 из 10, сумму и ожидающую позицию', async () => {
    stub('application/pdf'); render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('853933');
    expect(plain()).toContain('9 из 10');
    expect(plain()).toContain('131 786,00 ₽');
    const row = within(document.getElementById('pos-10')!);
    expect(row.getByText('Подбираем поставщика')).toBeInTheDocument();
    expect(row.queryByText(/₽|null/)).toBeNull();
    expect(await screen.findByRole('link', { name: 'Скачать счёт PDF' })).toHaveAttribute('href', '/materials/invoice-demo.pdf');
  });
  it('не даёт ссылку, если вместо PDF пришёл HTML', async () => {
    stub('text/html'); render(<App />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Скачать счёт PDF' })).toBeNull();
  });
  it('демо-подтверждение не меняет оплату, исходные данные восстанавливаются', async () => {
    stub('application/pdf'); render(<App />);
    const user = userEvent.setup(), toggle = screen.getByRole('button', { name: 'Демо-режим' });
    await user.click(toggle);
    const select = screen.getByLabelText('Сценарий заявки');
    await user.selectOptions(select, 'awaiting_customer');
    await user.click(screen.getByRole('button', { name: /Подтвердить 9/ }));
    await user.click(toggle);
    expect(screen.getByRole('heading', { name: 'Заказ подтверждён' })).toBeInTheDocument();
    expect(screen.getByLabelText('Статус оплаты')).toHaveValue('unpaid');
    await user.selectOptions(screen.getByLabelText('Статус оплаты'), 'paid');
    expect(select).toHaveValue('confirmed');
    await user.selectOptions(select, 'received');
    expect(plain()).toContain('0 из 10');
    await user.selectOptions(select, 'matching');
    expect(plain()).toContain('131 786,00 ₽');
  });
  it('панель демо-режима закрывается по Escape и возвращает фокус', async () => {
    stub('application/pdf'); render(<App />);
    const user = userEvent.setup(), toggle = screen.getByRole('button', { name: 'Демо-режим' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    await user.tab();
    expect(screen.getByLabelText('Сценарий заявки')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });
});
