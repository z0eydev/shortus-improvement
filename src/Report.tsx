import type { ReactNode } from 'react'
import { LINES, needsReview } from './captions.ts'
import captionsShot from './shots/captions.webp'
import libraryShot from './shots/library.webp'
import planShot from './shots/plan.webp'
import previewShot from './shots/preview.webp'

type Rank = { n: number; problem: string; idea: string; impact: string; effort: string; sure: string; made: boolean }

const CONVERSION: Rank[] = [
  { n: 1, problem: '워터마크만 없애고 싶어도 Pro만 안내한다', idea: '원하는 기능에 맞는 요금제 추천', impact: '높음', effort: '낮음', sure: '중간', made: true },
  { n: 2, problem: 'Pro의 효과가 글로만 보인다', idea: '내 영상으로 적용 전후 비교', impact: '높음', effort: '높음', sure: '중간', made: true },
  { n: 3, problem: '무료 영상의 보관 기간이 30일인 것을 모른다', idea: '‘내 숏폼’에 남은 기간 표시', impact: '낮음', effort: '낮음', sure: '낮음', made: false },
]
const SATISFACTION: Rank[] = [
  { n: 1, problem: '틀린 자막을 모르고 저장한다', idea: '만들 때 원본 화면의 글자를 보고 자동 수정', impact: '높음', effort: '높음', sure: '높음', made: true },
  { n: 2, problem: '어떤 영상이 남았는지 모른다', idea: '‘내 숏폼’에 영상별 다음 할 일 표시', impact: '중간', effort: '낮음', sure: '중간', made: true },
  { n: 3, problem: '자동 제작에서 일부 영상이 빠진다', idea: '빠진 이유와 해결 버튼을 함께 표시', impact: '중간', effort: '중간', sure: '중간', made: false },
]
const wrongLines = LINES.filter(l => needsReview(l.source, l.heard))

