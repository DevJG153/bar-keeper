import type { ReactNode } from 'react'
import type { Inventory } from '../hooks/useItems'
import type { KeepingState } from '../hooks/useKeepings'
import type { OrderState } from '../hooks/useOrders'
import { formatDateLabel, summarize } from '../lib/home'
import { formatDaysLeft, todayString } from '../lib/keeping'
import { displayName } from '../lib/order'

type Props = {
  isLoggedIn: boolean
  // 로그인한 계정의 이메일. 체험 모드에서는 빈 문자열
  accountEmail: string
  keepingState: KeepingState
  inventory: Inventory
  orderState: OrderState
  // 카드를 누르면 해당 페이지로 간다
  onOpenKeeping: () => void
  onOpenReorder: () => void
  onOpenOrder: () => void
}

// 카드 하나에 이름을 몇 개까지 보여줄지. 나머지는 "외 N"으로 줄인다
const PREVIEW_COUNT = 3

/** 홈: 앱을 열면 오늘 확인할 일(치울 병, 부족한 재고, 기다리는 발주)을 한 화면에 보여준다 */
function HomePage({
  isLoggedIn,
  accountEmail,
  keepingState,
  inventory,
  orderState,
  onOpenKeeping,
  onOpenReorder,
  onOpenOrder,
}: Props) {
  const today = todayString()
  const summary = summarize(keepingState.keepings, inventory.items, orderState.orders, today)

  const loading = keepingState.loading || inventory.loading || orderState.loading
  const errors = [keepingState.error, inventory.error, orderState.error].filter(Boolean)

  // 만료된 병을 먼저, 그다음 임박한 병을 보여준다
  const bottles = [
    ...summary.expired.map((keeping) => ({ keeping, isExpired: true })),
    ...summary.expiringSoon.map((keeping) => ({ keeping, isExpired: false })),
  ]
  const reorderCount = summary.reorderItems.length
  const hasOrderWork = summary.pendingOrderCount > 0 || summary.notOrderedCount > 0

  return (
    <>
      <section className="page-head">
        <h1>오늘 할 일</h1>
        <p className="page-sub">{formatDateLabel(today)}</p>
        {/* 어느 매장 계정의 데이터를 보고 있는지 알 수 있게 이메일을 보여준다 */}
        {isLoggedIn && accountEmail && (
          <p className="notice">
            <strong className="account-email">{accountEmail}</strong> 계정의 매장 데이터입니다.
          </p>
        )}
        {!isLoggedIn && (
          <p className="notice">
            체험 모드입니다. 샘플 데이터로 동작하고, 바꾼 내용은 새로고침하면 사라집니다.
          </p>
        )}
      </section>

      {errors.map((message) => (
        <p key={message} className="form-error">
          {message}
        </p>
      ))}

      {loading && <p className="empty">불러오는 중입니다...</p>}

      {!loading && (
        <div className="home-cards">
          <HomeCard
            title="키핑"
            headline={
              bottles.length > 0
                ? `만료 ${summary.expired.length}병 · 임박 ${summary.expiringSoon.length}병`
                : '치울 병도, 기한이 임박한 병도 없습니다'
            }
            urgent={summary.expired.length > 0}
            quiet={bottles.length === 0}
            onClick={onOpenKeeping}
          >
            {bottles.slice(0, PREVIEW_COUNT).map(({ keeping, isExpired }) => (
              <li key={keeping.id}>
                <span className="home-card-main">
                  {keeping.liquor}
                  <span className="home-card-sub">
                    {keeping.customerName}
                    {keeping.location && ` · 위치 ${keeping.location}`}
                  </span>
                </span>
                <span className={isExpired ? 'home-card-side home-card-side-urgent' : 'home-card-side'}>
                  {formatDaysLeft(keeping.expiresOn, today)}
                </span>
              </li>
            ))}
            <MoreLine total={bottles.length} unit="병" />
          </HomeCard>

          <HomeCard
            title="재고"
            headline={reorderCount > 0 ? `발주 필요 ${reorderCount}개` : '부족한 품목이 없습니다'}
            urgent={reorderCount > 0}
            quiet={reorderCount === 0}
            onClick={onOpenReorder}
          >
            {summary.reorderItems.slice(0, PREVIEW_COUNT).map((item) => (
              <li key={item.id}>
                <span className="home-card-main">{displayName(item)}</span>
                <span className="home-card-side">
                  {item.quantity}
                  {item.unit} 남음
                </span>
              </li>
            ))}
            <MoreLine total={reorderCount} unit="개" />
          </HomeCard>

          <HomeCard
            title="발주"
            headline={
              hasOrderWork
                ? `입고 대기 ${summary.pendingOrderCount}건`
                : '기다리는 발주도, 새로 발주할 품목도 없습니다'
            }
            urgent={false}
            quiet={!hasOrderWork}
            onClick={onOpenOrder}
          >
            {summary.notOrderedCount > 0 && (
              <li>
                <span className="home-card-main">아직 발주하지 않은 품목</span>
                <span className="home-card-side">{summary.notOrderedCount}개</span>
              </li>
            )}
          </HomeCard>
        </div>
      )}
    </>
  )
}

type CardProps = {
  title: string
  headline: string
  urgent: boolean // 바로 처리할 일이 있으면 어두운 블록으로 눈에 띄게 한다
  quiet: boolean // 할 일이 없으면 흐리게 보여준다
  onClick: () => void
  children?: ReactNode
}

/** 홈의 카드 한 장. 카드 전체가 버튼이라 어디를 눌러도 해당 페이지로 간다 */
function HomeCard({ title, headline, urgent, quiet, onClick, children }: CardProps) {
  const className = ['home-card', urgent && 'home-card-urgent', quiet && 'home-card-quiet']
    .filter(Boolean)
    .join(' ')

  return (
    <button type="button" className={className} onClick={onClick}>
      <span className="home-card-title">{title}</span>
      <span className="home-card-headline">{headline}</span>
      {children && <ul className="home-card-list">{children}</ul>}
      <span className="home-card-go">{title} 전체 보기</span>
    </button>
  )
}

/** 미리 보여준 것보다 더 있으면 "외 N병"을 붙인다 */
function MoreLine({ total, unit }: { total: number; unit: string }) {
  if (total <= PREVIEW_COUNT) return null
  return (
    <li className="home-card-sub">
      외 {total - PREVIEW_COUNT}
      {unit}
    </li>
  )
}

export default HomePage
