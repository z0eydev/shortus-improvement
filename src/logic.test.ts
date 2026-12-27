import assert from 'node:assert/strict'
import test from 'node:test'
import { GENERATED, generateCaption, LINES, markChanges, needsReview } from './captions.ts'
import { recommendPlan } from './plans.ts'
import { nextVideo, PROJECTS, remaining, setStatus } from './videos.ts'

test('고른 기능을 모두 쓸 수 있는 가장 저렴한 요금제를 추천한다', () => {
  assert.equal(recommendPlan([]), null)
  assert.equal(recommendPlan(['watermark']), 'creator')
  assert.equal(recommendPlan(['sourceCaption']), 'pro')
  assert.equal(recommendPlan(['watermark', 'uhd']), 'pro')
})

test('뜻이 달라진 자막만 확인 대상으로 고른다', () => {
  assert.deepEqual(LINES.filter(l => needsReview(l.source, l.heard)).map(l => l.id), [2, 5, 6])
})

test('원본 자막이 없으면 확인을 요청하지 않는다', () => {
  assert.equal(needsReview('', '아무 말'), false)
})

test('다른 단어만 강조하고 숫자 표기 차이는 무시한다', () => {
  const changed = (a: string, b: string) => markChanges(a, b).filter(w => w.changed).map(w => w.text)
  assert.deepEqual(changed(LINES[4].heard, LINES[4].source), ['연애를'])
  assert.deepEqual(changed(LINES[5].heard, LINES[5].source), ['깁새가'])
  assert.deepEqual(changed('열여섯 번 성공', '16번 성공'), [])
})

test('소리가 비슷한 단어만 자동으로 고치고 애매한 곳은 남긴다', () => {
  assert.deepEqual(GENERATED[2], { caption: '토벌을 한다고?', fixes: [{ from: '도발을', to: '토벌을' }], unsure: false })
  assert.deepEqual(GENERATED[5], { caption: '연회를 하면 자기도 모르게 너무 즐기게 되죠.', fixes: [{ from: '연애를', to: '연회를' }], unsure: false })
  assert.deepEqual(GENERATED[6], { caption: '수상한 깁새가 느껴져.', fixes: [], unsure: true })
  for (const id of [1, 3, 4]) assert.deepEqual(GENERATED[id].fixes, [])
})

test('원본 자막이 없으면 받아쓴 글을 그대로 쓴다', () => {
  assert.deepEqual(generateCaption('', '연애를 하면'), { caption: '연애를 하면', fixes: [], unsure: false })
})

test('남은 편수와 이어서 할 영상을 찾는다', () => {
  assert.deepEqual(PROJECTS.map(p => remaining(p).length), [4, 5, 1])
  assert.deepEqual(PROJECTS.map(p => nextVideo(p)?.id), ['l3', 'a1', 'd5'])
  const finished = setStatus(PROJECTS, 'd5', 'uploaded')[2]
  assert.equal(nextVideo(finished), undefined)
})