export function Report() {
  return (
    <div className="report">
      <header className="cover">
        <p>패스트뷰 Product Engineer 사전 과제 · 쇼더스 개선 제안</p>
        <h1>쇼더스는 영상을 만든 다음이 더 어렵습니다</h1>
        <p className="lead">쇼츠 15편을 직접 만들어 봤습니다. 막힌 곳은 영상을 만드는 순간보다, 만든 영상을 저장하고 올리기까지의 <b>마지막 구간</b>이었습니다. 이 구간의 문제를 유료 전환과 제품 만족도로 나눠 살펴보고, 우선순위가 높은 네 가지를 눌러 볼 수 있는 프로토타입으로 만들었습니다.</p>
      </header>

      <section aria-labelledby="summary">
        <h2 id="summary">한눈에 보기</h2>
        <div className="scroll"><table className="overview">
          <thead><tr><th scope="col">주제</th><th scope="col">막히는 지점</th><th scope="col">제안</th><th scope="col">상세 내용</th></tr></thead>
          <tbody>
            <tr><th scope="rowgroup" rowSpan={2}>유료 전환율</th><td>워터마크만 없애고 싶어도 Pro만 안내한다</td><td>필요한 기능에 맞는 요금제를 추천한다</td><td><Jump to="conversion-1">맞춤 요금제</Jump></td></tr>
            <tr><td>Pro의 효과가 글로만 보인다</td><td>내 영상으로 적용 전후를 보여준다</td><td><Jump to="conversion-2">Pro 전후 비교</Jump></td></tr>
            <tr><th scope="rowgroup" rowSpan={2}>제품 만족도</th><td>틀린 자막을 모르고 저장한다</td><td>만들 때 원본 화면을 보고 고친다</td><td><Jump to="satisfaction-1">자막 자동 수정</Jump></td></tr>
            <tr><td>어떤 영상이 남았는지 모른다</td><td>영상마다 다음 할 일을 보여준다</td><td><Jump to="satisfaction-2">다음 할 일</Jump></td></tr>
          </tbody>
        </table></div>
        <p className="after-table">상세 내용마다 프로토타입을 여는 버튼과 눌러 볼 순서를 함께 적었습니다.</p>
      </section>

      <section aria-labelledby="how">
        <h2 id="how">어떻게 살펴보고 순위를 정했나</h2>
        <p>유튜브 영상 3개를 넣어 쇼츠 15편을 만들고, 그 과정을 약 48분 동안 녹화했습니다. 녹화를 다시 보며 멈추거나 헤맨 곳을 찾은 뒤, 편집 화면, 결과 화면, 내 숏폼, 요금제 페이지를 다시 확인했습니다.</p>
        <p>찾은 문제는 세 가지 기준으로 비교했습니다.</p>
        <dl className="criteria">
          <dt>임팩트</dt><dd>해결하면 결제나 만족도가 얼마나 달라질까? 많은 사용자가 지나는 화면일수록 높게 봤습니다.</dd>
          <dt>난이도</dt><dd>화면만 바꾸면 되는가, 영상 처리까지 바꿔야 하는가?</dd>
          <dt>확신</dt><dd>직접 여러 번 확인한 문제인가, 짐작에 가까운가?</dd>
        </dl>
        <p>실제 사용자 데이터가 없어 점수로 계산하지 않고 높음, 중간, 낮음으로 나눴습니다.</p>
      </section>

      <section aria-labelledby="t1" className="topic">
        <h2 id="t1">주제 1. 무료 사용자의 유료 전환율을 높인다</h2>

        <h3>직접 써 보며 발견한 것</h3>
        <ul className="findings">
          <li><b>필요한 것보다 비싼 요금제로 안내합니다.</b> 결과 화면의 유료 기능 네 가지가 모두 Pro(월 19,800원)로 연결됩니다. 그중 워터마크 제거는 Creator(월 8,900원)부터 쓸 수 있지만, 이 화면에는 Creator가 나오지 않습니다.</li>
          <li><b>Pro를 쓰면 내 영상이 어떻게 바뀌는지 알 수 없습니다.</b> 만든 영상에는 원본 자막과 새 자막이 겹쳐 보였습니다. Pro의 ‘원본 자막 가리기’로 해결할 수 있는 문제인데, 화면에는 기능 이름과 설명만 있습니다.</li>
          <li><b>보관 기간을 요금제 페이지에서야 알 수 있습니다.</b> 무료 영상의 보관 기간은 30일이지만, 영상이 모여 있는 ‘내 숏폼’에는 안내가 없습니다.</li>
        </ul>

        <h3>가설과 우선순위</h3>
        <RankTable rows={CONVERSION} label="유료 전환 가설 순위" />
        <p className="after-table">1순위와 2순위는 기대하는 효과가 비슷합니다. 1순위는 안내 화면만 바꾸면 되지만 2순위는 영상마다 미리보기를 만들어야 하므로, <b>더 적은 비용으로 먼저 확인할 수 있는 쪽</b>을 앞에 뒀습니다. 3순위는 만들기 쉬워도 결제를 막는다는 근거가 약했습니다.</p>

        <Hypothesis id="conversion-1" title="1순위. 맞춤 요금제" to="conversion/1"
          guess="저장하기 전에 원하는 기능을 고르게 하고 맞는 요금제를 추천하면, 지금처럼 Pro만 안내할 때보다 결제율이 오르고 방문자당 매출은 줄지 않을 것이다."
          shot={planShot} alt="워터마크 없애기를 고르자 Creator 요금제를 추천하는 화면" caption="워터마크 없애기만 고르면 Creator를 추천합니다."
          steps={['‘PC에 저장’이나 ‘채널에 올리기’를 누릅니다.', '‘워터마크 없애기’만 고르면 Creator를 추천합니다.', '‘원본 자막 가리기’를 더하면 Pro로 바뀝니다.', '‘다시 보지 않기’를 체크하면 다음부터 창 없이 바로 저장됩니다.', '위쪽에서 ‘지금 방식’, ‘두 요금제 비교’, ‘맞춤 추천’을 바꿔 비교합니다.']}>
          <Part title="문제">워터마크만 없애고 싶은 사용자는 월 19,800원짜리 안내를 보고 결제를 포기할 수 있습니다. 월 8,900원으로도 해결된다는 사실을 알려면 요금제 페이지로 가서 직접 비교해야 합니다.</Part>
          <Part title="개선 방안">영상을 저장하거나 올리려 할 때 바꾸고 싶은 것을 고르게 합니다. 고른 기능을 모두 쓸 수 있는 가장 저렴한 요금제를 추천하고, 이유도 함께 보여줍니다. Creator를 추천할 때도 Pro의 첫 두 달 가격을 알려 직접 비교할 수 있게 했습니다. 결제하지 않고 무료 영상을 저장하는 버튼도 남겨 뒀습니다.</Part>
          <Part title="트레이드오프: 무료 사용자가 저장할 때마다 창을 봐야 할까?">처음에는 저장할 때마다 창을 띄웠습니다. 하지만 한 번에 여러 편을 만드는 서비스라, 5편을 저장하면 같은 창을 5번 닫아야 했습니다. 결제를 늘리려다 만족도를 떨어뜨릴 수 있어, 창에 ‘다시 보지 않기’를 넣었습니다. 체크하면 그다음부터 바로 저장되고, 요금제가 궁금할 때는 ‘요금제 보기’로 다시 열 수 있습니다.</Part>
          <Part title="트레이드오프: 더 싼 요금제를 보여주면 매출이 줄지 않을까?">
            그럴 수 있습니다. Pro는 첫 구독 때 둘째 달이 무료라서 두 달만 보면 차이가 거의 없습니다. 하지만 1년을 보면 Creator 약 2명이 결제해야 Pro 1명과 매출이 같습니다. 그래서 결제율이 올라도 방문자당 매출이 줄면 실패로 보기로 했습니다.
          </Part>
          <div className="scroll"><table>
            <thead><tr><th scope="col">이용 기간</th><th scope="col">Creator 1명</th><th scope="col">Pro 1명</th><th scope="col">Pro 1명과 같아지는 Creator 수</th></tr></thead>
            <tbody>
              <tr><th scope="row">첫 결제</th><td>8,900원</td><td>19,800원</td><td>약 2.2명</td></tr>
              <tr><th scope="row">2개월</th><td>17,800원</td><td>19,800원</td><td>약 1.1명</td></tr>
              <tr><th scope="row">12개월</th><td>106,800원</td><td>217,800원</td><td>약 2명</td></tr>
            </tbody>
          </table></div>
          <Check
            test="무료 사용자를 세 그룹으로 나눠 지금 방식, 두 요금제 비교, 맞춤 추천을 보여줍니다. 맞춤 추천의 결제율이 올라도 저장할 때 안내했거나 싼 요금제가 보인 덕분일 수 있습니다. 그래서 같은 순간에 두 요금제를 나란히 보여주는 방식도 넣어, 추천 자체의 효과를 구분합니다."
            measure="결과 화면을 본 사람 중 결제한 비율" stop="방문자당 매출이나 저장을 끝까지 마친 비율이 지금 방식보다 줄어들 때" />
        </Hypothesis>

        <Hypothesis id="conversion-2" title="2순위. Pro 전후 비교" to="conversion/2"
          guess="내 영상에 Pro를 적용한 모습을 보여주면, 글로 설명할 때보다 Pro 결제율이 오를 것이다."
          shot={previewShot} alt="같은 장면의 Pro 적용 전과 후를 나란히 보여주는 화면" caption="방금 만든 영상의 같은 장면으로 전후를 비교합니다."
          steps={['결과 화면에서 ‘내 영상에 Pro를 적용하면’을 봅니다.', '워터마크 없애기, 원본 자막 가리기, 화자 따라가기를 눌러 차이를 비교합니다.', '‘Pro로 이 영상 다시 만들기’를 누르면 왼쪽 영상에 모두 적용됩니다.', '위쪽에서 ‘지금 방식’으로 바꿔 글로만 설명할 때와 비교합니다.']}>
          <Part title="문제">‘화자 따라가기’나 ‘원본 자막 가리기’는 이름만으로 결과를 떠올리기 어렵습니다. 내 영상이 얼마나 좋아지는지 모르면 월 19,800원을 낼 이유도 찾기 어렵습니다.</Part>
          <Part title="개선 방안">다른 사람의 예시 영상이 아니라 방금 만든 내 영상의 한 장면을 씁니다. 기능을 하나씩 골라 무엇이 달라지는지 확인하고, 마음에 들면 그 자리에서 Pro로 다시 만들 수 있습니다. 워터마크만 필요한 사람에게는 Creator로도 충분하다고 알려 줍니다.</Part>
          <Part title="트레이드오프: 결제하지 않을 사람의 미리보기까지 만들어야 할까?">미리보기를 만들 때마다 처리 비용이 듭니다. 그래서 처음부터 영상 전체를 만들지 않고, 한 장면의 이미지로 반응을 먼저 확인하는 것이 좋다고 봤습니다.</Part>
          <Check
            test="글로 설명하는 지금 방식과 한 장면 전후 비교를 나눠 보여줍니다. 전후 비교의 결제율이 오르면 그다음에 짧은 영상 미리보기로 넓힙니다."
            measure="결과 화면을 본 사람 중 Pro를 결제한 비율" stop="환불률이 오르거나, 미리보기 비용이 늘어난 매출보다 클 때" />
        </Hypothesis>

        <Later title="3순위. 남은 보관 기간 표시">‘내 숏폼’에 ‘12일 뒤 삭제’처럼 남은 기간을 보여주는 방법입니다. 만들기는 쉽지만 사용자가 보관 기간 때문에 결제를 망설인다는 근거를 찾지 못했습니다. 결제 버튼과 함께 보여주면 불안하게 만들어 결제를 끌어내는 방식이 될 수도 있습니다. 전환을 높이는 방법보다 <b>사용자가 꼭 알아야 할 안내</b>로 따로 다루는 것이 맞다고 판단했습니다.</Later>
      </section>

      <section aria-labelledby="t2" className="topic">
        <h2 id="t2">주제 2. 제품 만족도를 높인다</h2>

        <h3>직접 써 보며 발견한 것</h3>
        <ul className="findings">
          <li><b>자막이 틀려도 알려주지 않을 때가 많습니다.</b> 쇼더스에는 틀린 단어를 자동으로 고치고 알려주는 ‘단어 확인’이 있습니다. ‘월지’를 ‘월즈’로 바르게 고친 영상도 있었습니다. 하지만 자막을 확인한 10편 중 8편에는 표시가 없었고, 그 8편 중 최소 4편에 틀린 자막이 있었습니다.</li>
          <li><b>다 만든 영상도 ‘할 일’에 남아 있습니다.</b> 상세 화면에는 ‘완성’이라고 나오지만 목록의 ‘완성’ 탭은 0입니다. 발행하지 않은 영상을 할 일로 묶는 것으로 보이는데, PC에 저장해서 쓰는 사용자는 무엇을 더 해야 하는지 알기 어렵습니다.</li>
          <li><b>남은 영상을 찾기 어렵습니다.</b> 한 편만 남은 프로젝트에서 ‘이어하기’를 눌러도 남은 영상이 아니라 후보 1이 열립니다.</li>
          <li><b>자동으로 맡겨도 일부 영상이 빠집니다.</b> 3분 구간에서 5편을 만들도록 맡겼을 때 약 6분 뒤 2편만 완성됐습니다. 3편을 더 만들 수 있다는 안내는 있었지만, 왜 빠졌는지는 찾지 못했습니다.</li>
        </ul>

        <h3>가설과 우선순위</h3>
        <RankTable rows={SATISFACTION} label="제품 만족도 가설 순위" />
        <p className="after-table">1순위는 셋 중 구현이 가장 어렵습니다. 그래도 자막은 영상의 품질을 바로 떨어뜨리고, 여러 영상에서 직접 확인한 문제라 앞에 뒀습니다. 2순위는 만들기 쉽지만 영상을 여러 편 만든 사용자에게만 도움이 됩니다. 그래서 <b>영상을 한 편만 만들어도 겪을 수 있는 문제를 먼저</b> 풀기로 했습니다.</p>

        <Hypothesis id="satisfaction-1" title="1순위. 자막 자동 수정" to="satisfaction/1"
          guess="자막을 만들 때 원본 화면의 글자를 함께 참고하면, 틀린 자막과 사용자가 직접 고치는 일이 줄어들 것이다."
          shot={captionsShot} alt="편집 화면에서 자동으로 고친 단어와 확인이 필요한 자막을 보여주는 화면" caption="확실한 단어는 고치고, 애매한 단어만 물어봅니다."
          steps={['‘직접 편집’을 누르면 자막을 만든 뒤 편집 화면이 열립니다.', '자동으로 고친 단어를 보고, 필요하면 되돌립니다.', '애매한 ‘깁새가’는 원본대로 바꿀지 고릅니다.', '‘디자인으로 이동’, ‘영상 만들기’를 차례로 눌러 완성합니다.', '처음으로 돌아가 ‘자동 완성’을 누르면 편집을 건너뛸 때의 안내를 볼 수 있습니다.', '위쪽에서 ‘지금 방식’으로 바꿔 비교합니다.']}>
          <Part title="문제">아래는 직접 만든 더빙 영상에서 나온 자막입니다. 원본 화면에 맞는 글자가 적혀 있는데도 자막은 다르게 나왔고, 세 곳 모두 ‘단어 확인’에 표시되지 않았습니다.</Part>
          <div className="scroll"><table>
            <thead><tr><th scope="col">원본 화면의 글자</th><th scope="col">쇼더스가 만든 자막</th></tr></thead>
            <tbody>{wrongLines.map(l => <tr key={l.id}><td>{l.source}</td><td>{l.heard}</td></tr>)}</tbody>
          </table></div>
          <Part title="개선 방안">자동 수정은 이미 있으므로, 새로 더하는 것은 <b>원본 화면의 글자라는 근거</b>입니다. 자막을 만들 때 말소리와 원본 화면의 글자를 비교해, 지금 놓치는 오류까지 찾습니다. ‘연애를’과 ‘연회를’처럼 소리가 비슷하면 화면의 글자로 고칩니다. 덜 비슷하면 마음대로 바꾸지 않고 편집 화면에서 사용자에게 물어봅니다. 자동으로 고친 단어도 언제든 되돌릴 수 있습니다.</Part>
          <Part title="트레이드오프: 자동 수정이 맞는 자막을 틀리게 바꾸면?">화면의 글자도 잘못 읽을 수 있고, 원본 자막이 실제 말과 다를 수도 있습니다. 모두 자동으로 고치면 편하지만 틀렸을 때 알아채기 어렵습니다. 그래서 확실한 단어만 고치고, 고친 내용을 숨기지 않고 보여주기로 했습니다. 고칠지 물어볼지 나누는 기준은 예시에 맞춘 임시값이라, 실제로는 더 많은 영상으로 정해야 합니다.</Part>
          <Part title="트레이드오프: 구현이 어려운데 먼저 해야 할까?">두 단어를 비교하는 일은 쉽지만 그 앞 단계가 어렵습니다. 화면에는 간판이나 게임 글자도 섞여 있어 자막만 골라내야 하고, 자막이 나오는 시간과 말하는 시간도 맞춰야 합니다. 그래서 바로 개발하지 않고, 사람이 옮겨 적은 화면 글자로 효과부터 확인하려고 합니다. 효과가 있으면 자막 위치가 고정된 영상부터 적용해 범위를 줄입니다.</Part>
          <Check
            test="먼저 이미 만든 영상 몇 편의 화면 글자를 사람이 옮겨 적고, 그 글자로 자막을 고쳤을 때 오류가 얼마나 줄어드는지 비교합니다. 글자를 읽는 기능을 개발하거나 사용자에게 공개하지 않고도 효과를 알 수 있습니다. 오류가 충분히 줄어들면 자막 위치가 고정된 영상에 먼저 적용하고, A/B 테스트로 사용자의 수정 횟수까지 확인합니다."
            measure="사람이 검수한 틀린 자막 수, 사용자가 자막을 고친 횟수" stop="자동 수정을 되돌린 비율이나 영상 제작 시간이 크게 늘 때" />
          <div className="part">
            <h4>이 가설은 만들면서 두 번 바꿨습니다</h4>
            <ol className="changes">
              <li><b>저장할 때 틀린 자막을 알려준다</b><span>만들어 보니 검수를 사용자에게 떠넘기는 방식이었습니다. 처음부터 자막을 잘 만드는 것이 먼저라고 판단했습니다.</span></li>
              <li><b>만들 때 자동으로 고치고, 결과 화면에서 확인한다</b><span>원인에는 가까워졌지만 영상이 다 만들어진 뒤라, 고치면 다시 만들어야 했습니다.</span></li>
              <li><b>만들 때 고치고, 편집 화면에서 확인한다</b><span>원래 자막을 다듬는 단계에 맞췄습니다. 편집을 건너뛰는 자동 완성에서만 결과 화면에 짧게 알립니다.</span></li>
            </ol>
          </div>
        </Hypothesis>

        <Hypothesis id="satisfaction-2" title="2순위. 다음 할 일" to="satisfaction/2"
          guess="영상마다 다음 할 일을 보여주면, 만든 영상을 끝까지 저장하거나 올리는 비율이 높아질 것이다."
          shot={libraryShot} alt="영상마다 다음 할 일과 버튼을 보여주는 내 숏폼 화면" caption="이어하기를 누르면 남은 영상으로 바로 안내합니다."
          steps={['‘더빙 게임’의 ‘이어하기’를 누르면 하나 남은 영상으로 이동합니다.', '영상 옆 버튼으로 자막을 확인하거나 저장하면 남은 수가 바뀝니다.', '위쪽 버튼으로 바로 내보낼 영상만 골라 봅니다.', '위쪽에서 ‘지금 방식’으로 바꿔 ‘이어하기’를 누르면 후보 1이 열립니다.']}>
          <Part title="문제">저도 영상을 다 만들었는데 왜 ‘할 일’에 있는지 헷갈렸습니다. ‘완성’이 상세 화면에서는 영상을 만들었다는 뜻이고, 목록에서는 발행까지 마쳤다는 뜻으로 보였기 때문입니다. 게다가 프로젝트마다 남은 편수만 보입니다. 어떤 영상이 남았는지 알려면 후보를 하나씩 열어 봐야 합니다. 한 번에 여러 편을 만드는 서비스라서 영상이 쌓일수록 더 불편해집니다.</Part>
          <Part title="개선 방안">프로젝트가 아니라 영상을 기준으로 보여줍니다. 영상마다 ‘애매한 자막 2곳을 확인해 주세요’, ‘바로 내보낼 수 있어요’처럼 다음에 할 일을 적고, 바로 누를 수 있는 버튼을 붙였습니다. ‘이어하기’는 바로 내보낼 수 있는 영상을 먼저 안내합니다. PC에 저장하거나 채널에 올리면 모두 ‘끝난 영상’으로 옮겨, 발행하지 않는 사용자도 일을 마칠 수 있게 했습니다.</Part>
          <Part title="트레이드오프: 화면이 복잡해지지 않을까?">영상을 모두 펼치면 목록이 길어집니다. 그래서 끝난 영상은 기본 화면에서 숨기고 남은 영상만 보여줍니다. 영상이 한두 편인 사용자에게는 차이가 작아서 2순위로 뒀습니다.</Part>
          <Check
            test="영상을 두 편 이상 만든 사용자를 대상으로, 지금의 프로젝트 목록과 영상별 할 일 목록을 비교합니다."
            measure="만든 뒤 7일 안에 저장하거나 올린 영상 비율" stop="새 영상 만들기가 줄어들 때" />
        </Hypothesis>

        <Later title="3순위. 빠진 영상의 이유와 해결 버튼">빠진 영상마다 이유를 알려주고 ‘다시 만들기’ 같은 버튼을 붙이는 방법입니다. 직접 겪은 문제지만 한 번뿐이라 얼마나 자주 생기는지 알 수 없습니다. 이유를 보여주려면 실패 원인도 먼저 나눠야 합니다. 화면을 만들기 전에 <b>실패 기록부터 확인하는 것이 순서</b>라고 판단했습니다.</Later>
      </section>

      <section aria-labelledby="scope">
        <h2 id="scope">무엇을 만들고 무엇을 뺐나</h2>
        <p>가설을 확인하는 데 필요한 선택과 화면 흐름은 직접 눌러 볼 수 있게 만들었습니다. 가설과 관계없이 시간이 많이 드는 부분은 준비한 데이터로 흉내 냈습니다.</p>
        <div className="scroll"><table>
          <thead><tr><th scope="col">실제로 움직이는 것</th><th scope="col">흉내 낸 것</th></tr></thead>
          <tbody>
            <tr><td>고른 기능에 맞는 요금제 추천</td><td>결제</td></tr>
            <tr><td>두 문구를 비교해 자막을 고치고 되돌리기</td><td>말소리 받아쓰기, 화면 글자 읽기</td></tr>
            <tr><td>Pro 기능별 전후 화면 바꾸기</td><td>영상 처리, PC 저장, 채널 올리기</td></tr>
            <tr><td>할 일별로 골라 보기, 이어하기</td><td>계정의 영상 목록</td></tr>
          </tbody>
        </table></div>
        <p className="after-table">프로토타입은 React와 TypeScript로 만들었습니다. 버튼을 누르면 검증에 쓸 기록이 화면 오른쪽에 쌓입니다. 어떤 데이터를 모아야 하는지 보여주기 위한 것으로, 다른 곳에 저장되지 않습니다.</p>
      </section>

      <section aria-labelledby="limits">
        <h2 id="limits">한계</h2>
        <ul className="findings">
          <li><b>한 사람의 사용 기록입니다.</b> 결제 데이터가 없어 실제 전환 효과는 알 수 없습니다. 실제 업무라면 결과 화면에서 요금제 페이지로 가는 비율부터 확인하겠습니다.</li>
          <li><b>원본 화면에 자막이 없으면 비교할 글자가 없습니다.</b> 이런 영상에는 자막을 만든 뒤 검수하는 단계를 하나 더 넣는 방법을 검토하겠습니다. 앞뒤 문맥에 맞지 않는 단어를 찾고, 그 부분의 말소리를 다시 확인하는 방식입니다. 정답으로 삼을 글자가 없으므로 자동으로 고치지 않고 편집 화면에서 사용자에게 물어봅니다. 쇼더스에도 틀린 단어를 고치고 알려주는 ‘단어 확인’ 기능이 있지만, 직접 써 보니 놓치는 오류가 많았습니다. 새 단계를 만들기 전에 이 기능이 왜 놓치는지부터 살펴보겠습니다.</li>
          <li><b>저장할 때의 안내 창은 새로 생기는 단계입니다.</b> ‘다시 보지 않기’가 있어도 무료로 저장하려는 사용자를 잠시 막습니다. 바로 체크하거나 저장을 그만두는 사람이 많으면, 창을 처음 한 번만 띄우거나 버튼만 남기는 방식을 시험해야 합니다.</li>
        </ul>
      </section>

      <section aria-labelledby="time">
        <h2 id="time">쓴 시간과 작업 방식</h2>
        <p>모두 약 3시간을 썼고, 그중 절반을 서비스를 직접 써 보는 데 썼습니다.</p>
        <div className="scroll"><table className="time">
          <thead><tr><th scope="col">과정</th><th scope="col">한 일</th><th scope="col">시간</th></tr></thead>
          <tbody>
            <tr><th scope="row">직접 써 보며 문제 찾기</th><td>쇼츠 15편을 만들며 결제와 만족도를 막는 지점을 찾고, 어디를 중점으로 볼지 정했습니다.</td><td>1시간 30분</td></tr>
            <tr><th scope="row">가설 검토와 프로토타입</th><td>직접 겪은 문제와 녹화 영상을 바탕으로 AI(Claude)와 가설을 정리하고, 타당한지 따져 봤습니다. 무엇을 어디까지 만들지는 제가 정했습니다. 코드는 AI가 작성했고, 저는 눌러 보며 자막을 확인하는 단계를 옮기고 요금제 창에 ‘다시 보지 않기’를 넣는 등 흐름을 고쳤습니다.</td><td>1시간</td></tr>
            <tr><th scope="row">문서 작성</th><td>AI가 문서를 작성했고, 저는 구성과 내용을 검토하며 고칠 방향을 정했습니다.</td><td>30분</td></tr>
          </tbody>
        </table></div>
      </section>
    </div>
  )
}

