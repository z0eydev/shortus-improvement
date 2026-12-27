import { useState } from 'react'
import type { Track } from './App.tsx'
import { FEATURES, PLANS, type PlanId } from './plans.ts'

type Props = { track: Track; plan: PlanId | null; matchPlan: boolean; showPaid: boolean }

/** 실제 결과 화면에 함께 있는 영역. 설문은 점수를 기록하고, 나머지는 위치와 문구만 재현한다. */
export function ResultExtras({ track, plan, matchPlan, showPaid }: Props) {
  const [score, setScore] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const outOfScope = (target: string, message: string) => { track('result_link_click', { target }); setNote(message) }
  const locked = FEATURES.filter(f => plan === null || (plan === 'creator' && f.minPlan === 'pro'))

  return (
    <div className="extras">
      <section aria-labelledby="survey-title">
        <h2 id="survey-title">이 영상 어땠어요?</h2>
        <p className="muted">10초면 끝나요. 남겨 주신 의견은 쇼더스 팀이 직접 보고 고쳐요.</p>
        <p className="reward">답하면 10크레딧을 돌려드려요</p>
        <div className="scores" role="group" aria-labelledby="survey-title">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} aria-pressed={score === n} onClick={() => { setScore(n); track('survey_score', { score: n }) }}
              aria-label={`${n}점${n === 1 ? ', 매우 아쉬워요' : n === 5 ? ', 매우 좋아요' : ''}`}>{n}</button>
          ))}
        </div>
        <p className="scale" aria-hidden="true"><span>매우 아쉬워요</span><span>매우 좋아요</span></p>
      </section>

      <section aria-labelledby="refine-title">
        <h2 id="refine-title">다듬기</h2>
        <div className="pair">
          {['디자인 변경', '고급 에디터', '더보기', '새 숏폼 만들기'].map(x =>
            <button key={x} onClick={() => outOfScope(x, `이번 프로토타입에 넣지 않은 기능이에요: ${x}`)}>{x}</button>)}
        </div>
      </section>

      {showPaid && locked.length > 0 && (
        <section aria-labelledby="paid-title">
          <h2 id="paid-title">{matchPlan ? '유료 플랜에서 더 할 수 있는 것' : 'Pro 플랜에서 더 할 수 있는 것'}</h2>
          {!matchPlan && <p className="muted">Pro 플랜({PLANS.pro.price})에서 쓸 수 있어요.</p>}
          <div className="pair">
            {locked.map(f => (
              <button key={f.id} className="paid" onClick={() => outOfScope(f.id, '실제 서비스에서는 요금제 페이지로 이동해요.')}>
                <b>{f.label}</b><small>{f.detail}</small>
                {matchPlan && <small className="from">{PLANS[f.minPlan].name}부터</small>}
              </button>
            ))}
          </div>
        </section>
      )}
      <p className="note" role="status">{note}</p>
    </div>
  )
}
