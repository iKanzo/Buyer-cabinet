import { useEffect, useState } from 'react';

export function Invoice({ number, url, issued }: { number: string; url: string; issued: boolean }) {
  const [state, setState] = useState<'checking' | 'ok' | 'missing'>('checking');
  // SPA-хостинг может ответить index.html вместо отсутствующего файла, поэтому проверяем тип.
  useEffect(() => {
    let alive = true;
    fetch(url, { method: 'HEAD' })
      .then((r) => r.ok && (r.headers.get('content-type') ?? '').includes('pdf'))
      .catch(() => false)
      .then((ok) => { if (alive) setState(ok ? 'ok' : 'missing'); });
    return () => { alive = false; };
  }, [url]);
  return (
    <section className="invoice" aria-labelledby="invoice-title">
      <h2 id="invoice-title">Счёт</h2>
      {!issued ? <p>Счёт появится после подбора товаров.</p> : <>
        <p className="doc-num">№ {number}</p>
        {state === 'ok' && <a className="button" href={url} download>Скачать счёт PDF</a>}
        {state === 'checking' && <p role="status">Проверяем файл…</p>}
        {state === 'missing' && <p role="alert">Файл счёта сейчас недоступен. Обновите страницу позже.</p>}
      </>}
      <p className="note">Счёт не пересчитывается по вашему демо-решению. Учебный документ. Не предназначен для оплаты.</p>
    </section>
  );
}
