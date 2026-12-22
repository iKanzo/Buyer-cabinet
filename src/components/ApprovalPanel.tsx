import type { summarizeApproval } from '../domain/approval';
import { formatMoney } from '../utils/currency';

interface Props { sum: ReturnType<typeof summarizeApproval>; confirmed: boolean; enabled: boolean; onReview: () => void }

export function ApprovalPanel({ sum, confirmed, enabled, onReview }: Props) {
  return (
    <section className="approval" id="approval" aria-labelledby="approval-title">
      <div>
        <h2 id="approval-title" tabIndex={-1}>{confirmed ? 'Решение зафиксировано (демо)' : 'Ваше решение'}</h2>
        {enabled && sum.waiting.length > 0 && <p>Частичное согласование: только готовые позиции.</p>}
        {!enabled && !confirmed ? <p>Согласование станет доступно, когда появятся предложения.</p> : <>
          <dl className="counts">
            {([['Подобрано', sum.matched], ['Принято', sum.accepted.length], ['Отклонено', sum.rejected.length], ['Без решения', sum.undecided], ['Ждут подбора', sum.waiting.length]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </>}
      </div>
      <div className="total">
        <span>Сумма принятых позиций</span>
        <strong>{sum.amount === null ? 'Ничего не выбрано' : formatMoney(sum.amount)}</strong>
        {confirmed ? <p>Изменить решение нельзя. Заказ никуда не отправлен.</p> : enabled && <>
          {sum.amount === null && <p>Примите хотя бы одну позицию в списке выше.</p>}
          <button className="button" aria-disabled={sum.amount === null} onClick={onReview}>Проверить и подтвердить</button>
        </>}
      </div>
    </section>
  );
}
