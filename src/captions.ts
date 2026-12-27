export type CaptionLine = {
  id: number; time: string
  /** 원본 화면에 적힌 글자 */
  source: string
  /** 지금 쇼더스가 말소리를 받아쓴 자막 */
  heard: string
}

// 직접 만든 더빙 쇼츠에서 관찰한 문구다. 틀린 3곳 모두 쇼더스의 '단어 확인'에 표시되지 않았다. 시간은 어림값이다.
// 실제 서비스라면 source는 원본 화면의 글자 인식(OCR) 결과가 된다.
export const LINES: CaptionLine[] = [
  { id: 1, time: '0:10', source: '맛있는 게 또 나왔으니까 가서 먹자고?', heard: '맛있는 게 또 나왔으니까 가서 먹자고.' },
  { id: 2, time: '0:15', source: '토벌을 한다고?', heard: '도발을 한다고?' },
  { id: 3, time: '0:30', source: '굉장하다!', heard: '굉장하다.' },
  { id: 4, time: '0:32', source: '엄청 환영해줘!', heard: '엄청 환영해줘.' },
  { id: 5, time: '0:35', source: '연회를 하면 자기도 모르게 너무 즐기게 되죠?', heard: '연애를 하면 자기도 모르게 너무 즐기게 되죠.' },
  { id: 6, time: '0:45', source: '수상한 낌새가 느껴져', heard: '수상한 깁새가 느껴져.' },
]
/** 미리보기에 먼저 보여줄 장면 */
export const HERO = LINES[4]
export const VIDEO_TITLE = '특별한 섬에 초대합니다'

const NUMBERS: Record<string, string> = { 열여섯: '16' }
const clean = (word: string) => {
  const w = word.replace(/[^\p{L}\p{N}]/gu, '')
  return NUMBERS[w] ?? w
}
const normalize = (text: string) => text.split(/\s+/).map(clean).join('')

function isSubsequence(short: string, long: string) {
  let i = 0
  for (const ch of long) if (ch === short[i]) i++
  return i === short.length
}

/** 띄어쓰기·문장부호·숫자 표기 차이와, 원본이 말을 줄여 적은 경우는 오류로 보지 않는다. */
export const needsReview = (source: string, caption: string) =>
  source.trim() !== '' && !isSubsequence(normalize(source), normalize(caption))

export type Word = { text: string; changed: boolean }

/** 글자 단위 최장 공통 부분수열로 text에서 other와 다른 단어를 찾는다. */
export function markChanges(text: string, other: string): Word[] {
  const words = text.split(/\s+/).filter(Boolean)
  const a = words.map(clean).join('')
  const b = normalize(other)
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
  const same = new Set<number>()
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { same.add(i); i++; j++ }
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) i++
    else j++
  }
  let at = 0
  return words.map(word => {
    const size = clean(word).length
    const changed = Array.from({ length: size }, (_, k) => at + k).some(k => !same.has(k))
    at += size
    return { text: word, changed }
  })
}

function distance<T>(a: readonly T[], b: readonly T[], swap: (x: T, y: T) => number, gap: number) {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => i === 0 ? j * gap : j === 0 ? i * gap : 0))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j - 1] + swap(a[i - 1], b[j - 1]), d[i - 1][j] + gap, d[i][j - 1] + gap)
  return d
}

/** 두 단어를 자모로 풀어 비교한 소리의 비슷한 정도(0~1). */
export function similarity(a: string, b: string) {
  const x = [...clean(a).normalize('NFD')], y = [...clean(b).normalize('NFD')]
  const longest = Math.max(x.length, y.length)
  return longest === 0 ? 1 : 1 - distance(x, y, (p, q) => p === q ? 0 : 1, 1)[x.length][y.length] / longest
}

/** 이 값 이상 비슷하면 잘못 들은 같은 단어로 본다. 예시에 맞춘 임시 기준이라 실제 데이터로 다시 정해야 한다. */
const SAME_WORD = 0.75
const GAP = 0.7

export type Generated = { caption: string; fixes: { from: string; to: string }[]; unsure: boolean }

/** 받아쓴 글에서 화면 글자와 소리가 비슷한 단어만 고치고, 그래도 뜻이 다르면 확인 대상으로 남긴다. */
export function generateCaption(source: string, heard: string): Generated {
  if (!needsReview(source, heard)) return { caption: heard, fixes: [], unsure: false }
  const from = heard.split(/\s+/), to = source.split(/\s+/)
  const cost = (x: string, y: string) => 1 - similarity(x, y)
  const d = distance(from, to, cost, GAP)
  const words = [...from]
  const fixes: Generated['fixes'] = []
  for (let i = from.length, j = to.length; i > 0 && j > 0;) {
    if (d[i][j] === d[i - 1][j - 1] + cost(from[i - 1], to[j - 1])) {
      i--; j--
      if (clean(from[i]) !== clean(to[j]) && similarity(from[i], to[j]) >= SAME_WORD) {
        words[i] = to[j]
        fixes.unshift({ from: from[i], to: to[j] })
      }
    } else if (d[i][j] === d[i - 1][j] + GAP) i--
    else j--
  }
  const caption = words.join(' ')
  return { caption, fixes, unsure: needsReview(source, caption) }
}

export const GENERATED: Record<number, Generated> =
  Object.fromEntries(LINES.map(l => [l.id, generateCaption(l.source, l.heard)]))
