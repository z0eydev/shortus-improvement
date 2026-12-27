import { useState } from 'react'
import type { Track } from './App.tsx'
import { GENERATED, HERO, LINES, markChanges, type CaptionLine, type Word } from './captions.ts'
import { Phone } from './Phone.tsx'

type Fix = { line: CaptionLine; from: string; to: string }
type Props = {
  readScreen: boolean; captions: Record<number, string>; track: Track
  onChange: (id: number, caption: string) => void; onNext: () => void
}

const FIXES: Fix[] = LINES.flatMap(line => GENERATED[line.id].fixes.map(fix => ({ line, ...fix })))
const UNSURE = LINES.filter(line => GENERATED[line.id].unsure)

/** 편집 단계의 자막 화면. 자동으로 고친 곳을 되돌리고, 애매한 곳을 고르고, 모든 자막을 직접 고칠 수 있다. */
export function CaptionEditor({ readScreen, captions, track, onChange, onNext }: Props) {
  const [decisions, setDecisions] = useState<Record<number, 'source' | 'keep'>>({})
  const [previewId, setPreviewId] = useState(HERO.id)
  // A안: 이 영상에서 쇼더스의 '단어 확인'은 아무것도 표시하지 않았다.
  const fixes = readScreen ? FIXES : []
  const unsure = readScreen ? UNSURE : []
  const left = unsure.filter(l => !decisions[l.id]).length
  const preview = LINES.find(l => l.id === previewId)!

  const change = (id: number, caption: string) => { setPreviewId(id); onChange(id, caption) }
  const swap = ({ line }: Fix, from: string, to: string, event: string) => {
    change(line.id, captions[line.id].replace(from, to))
    track(event, { line: line.id })
  }
  const decide = (line: CaptionLine, decision: 'source' | 'keep') => {
    setDecisions(d => ({ ...d, [line.id]: decision }))
    change(line.id, decision === 'source' ? line.source : GENERATED[line.id].caption)
    track('caption_decide', { line: line.id, decision })
  }

  return (
    <>
      <Phone caption={captions[previewId]} source={preview.source} watermark hideSource={false} follow={false} />
      <div className="actions editor">
        <Steps now="편집" />
        <h1>편집</h1>

        {fixes.length > 0 && <section className="captions" aria-labelledby="fixes-title">
          <h2 id="fixes-title">원본 화면을 보고 단어 {fixes.length}곳을 고쳤어요</h2>
          <ul className="fixes">
            {fixes.map(fix => {
              const { line, from, to } = fix
              const applied = captions[line.id].includes(to)
              const undone = !applied && captions[line.id].includes(from)
              return (
                <li key={line.id}>
                  <time>{line.time}</time>
                  <span>{from} → <b>{to}</b></span>
                  {applied && <button onClick={() => swap(fix, to, from, 'auto_fix_undo')} aria-label={`${line.time} ${to} 되돌리기`}>되돌리기</button>}
                  {undone && <button onClick={() => swap(fix, from, to, 'auto_fix_redo')} aria-label={`${line.time} ${to} 다시 적용`}>다시 적용</button>}
                  {!applied && !undone && <small>직접 고쳤어요</small>}
                </li>
              )
            })}
          </ul>
        </section>}

        {unsure.length > 0 && (
          <section className="captions" aria-labelledby="unsure-title">
            <h2 id="unsure-title">{left ? `${left}곳은 확실하지 않아 그대로 뒀어요` : '애매한 자막을 모두 확인했어요'}</h2>
            <ul className="checks">
              {unsure.map(line => {
                const made = GENERATED[line.id].caption
                return (
                  <li key={line.id}>
                    <dl>
                      <dt>원본 화면</dt><dd><Marked words={markChanges(line.source, made)} /></dd>
                      <dt>만든 자막</dt><dd><Marked words={markChanges(made, line.source)} wrong /></dd>
                    </dl>
                    <div className="choices" role="group" aria-label={`${line.time} 자막 선택`}>
                      <button aria-pressed={decisions[line.id] === 'source'} onClick={() => decide(line, 'source')}>원본대로</button>
                      <button aria-pressed={decisions[line.id] === 'keep'} onClick={() => decide(line, 'keep')}>그대로 두기</button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <section className="captions" aria-labelledby="all-title">
          <h2 id="all-title">자막</h2>
          <ul className="lines">
            {LINES.map(l => (
              <li key={l.id}>
                <time>{l.time}</time>
                <input aria-label={`${l.time} 자막`} value={captions[l.id]} onFocus={() => setPreviewId(l.id)} onChange={e => change(l.id, e.target.value)} />
              </li>
            ))}
          </ul>
        </section>
        <button className="primary big" onClick={onNext}>디자인으로 이동</button>
      </div>
    </>
  )
}

/** 실제 쇼더스처럼 영상 만들기는 디자인 단계에서 시작한다. 디자인을 바꾸는 기능은 넣지 않았다. */
export function DesignStep({ caption, source, onRender }: { caption: string; source: string; onRender: () => void }) {
  return (
    <>
      <Phone caption={caption} source={source} watermark hideSource={false} follow={false} />
      <div className="actions editor">
        <Steps now="디자인" />
        <h1>디자인</h1>
        <p className="muted after">고칠 게 없으면 바로 영상을 만들어요.</p>
        <button className="primary big" onClick={onRender}>영상 만들기</button>
        <p className="muted after">템플릿과 폰트 바꾸기는 이번 가설과 관련이 없어 넣지 않았어요.</p>
      </div>
    </>
  )
}

const Steps = ({ now }: { now: string }) => (
  <ol className="steps" aria-label="제작 단계">
    {['입력', '후보', '편집', '디자인', '만들기', '결과'].map(s => <li key={s} aria-current={s === now ? 'step' : undefined}>{s}</li>)}
  </ol>
)

const Marked = ({ words, wrong }: { words: Word[]; wrong?: boolean }) =>
  <>{words.map((w, i) => <span key={i}>{w.changed ? <mark className={wrong ? 'wrong' : ''}>{w.text}</mark> : w.text}{' '}</span>)}</>
