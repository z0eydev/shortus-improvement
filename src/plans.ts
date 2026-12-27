// 요금과 기능 구분은 2026-12-27 쇼더스 요금제·결과 화면에서 확인한 값이다.
export type FeatureId = 'watermark' | 'sourceCaption' | 'speaker' | 'uhd'
export type PlanId = 'creator' | 'pro'

export const FEATURES: { id: FeatureId; label: string; detail: string; minPlan: PlanId }[] = [
  { id: 'watermark', label: '워터마크 없애기', detail: '쇼더스 로고 없이 저장', minPlan: 'creator' },
  { id: 'sourceCaption', label: '원본 자막 가리기', detail: '원본 자막과 새 자막이 겹치지 않게', minPlan: 'pro' },
  { id: 'speaker', label: '화자 따라가기', detail: '말하는 사람에 맞춰 화면 이동', minPlan: 'pro' },
  { id: 'uhd', label: '4K로 저장', detail: '더 선명한 화질', minPlan: 'pro' },
]

export const PLANS: Record<PlanId, {
  name: string; firstPayment: number; twoMonths: number; price: string; terms: string; includes: string[]
}> = {
  creator: {
    name: 'Creator', firstPayment: 8900, twoMonths: 17800, price: '월 8,900원',
    terms: '매월 8,900원 · 언제든 해지',
    includes: ['워터마크 없애기', '월 100크레딧 (긴 영상 약 30분)'],
  },
  pro: {
    name: 'Pro', firstPayment: 19800, twoMonths: 19800, price: '월 19,800원',
    terms: '첫 구독이면 둘째 달 0원 · 셋째 달부터 월 19,800원',
    includes: ['워터마크 없애기', '원본 자막 가리기 · 화자 따라가기 · 4K', '월 250크레딧 (긴 영상 약 75분)'],
  },
}

/** 고른 기능을 모두 쓸 수 있는 가장 저렴한 요금제. 고른 기능이 없으면 추천하지 않는다. */
export function recommendPlan(selected: readonly FeatureId[]): PlanId | null {
  if (selected.length === 0) return null
  return FEATURES.some(f => selected.includes(f.id) && f.minPlan === 'pro') ? 'pro' : 'creator'
}

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
