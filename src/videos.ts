export type Status = 'check' | 'ready' | 'saved' | 'uploaded'
export type Video = { id: string; order: number; title: string; status: Status; unsure?: number }
export type Project = { id: string; title: string; videos: Video[] }

// 프로젝트 구성과 남은 편수(4·5·1)는 직접 쓴 계정에서 확인했다. 영상별 상태와 일부 제목은 예시다.
export const PROJECTS: Project[] = [
  { id: 'lol', title: '롤드컵 우승 뒷이야기', videos: [
    { id: 'l1', order: 1, title: '우승 뒤풀이에서 나온 이야기', status: 'check', unsure: 2 },
    { id: 'l2', order: 2, title: '결승 전날 숙소에서 생긴 일', status: 'saved' },
    { id: 'l3', order: 3, title: '모두가 놀란 밴픽', status: 'ready' },
    { id: 'l4', order: 4, title: '3용 때도 제가 스틸을 했잖아요', status: 'check', unsure: 1 },
    { id: 'l5', order: 5, title: '우승하고 제일 먼저 한 말', status: 'ready' },
  ] },
  { id: 'award', title: '쑥쑥 시상식', videos: [
    { id: 'a1', order: 1, title: '시작부터 터진 수상 소감', status: 'ready' },
    { id: 'a2', order: 2, title: '아무도 예상 못 한 신인상', status: 'ready' },
    { id: 'a3', order: 3, title: '무대 뒤 진짜 반응', status: 'check', unsure: 3 },
    { id: 'a4', order: 4, title: '눈물 참기 실패', status: 'ready' },
    { id: 'a5', order: 5, title: '마지막 단체 사진', status: 'ready' },
  ] },
  { id: 'dub', title: '더빙 게임', videos: [
    { id: 'd1', order: 1, title: '첫 대사부터 웃음 참기', status: 'uploaded' },
    { id: 'd2', order: 2, title: '목소리만 듣고 맞히기', status: 'saved' },
    { id: 'd3', order: 3, title: '한국어 더빙의 미친 텐션', status: 'uploaded' },
    { id: 'd4', order: 4, title: '이 장면을 이렇게 살린다고?', status: 'saved' },
    { id: 'd5', order: 5, title: '특별한 섬에 초대합니다', status: 'check', unsure: 1 },
  ] },
]

export const isDone = (v: Video) => v.status === 'saved' || v.status === 'uploaded'
export const remaining = (p: Project) => p.videos.filter(v => !isDone(v))

/** 이어서 할 영상. 바로 내보낼 수 있는 영상을 먼저 고르고, 없으면 자막을 확인할 영상을 고른다. */
export const nextVideo = (p: Project): Video | undefined =>
  p.videos.find(v => v.status === 'ready') ?? p.videos.find(v => v.status === 'check')

export const setStatus = (projects: Project[], id: string, status: Status): Project[] =>
  projects.map(p => ({ ...p, videos: p.videos.map(v => v.id === id ? { ...v, status } : v) }))
