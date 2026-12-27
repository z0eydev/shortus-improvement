type FrameProps = { source: string; watermark: boolean; hideSource: boolean; follow: boolean }

/** 실제 인물 영상 대신 단순한 그림으로 쇼츠 결과를 보여준다. */
export function Phone({ caption, ...frame }: FrameProps & { caption: string }) {
  return (
    <figure className="phone" aria-label={`완성된 쇼츠 미리보기. 자막: ${caption}`}>
      <p className="title">특별한 섬에<b>초대합니다</b></p>
      <Frame {...frame} />
      <p className="caption">{caption}</p>
    </figure>
  )
}

export function Frame({ source, watermark, hideSource, follow }: FrameProps) {
  return (
    <div className="scene">
      <svg viewBox={follow ? '116 34 180 101' : '0 0 320 180'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="320" height="180" fill="#8fcbe3" />
        <circle cx="272" cy="32" r="15" fill="#fff0b8" />
        <path d="M0 92h320v40H0z" fill="#3f93b5" />
        <path d="M0 126c70-14 240-14 320 0v54H0z" fill="#e6cd9a" />
        <path d="M30 134c4-30 2-50-4-70l7-1c7 22 8 44 5 71z" fill="#7a5636" />
        <path d="M29 64c-14-12-27-9-33 2 12-5 22-4 33-2zM29 64c4-16 18-20 29-12-12 1-20 5-29 12zM29 64c14-4 26 4 27 16-8-9-17-13-27-16z" fill="#2f7d4f" />
        <g><circle cx="112" cy="84" r="23" fill="#d9a583" /><path d="M89 80c0-30 46-30 46 0-12-9-34-9-46 0z" fill="#1d1a1a" /><path d="M66 180c0-52 20-70 46-70s46 18 46 70z" fill="#20242c" /></g>
        <g><circle cx="206" cy="76" r="25" fill="#e3b18f" /><path d="M181 72c0-34 50-34 50 0-13-10-37-10-50 0z" fill="#2a211d" /><path d="M156 180c0-56 22-76 50-76s50 20 50 76z" fill="#e8e2d6" /></g>
      </svg>
      {watermark && <span className="watermark">ShortUs</span>}
      {!hideSource && <span className="burned">{source}</span>}
    </div>
  )
}
