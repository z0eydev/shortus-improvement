import { useState } from 'react'
import type { Track } from './App.tsx'
import { Frame } from './Phone.tsx'
import { PLANS, won } from './plans.ts'

type Effect = 'sourceCaption' | 'speaker' | 'watermark'
const EFFECTS: { id: Effect; label: string; before: string; after: string }[] = [
  { id: 'watermark', label: '워터마크 없애기', before: '쇼더스 로고가 보여요', after: '로고가 없어요' },
  { id: 'sourceCaption', label: '원본 자막 가리기', before: '원본 자막과 새 자막이 함께 보여요', after: '새 자막만 보여요' },
  { id: 'speaker', label: '화자 따라가기', before: '두 사람이 작게 보여요', after: '말하는 사람이 크게 보여요' },
]

/** Pro 기능을 설명 글 대신 방금 만든 영상의 같은 장면에 적용해 보여준다. */
export function ProPreview({ caption, source, track, onSubscribe }: { caption: string; source: string; track: Track; onSubscribe: () => void }) {
  const [effect, setEffect] = useState(EFFECTS[0])
  const base = { source, watermark: true, hideSource: false, follow: false }
  // Pro에는 워터마크 제거가 포함되므로 어떤 기능을 골라도 적용 후에는 로고가 없다.
  const applied = { ...base, watermark: false, hideSource: effect.id === 'sourceCaption', follow: effect.id === 'speaker' }

  return (
    <section className="preview" aria-labelledby="preview-title">
      <h2 id="preview-title">내 영상에 Pro를 적용하면</h2>
      <div className="choices" role="group" aria-label="미리 볼 기능">
        {EFFECTS.map(e => (
          <button key={e.id} aria-pressed={e.id === effect.id} onClick={() => { setEffect(e); track('preview_select', { feature: e.id }) }}>{e.label}</button>
        ))}
      </div>
      <div className="before-after" aria-live="polite">
        <figure><figcaption><b>지금</b>{effect.before}</figcaption><div className="crop"><Frame {...base} /><p>{caption}</p></div></figure>
        <figure><figcaption><b>적용 후</b>{effect.after}</figcaption><div className="crop"><Frame {...applied} /><p>{caption}</p></div></figure>
      </div>
      {effect.id !== 'watermark' && <p className="muted always">Pro에서는 어떤 기능을 써도 워터마크가 없어요.</p>}
      <button className="primary big" onClick={() => { track('checkout_start', { plan: 'pro', feature: effect.id, first_payment: PLANS.pro.firstPayment }); onSubscribe() }}>
        Pro로 이 영상 다시 만들기 · 오늘 {won(PLANS.pro.firstPayment)}
      </button>
      <p className="muted">{PLANS.pro.terms}. 결제 후 2주 안에 전액 환불돼요.</p>
      {effect.id === 'watermark' && <p className="muted">워터마크만 없애려면 Creator({PLANS.creator.price})로도 충분해요.</p>}
    </section>
  )
}
