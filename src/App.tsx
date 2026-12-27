import { useCallback, useEffect, useState } from 'react'
import { CaptionEditor, DesignStep } from './CaptionEditor.tsx'
import { GENERATED, HERO, LINES, VIDEO_TITLE } from './captions.ts'
import { ChooseMode, Progress, type Mode } from './Generate.tsx'
import { Library } from './Library.tsx'
import { Phone } from './Phone.tsx'
import { PlanSheet } from './PlanSheet.tsx'
import type { PlanId } from './plans.ts'
import { ProPreview } from './ProPreview.tsx'
import { ResultExtras } from './ResultExtras.tsx'

type Page = 'conversion/1' | 'conversion/2' | 'satisfaction/1' | 'satisfaction/2'
export type Variant = 'A' | 'B' | 'C'
/** 완성한 영상을 내보내는 두 경로. */
export type Destination = 'pc' | 'channel'
/** 요금제 창을 연 계기. 저장하거나 올릴 때 열리고, ‘다시 보지 않기’를 고르면 버튼으로만 연다. */
export type SheetFrom = Destination | 'button'
export type Track = (event: string, props?: Record<string, string | number>) => void
/** 자막 가설의 제작 단계. 자동 완성은 edit와 design을 건너뛴다. */
type Stage = 'choose' | 'captions' | 'edit' | 'design' | 'render' | 'result'
type LogItem = { id: number; at: string; event: string; props: Record<string, string | number> }

const PAGES: Record<Page, { tab: string; problem: string; metric: string; variants: [id: Variant, label: string, about: string][]; start: Variant }> = {
  'conversion/1': {
    tab: '1순위 맞춤 요금제',
    problem: '워터마크만 없애고 싶어도 결과 화면은 Pro만 안내해요. 원하는 기능에 맞는 요금제를 추천하면 결제가 늘까요?',
    metric: '결과 화면을 본 사람의 결제율 · 방문자당 매출이나 저장을 마친 비율이 줄면 중단',
    variants: [
      ['A', '지금 방식', '바로 저장돼요. 유료 기능은 결과 화면 아래에서 Pro만 안내해요.'],
      ['B', '두 요금제 비교', '저장하기 전에 Creator와 Pro를 나란히 보여줘요.'],
      ['C', '맞춤 추천', '저장하기 전에 필요한 기능을 고르면 맞는 요금제를 추천해요.'],
    ], start: 'C',
  },
  'conversion/2': {
    tab: '2순위 Pro 전후 비교',
    problem: 'Pro가 내 영상을 어떻게 바꾸는지 글로만 알 수 있어요. 내 영상으로 전후를 보여주면 Pro 결제가 늘까요?',
    metric: '결과 화면을 본 사람의 Pro 결제율 · 환불률이나 미리보기 제작 비용이 크게 늘면 중단',
    variants: [
      ['A', '지금 방식', 'Pro 기능을 이름과 설명으로만 보여줘요.'],
      ['B', '전후 비교', '방금 만든 영상에 Pro를 적용한 모습을 보여줘요.'],
    ], start: 'B',
  },
  'satisfaction/1': {
    tab: '1순위 자막 자동 수정',
    problem: '원본 화면에 맞는 글자가 있는데도 자동 수정이 놓쳐요. 만들 때 화면 글자를 참고하면 고칠 일이 줄까요?',
    metric: '사람이 검수한 틀린 자막 수, 사용자가 자막을 고친 횟수 · 되돌린 비율이나 제작 시간이 크게 늘면 중단',
    variants: [
      ['A', '지금 방식', '‘단어 확인’이 일부 단어를 고치지만, 이 영상의 오류는 놓쳤어요.'],
      ['B', '화면 글자 참고', '원본 화면의 글자와 비교해 틀린 자막을 고쳐요.'],
    ], start: 'B',
  },
  'satisfaction/2': {
    tab: '2순위 다음 할 일',
    problem: '‘내 숏폼’에서 어떤 영상이 남았는지 알기 어려워요. 영상마다 다음 할 일을 보여주면 끝까지 내보낼까요?',
    metric: '만든 뒤 7일 안에 저장하거나 올린 영상 비율 · 새 영상 만들기가 줄면 중단',
    variants: [
      ['A', '지금 방식', '프로젝트마다 남은 편수만 보여줘요.'],
      ['B', '다음 할 일', '영상마다 다음에 할 일과 버튼을 보여줘요.'],
    ], start: 'B',
  },
}
const autoFixed = LINES.reduce((n, l) => n + GENERATED[l.id].fixes.length, 0)
const unsure = LINES.filter(l => GENERATED[l.id].unsure).length
const TOPICS = [['conversion', '주제 1 · 유료 전환'], ['satisfaction', '주제 2 · 제품 만족도']] as const

