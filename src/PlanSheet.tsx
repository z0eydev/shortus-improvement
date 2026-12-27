import { useEffect, useRef, useState } from 'react'
import type { Destination, SheetFrom, Track, Variant } from './App.tsx'
import { FEATURES, PLANS, recommendPlan, won, type FeatureId, type PlanId } from './plans.ts'
import { Sheet } from './Sheet.tsx'

type Props = { from: SheetFrom; variant: Variant; track: Track; muted: boolean; onMute: (muted: boolean) => void; onClose: () => void; onFree: (to: Destination) => void; onSubscribe: (plan: PlanId) => void }

export function PlanSheet({ from, variant, track, muted, onMute, onClose, onFree, onSubscribe }: Props) {
  const [selected, setSelected] = useState<FeatureId[]>([])
  const viewed = useRef(false)
  useEffect(() => {
    if (viewed.current) return
    viewed.current = true
    track('plan_sheet_view', { from })
  }, [track, from])

  const recommended = recommendPlan(selected)
  const toggle = (id: FeatureId) => {
    const next = selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]
    setSelected(next)
    track('feature_select', { features: next.join(',') || '없음', recommended: recommendPlan(next) ?? '없음' })
  }
  const subscribe = (id: PlanId) => {
    track('checkout_start', { from, plan: id, first_payment: PLANS[id].firstPayment })
    onSubscribe(id)
  }
  const shown: PlanId[] = variant === 'B' ? ['creator', 'pro'] : recommended ? [recommended] : []

  return (
    <Sheet title={variant === 'C' ? '이 영상에서 바꾸고 싶은 게 있나요?' : '유료 플랜에서는 더 많은 기능을 쓸 수 있어요'} onClose={() => { track('plan_sheet_close', { from }); onClose() }}>
      <div className="sheet-body">
        {variant === 'C' && (
          <fieldset className="features">
            <legend>필요한 것만 고르면 맞는 요금제를 알려드려요.</legend>
            {FEATURES.map(f => (
              <label key={f.id}>
                <input type="checkbox" checked={selected.includes(f.id)} onChange={() => toggle(f.id)} />
                <span><b>{f.label}</b><small>{f.detail}</small></span>
              </label>
            ))}
          </fieldset>
        )}
        <div className={`plans count-${shown.length}`} aria-live="polite">
          {shown.map(id => <PlanCard key={id} id={id} reason={variant === 'C' ? reasonFor(id) : undefined} onSubscribe={() => subscribe(id)} />)}
        </div>
        {variant === 'C' && recommended === 'creator' && (
          <p className="compare">첫 두 달만 보면 Creator는 {won(PLANS.creator.twoMonths)}, Pro는 {won(PLANS.pro.twoMonths)}이에요. 원본 자막 가리기나 4K도 쓸 예정이면 Pro가 나을 수 있어요.</p>
        )}
      </div>
      <footer>
        {from !== 'button' && <button className="secondary" onClick={() => { track('export_confirm', { to: from, plan: 'free' }); onFree(from) }}>{from === 'pc' ? '워터마크 있는 무료 영상 저장' : '워터마크 있는 무료 영상 올리기'}</button>}
        <p>유료 플랜은 결제 후 2주 안에 전액 환불돼요.</p>
        {from !== 'button' && (
          <div className="mute">
            <label>
              <input type="checkbox" checked={muted} onChange={e => { track('plan_sheet_mute', { muted: e.target.checked ? 1 : 0 }); onMute(e.target.checked) }} />
              다시 보지 않기
            </label>
          </div>
        )}
      </footer>
    </Sheet>
  )
}

const reasonFor = (id: PlanId) => id === 'creator'
  ? '고른 기능을 쓸 수 있는 가장 저렴한 요금제예요.'
  : '고른 기능 중에 Pro부터 쓸 수 있는 것이 있어요.'

function PlanCard({ id, reason, onSubscribe }: { id: PlanId; reason?: string; onSubscribe: () => void }) {
  const plan = PLANS[id]
  return (
    <section className="plan" aria-label={plan.name}>
      {reason && <p className="reason">{reason}</p>}
      <h3>{plan.name}<span>{plan.price}</span></h3>
      <p className="muted">{plan.terms}</p>
      <ul>{plan.includes.map(x => <li key={x}>{x}</li>)}</ul>
      <button className="primary" onClick={onSubscribe}>{plan.name} 시작하기 · 오늘 {won(plan.firstPayment)}</button>
    </section>
  )
}
