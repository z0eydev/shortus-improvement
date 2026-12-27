import { useEffect, useRef, useState } from 'react'
import { VIDEO_TITLE } from './captions.ts'

export type Mode = 'edit' | 'auto'

/** 실제 쇼더스처럼 직접 편집할지 끝까지 맡길지 고른다. */
export function ChooseMode({ onChoose }: { onChoose: (mode: Mode) => void }) {
  return (
    <div className="generate">
      <h1>{VIDEO_TITLE}</h1>
      <p className="muted">고른 후보 0:58 · 원본 화면에 자막이 있는 영상</p>
      <h2>어떻게 만들까요?</h2>
      <div className="modes">
        <button onClick={() => onChoose('edit')}><b>직접 편집</b><small>편집 화면에서 자막을 확인하고 만들어요</small></button>
        <button onClick={() => onChoose('auto')}><b>자동 완성</b><small>편집을 건너뛰고 결과까지 만들어요</small></button>
      </div>
    </div>
  )
}

/** 단계별 진행 화면. 걸리는 시간은 흉내 낸 값이다. */
export function Progress({ title, steps, onDone }: { title: string; steps: string[]; onDone: () => void }) {
  const [step, setStep] = useState(0)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const timer = setTimeout(() => step === steps.length ? done.current() : setStep(step + 1), 700)
    return () => clearTimeout(timer)
  }, [step, steps.length])

  return (
    <div className="generate">
      <h1>{title}</h1>
      <ol aria-live="polite">
        {steps.map((label, i) => (
          <li key={label} className={i < step ? 'finished' : i === step ? 'current' : ''}>{label}{i < step && <span> 완료</span>}</li>
        ))}
      </ol>
    </div>
  )
}
