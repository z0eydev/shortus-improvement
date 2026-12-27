import { useRef, useState } from 'react'
import type { Track } from './App.tsx'
import { isDone, nextVideo, PROJECTS, remaining, setStatus, type Project, type Status, type Video } from './videos.ts'

type Filter = 'left' | 'check' | 'ready' | 'done'
const FILTERS: [Filter, string, (v: Video) => boolean][] = [
  ['left', '남은 영상', v => !isDone(v)],
  ['ready', '바로 내보내기', v => v.status === 'ready'],
  ['check', '자막 확인', v => v.status === 'check'],
  ['done', '끝난 영상', isDone],
]

export function Library({ showNext, track }: { showNext: boolean; track: Track }) {
  const [projects, setProjects] = useState(PROJECTS)
  const [filter, setFilter] = useState<Filter>('left')
  const [note, setNote] = useState('')
  const [resumed, setResumed] = useState<string | null>(null)
  const rows = useRef<Record<string, HTMLLIElement | null>>({})
  const all = projects.flatMap(p => p.videos)

  const act = (video: Video, status: Status, message: string) => {
    setProjects(ps => setStatus(ps, video.id, status))
    setNote(message)
    setResumed(null)
    track('video_action', { video: video.id, from: video.status, to: status })
  }
  const resume = (project: Project) => {
    const target = showNext ? nextVideo(project) : project.videos[0]
    if (!target) return
    track('project_resume', { project: project.id, opened: target.order, already_done: isDone(target) ? 1 : 0 })
    if (!showNext) return setNote(`후보 ${target.order}이 열려요.${isDone(target) ? ' 이미 끝낸 영상이에요.' : ''} 어떤 영상이 남았는지는 표시되지 않아요.`)
    setFilter('left')
    setResumed(target.id)
    setNote(`‘${target.title}’부터 이어서 하면 돼요.`)
    requestAnimationFrame(() => rows.current[target.id]?.focus())
  }

  const matches = FILTERS.find(([id]) => id === filter)![2]
  const shown = projects.map(p => ({ project: p, videos: p.videos.filter(matches) })).filter(x => x.videos.length > 0)

  return (
    <div className="library">
      <h1>내 숏폼</h1>
      {showNext ? (
        <div className="filters" role="group" aria-label="할 일로 골라 보기">
          {FILTERS.map(([id, label, match]) => (
            <button key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); track('library_filter', { filter: id }) }}>
              {label} {all.filter(match).length}
            </button>
          ))}
        </div>
      ) : <p className="muted">전체 3 · 할 일 3 · 만드는 중 0 · 완성 0</p>}
      <p className="note" role="status">{note}</p>

      {!showNext && projects.map(p => (
        <section key={p.id} className="project">
          <header>
            <div><h2>{p.title}</h2><p className="muted">후보 {p.videos.length}/{p.videos.length} · 발행 대기 {remaining(p).length}</p></div>
            <button onClick={() => resume(p)} aria-label={`${p.title} 이어하기`}>이어하기</button>
          </header>
        </section>
      ))}

      {showNext && shown.map(({ project, videos }) => {
        const left = remaining(project).length
        return (
          <section key={project.id} className="project">
            <header>
              <div><h2>{project.title}</h2><p className="muted">{left ? `${project.videos.length}편 중 ${left}편 남았어요` : '모두 끝냈어요'}</p></div>
              {left > 0 && <button onClick={() => resume(project)} aria-label={`${project.title} 이어하기`}>이어하기</button>}
            </header>
            <ul>
              {videos.map(v => (
                <li key={v.id} tabIndex={-1} className={v.id === resumed ? 'resumed' : ''} ref={el => { rows.current[v.id] = el }}>
                  <div>{v.id === resumed && <em>여기부터 이어서 하세요</em>}<b>{v.title}</b><small className={v.status}>{describe(v)}</small></div>
                  <div className="row-actions">
                    {v.status === 'check' && <button onClick={() => act(v, 'ready', '자막 확인을 마친 것으로 표시했어요. 실제 서비스에서는 이 영상의 결과 화면이 열려요.')} aria-label={`${v.title} 자막 확인하기`}>자막 확인하기</button>}
                    {v.status === 'ready' && <>
                      <button onClick={() => act(v, 'saved', `‘${v.title}’을(를) PC에 저장한 것으로 표시했어요.`)} aria-label={`${v.title} PC에 저장`}>PC에 저장</button>
                      <button onClick={() => act(v, 'uploaded', `‘${v.title}’을(를) 채널에 올린 것으로 표시했어요.`)} aria-label={`${v.title} 채널에 올리기`}>채널에 올리기</button>
                    </>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {showNext && shown.length === 0 && <p className="nothing">{filter === 'left' ? '남은 영상이 없어요. 모두 끝냈어요.' : '여기에 해당하는 영상이 없어요.'}</p>}
    </div>
  )
}

const describe = (v: Video) => ({
  check: `애매한 자막 ${v.unsure}곳을 확인해 주세요`, ready: '바로 내보낼 수 있어요', saved: 'PC에 저장했어요', uploaded: '채널에 올렸어요',
})[v.status]