/** 주소를 바꾸지 않고 문서 안에서 이동한다. 주소의 #은 프로토타입 화면을 고르는 데 쓴다. */
const Jump = ({ to, children }: { to: string; children: ReactNode }) =>
  <button className="jump" onClick={() => document.getElementById(to)?.scrollIntoView()}>{children}</button>

const Part = ({ title, children }: { title: string; children: ReactNode }) =>
  <div className="part"><h4>{title}</h4><p>{children}</p></div>

const Later = ({ title, children }: { title: string; children: ReactNode }) =>
  <article className="later"><h3>{title} <span>만들지 않음</span></h3><p>{children}</p></article>

const Check = ({ test, measure, stop }: { test: string; measure: string; stop: string }) => (
  <div className="part">
    <h4>검증 방법</h4>
    <p>{test}</p>
    <dl className="check"><dt>성공 지표</dt><dd>{measure}</dd><dt>중단 기준</dt><dd>{stop}</dd></dl>
  </div>
)

function RankTable({ rows, label }: { rows: Rank[]; label: string }) {
  return (
    <div className="scroll"><table className="ranking" aria-label={label}>
      <thead><tr><th scope="col">순위</th><th scope="col">막히는 지점과 개선 방안</th><th scope="col">임팩트</th><th scope="col">난이도</th><th scope="col">확신</th><th scope="col">구현</th></tr></thead>
      <tbody>{rows.map(r => (
        <tr key={r.n}><td>{r.n}</td><th scope="row">{r.problem}<span>{r.idea}</span></th><td>{r.impact}</td><td>{r.effort}</td><td>{r.sure}</td><td>{r.made ? '프로토타입' : '문서만'}</td></tr>
      ))}</tbody>
    </table></div>
  )
}

function Hypothesis({ id, title, to, guess, shot, alt, caption, steps, children }: {
  id: string; title: string; to: string; guess: string; shot: string; alt: string; caption: string; steps: string[]; children: ReactNode
}) {
  return (
    <article className="hypothesis" id={id}>
      <h3>{title}</h3>
      <p className="guess">{guess}</p>
      <div className="try">
        <figure><a href={`#/${to}`} aria-label={`${title} 프로토타입 열기`}><img src={shot} alt={alt} /></a><figcaption>{caption}</figcaption></figure>
        <div>
          <h4>눌러 볼 순서</h4>
          <ol>{steps.map(s => <li key={s}>{s}</li>)}</ol>
          <a className="open" href={`#/${to}`}>프로토타입 열기</a>
        </div>
      </div>
      {children}
    </article>
  )
}
