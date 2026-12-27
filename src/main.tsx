import { StrictMode, useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { Report } from './Report.tsx'
import './styles.css'
import './report.css'

const prototypeIn = (url: string) => url.match(/#\/(conversion|satisfaction)\/([12])$/)

/** 첫 화면은 설명 문서, 가설 주소로 들어오면 프로토타입을 보여준다. */
function Root() {
  const [view, setView] = useState({ prototype: !!prototypeIn(location.hash), section: '' })
  useEffect(() => {
    const sync = (e: HashChangeEvent) => {
      const from = prototypeIn(e.oldURL)
      setView({ prototype: !!prototypeIn(location.hash), section: from ? `${from[1]}-${from[2]}` : '' })
    }
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
  }, [])
  // 문서로 돌아오면 방금 본 가설의 설명으로 이동한다.
  useLayoutEffect(() => {
    const section = view.prototype ? null : document.getElementById(view.section)
    if (section) section.scrollIntoView()
    else scrollTo(0, 0)
  }, [view])
  return view.prototype ? <App /> : <Report />
}

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>)