const pageFromHash = (): Page => {
  const path = location.hash.replace('#/', '')
  return path in PAGES ? path as Page : 'conversion/1'
}
const captionsFor = (readScreen: boolean): Record<number, string> =>
  Object.fromEntries(LINES.map(l => [l.id, readScreen ? GENERATED[l.id].caption : l.heard]))

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [variant, setVariant] = useState<Variant>(PAGES[page].start)
  const [captions, setCaptions] = useState(() => captionsFor(false))
  const [stage, setStage] = useState<Stage>('choose')
  const [mode, setMode] = useState<Mode>('edit')
  const [edited, setEdited] = useState(false)
  const [sheet, setSheet] = useState<SheetFrom | null>(null)
  const [sheetMuted, setSheetMuted] = useState(false)
  const [plan, setPlan] = useState<PlanId | null>(null)
  const [done, setDone] = useState<{ to: Destination; detail: string } | null>(null)
  const [log, setLog] = useState<LogItem[]>([])
  const [run, setRun] = useState(0)

  const [, label, about] = PAGES[page].variants.find(([v]) => v === variant) ?? PAGES[page].variants[0]

  const track = useCallback<Track>((event, props = {}) => {
    setLog(items => [{
      id: items.length + 1, at: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
      event, props: { 방식: label, ...props },
    }, ...items])
  }, [label])

  const restart = useCallback(() => {
    setRun(n => n + 1); setSheet(null); setSheetMuted(false); setPlan(null); setDone(null); setCaptions(captionsFor(false)); setStage('choose'); setEdited(false); setLog([])
  }, [])

  useEffect(() => {
    const sync = () => { const next = pageFromHash(); setPage(next); setVariant(PAGES[next].start); restart() }
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
  }, [restart])

  const info = PAGES[page]
  const topic = page.split('/')[0]
  const readScreen = page === 'satisfaction/1' && variant === 'B'
  const comparing = page === 'conversion/2' && variant === 'B'

  const finish = (to: Destination, detail: string) => { setSheet(null); setDone({ to, detail }) }
  const subscribe = (next: PlanId) => { setSheet(null); setDone(null); setPlan(next) }

  const start = (to: Destination) => {
    track('export_click', { to })
    if (page === 'satisfaction/1') {
      const first = captionsFor(readScreen)
      const changed = LINES.filter(l => captions[l.id] !== first[l.id]).length
      track('export_confirm', { to, user_changed: changed })
      return finish(to, changed ? `직접 바꾼 자막 ${changed}곳도 영상에 넣었어요.` : '만든 자막 그대로예요.')
    }
    // 지금 쇼더스는 저장할 때 요금제 창을 띄우지 않는다.
    if (page === 'conversion/2' || variant === 'A' || plan || sheetMuted) {
      track('export_confirm', { to, plan: plan ?? 'free' })
      return finish(to, plan ? '워터마크가 없는 영상이에요.' : '워터마크가 있는 무료 영상이에요.')
    }
    setSheet(to)
  }

  const captionsMade = () => {
    setCaptions(captionsFor(readScreen))
    track('captions_done', { mode, ...(readScreen ? { auto_fixed: autoFixed, unsure } : {}) })
    setEdited(mode === 'edit')
    setStage(mode === 'edit' ? 'edit' : 'render')
  }

  const captionFlow = () => {
    if (stage === 'choose') return <ChooseMode onChoose={m => { track('mode_select', { mode: m }); setMode(m); setStage('captions') }} />
    if (stage === 'captions') return <Progress key="captions" title="자막을 만들고 있어요" onDone={captionsMade}
      steps={readScreen ? ['말소리를 글자로 옮기기', '원본 화면의 글자 읽기', '둘을 비교해 틀린 자막 고치기'] : ['말소리를 글자로 옮기기', '단어 고치기']} />
    if (stage === 'edit') return <CaptionEditor readScreen={readScreen} captions={captions} track={track}
      onChange={(id, text) => setCaptions(c => ({ ...c, [id]: text }))} onNext={() => { track('edit_done'); setStage('design') }} />
    if (stage === 'design') return <DesignStep caption={captions[HERO.id]} source={HERO.source} onRender={() => { track('render_start'); setStage('render') }} />
    if (stage === 'render') return <Progress key="render" title="영상을 만들고 있어요" steps={['자막과 화면 합치기']} onDone={() => setStage('result')} />
    return result
  }

  // 전환 가설에서는 자막 오류가 눈길을 끌지 않도록 바르게 고친 자막을 쓴다.
  const caption = topic === 'conversion' ? GENERATED[HERO.id].caption : captions[HERO.id]
  const result = (
    <>
      <Phone caption={caption} source={HERO.source} watermark={!plan} hideSource={plan === 'pro'} follow={plan === 'pro'} />
      <div className="actions">
        <p className="done">영상이 완성됐어요</p>
        <h1>{VIDEO_TITLE}</h1>
        <p className="muted">0:58 · {plan === 'pro' ? '4K' : '1080p'} · {plan ? '워터마크 없음' : '무료 플랜 워터마크 포함'}</p>
        {!plan && <p className="hint">유료 플랜으로 바꾼 뒤 다시 만들면 워터마크 없이 저장돼요.</p>}
        <div className="exports">
          <button className="primary big" onClick={() => start('pc')}>PC에 저장</button>
          <button className="big" onClick={() => start('channel')}>채널에 올리기</button>
        </div>
        {page === 'conversion/1' && variant !== 'A' && !plan && <button className="link" onClick={() => { setDone(null); setSheet('button') }}>요금제 보기</button>}
        <div className="status" role="status">
          {done && <>
            <strong>{done.to === 'pc' ? 'PC에 저장했어요.' : '채널에 올릴 준비가 됐어요.'}</strong><span>{done.detail}</span>
            <span>{done.to === 'pc' ? '프로토타입이라 실제 파일은 내려받지 않아요.' : '실제 서비스에서는 이어서 채널을 연결하거나 골라요. 프로토타입은 여기까지예요.'}</span>
          </>}
          {!done && plan && <><strong>{plan === 'pro' ? 'Pro' : 'Creator'}를 시작했어요.</strong><span>{plan === 'pro' ? 'Pro 기능을 적용해' : '워터마크 없이'} 다시 만들었어요. 이제 저장하거나 올려 보세요.</span></>}
        </div>
        {comparing && plan !== 'pro' && <ProPreview caption={caption} source={HERO.source} track={track} onSubscribe={() => subscribe('pro')} />}
        {page === 'satisfaction/1' && !edited && (
          <section className="captions auto-note">
            <div>
              <h2>{readScreen ? `원본 화면을 보고 자막 ${autoFixed}곳을 고쳤어요` : '자막을 확인하지 않고 만들었어요'}</h2>
              {readScreen && <p className="muted">확실하지 않은 자막도 {unsure}곳 있어요.</p>}
            </div>
            <button onClick={() => { track('open_editor'); setDone(null); setEdited(true); setStage('edit') }}>편집에서 확인하기</button>
          </section>
        )}
        <ResultExtras track={track} plan={plan} matchPlan={page === 'conversion/1' && variant !== 'A'} showPaid={!comparing} />
      </div>
    </>
  )

  return (
    <div className="app">
      <header className="top">
        <a className="brand" href="#/" aria-label="설명 문서로 돌아가기">← 설명 문서</a>
        <nav aria-label="주제">
          {TOPICS.map(([id, label]) => <a key={id} href={`#/${id}/1`} aria-current={id === topic ? 'page' : undefined}>{label}</a>)}
        </nav>
      </header>

      <section className="brief" aria-label="실험 설정">
        <div>
          <nav className="ranks" aria-label="가설">
            {(Object.keys(PAGES) as Page[]).filter(p => p.startsWith(topic)).map(p =>
              <a key={p} href={`#/${p}`} aria-current={p === page ? 'page' : undefined}>{PAGES[p].tab}</a>)}
          </nav>
          <p className="problem">{info.problem}</p>
          <p className="metric">볼 지표: {info.metric}</p>
        </div>
        <div className="compare-by">
          <div className="switch" role="group" aria-label="비교할 방식">
            {info.variants.map(([v, name]) => <button key={v} aria-pressed={v === variant} onClick={() => { setVariant(v); restart() }}>{name}</button>)}
            <button className="restart" onClick={restart}>처음부터</button>
          </div>
          <p role="status">{about}</p>
        </div>
      </section>

      <main className="result" key={`${page}-${run}`}>
        {page === 'satisfaction/2' ? <Library showNext={variant === 'B'} track={track} />
          : page === 'satisfaction/1' ? captionFlow()
          : result}
        <aside className="log" aria-label="기록된 이벤트">
          <h2>기록된 이벤트</h2>
          <p className="muted">가설 검증에 쓸 데이터예요. 이 화면에만 남아요.</p>
          {log.length === 0 ? <p className="empty">버튼을 누르면 기록이 시작돼요.</p> : (
            <ol>{log.map(i => (
              <li key={i.id}><code>{i.event}</code><time>{i.at}</time>
                <small>{Object.entries(i.props).map(([k, v]) => `${k}: ${v}`).join(' · ')}</small></li>
            ))}</ol>
          )}
        </aside>
      </main>
      <footer>과제용 프로토타입이에요. 영상, 결제, 글자 인식은 준비한 데이터로 흉내 냈어요.</footer>

      {sheet && <PlanSheet from={sheet} variant={variant} track={track} muted={sheetMuted} onMute={setSheetMuted} onClose={() => setSheet(null)}
        onFree={to => finish(to, '워터마크가 있는 무료 영상이에요.')} onSubscribe={subscribe} />}
    </div>
  )
}
