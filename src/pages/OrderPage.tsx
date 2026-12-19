import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import OrderCard from '../components/OrderCard'
import OrderLinesEditor from '../components/OrderLinesEditor'
import type { Inventory } from '../hooks/useItems'
import type { OrderState } from '../hooks/useOrders'
import {
  buildOrderLines,
  formatOrderMessage,
  pendingItemIds,
  quantitiesAfterReceipt,
} from '../lib/order'
import type { ChosenQuantities, Order } from '../lib/order'

type Props = {
  isLoggedIn: boolean
  inventory: Inventory
  orderState: OrderState
}

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })

/** 발주 페이지:발주서 작성, 메시지 복사·공유, 발주 내역(수정·삭제), 입고 처리 */
function OrderPage({ isLoggedIn, inventory, orderState }: Props) {
  const { items } = inventory
  const { orders, deletedOrders, loading, error, add, markReceived, updateLines, remove, restore } =
    orderState

  // 사용자가 직접 정한 주문 수량. 비어 있으면 발주 필요 품목이 1개씩 자동으로 담긴다
  const [chosen, setChosen] = useState<ChosenQuantities>({})
  const [notice, setNotice] = useState('')
  // 확인 창을 띄운 발주. 없으면 null
  const [receiving, setReceiving] = useState<Order | null>(null)
  const [deleting, setDeleting] = useState<Order | null>(null)

  const pendingIds = pendingItemIds(orders)
  const lines = buildOrderLines(items, chosen, pendingIds)
  const message = formatOrderMessage(lines)

  const pendingOrders = orders.filter((order) => order.receivedAt === null)

  function setQuantity(itemId: number, quantity: number) {
    setChosen({ ...chosen, [itemId]: quantity })
    setNotice('')
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message)
      setNotice('복사했습니다. 메신저에 붙여넣어 보내세요.')
    } catch {
      setNotice('복사하지 못했습니다. 아래 글을 길게 눌러 직접 복사해 주세요.')
    }
  }

  async function handleShare() {
    try {
      await navigator.share({ text: message })
    } catch {
      // 공유 창을 그냥 닫은 경우도 여기로 온다. 따로 알릴 필요가 없다
    }
  }

  async function handleSave() {
    const saved = await add(lines)
    if (!saved) return

    // 저장한 품목은 "입고 대기"가 되어 자동으로 담기지 않으므로, 직접 정한 수량만 비우면 된다
    setChosen({})
    setNotice('발주 내역에 저장했습니다.')
  }

  async function handleReceive(order: Order) {
    setReceiving(null)
    const marked = await markReceived(order.id)
    if (!marked) return

    await inventory.setQuantities(quantitiesAfterReceipt(items, order.lines))
  }

  return (
    <>
      <section className="hero">
        <h1>발주</h1>
        <p className="hero-sub">
          담긴 품목 {lines.length}개 · 입고 대기 {pendingOrders.length}건
        </p>
        <p className="notice">
          {isLoggedIn
            ? '저장한 발주 내역이 남습니다.'
            : '체험 모드입니다. 발주 내역은 새로고침하면 사라집니다.'}
        </p>
      </section>

      {error && <p className="form-error">{error}</p>}
      {inventory.error && <p className="form-error">{inventory.error}</p>}

      <section className="order-section">
        <h2>발주서 작성</h2>
        <p className="notice notice-left">
          재고에서 발주가 필요한 품목이 자동으로 담깁니다. 수량을 정하고, 필요한 품목을 더 담을 수
          있습니다.
        </p>

        <OrderLinesEditor
          lines={lines}
          items={items}
          onQuantityChange={setQuantity}
          onAdd={(item) => setQuantity(item.id, 1)}
        />

        {lines.length === 0 ? (
          <p className="empty">
            담긴 품목이 없습니다. 발주가 필요한 품목이 없거나, 이미 발주해서 입고를 기다리는
            중입니다.
          </p>
        ) : (
          <>
            <h3>보낼 메시지</h3>
            <pre className="order-message">{message}</pre>

            <div className="order-actions">
              <button type="button" className="btn btn-large" onClick={handleCopy}>
                복사
              </button>
              {/* 공유 기능은 주로 휴대폰 브라우저에만 있다. 없는 브라우저에서는 버튼을 숨긴다 */}
              {'share' in navigator && (
                <button type="button" className="btn btn-large" onClick={handleShare}>
                  공유
                </button>
              )}
              <button type="button" className="btn btn-primary btn-large" onClick={handleSave}>
                발주 내역에 저장
              </button>
            </div>
          </>
        )}

        {notice && <p className="result-count">{notice}</p>}
      </section>

      <section className="order-section">
        <h2>발주 내역</h2>

        {loading && <p className="empty">발주 내역을 불러오는 중입니다...</p>}
        {!loading && orders.length === 0 && <p className="empty">저장한 발주가 없습니다.</p>}

        <ul className="keeping-list">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              items={items}
              onSave={(newLines) => updateLines(order.id, newLines)}
              onReceive={() => setReceiving(order)}
              onDelete={() => setDeleting(order)}
            />
          ))}
        </ul>

        {/* 삭제한 발주는 접어 두고, 펼치면 복구할 수 있다 */}
        {deletedOrders.length > 0 && (
          <details className="deleted-orders">
            <summary>삭제한 발주 {deletedOrders.length}건</summary>
            <ul className="keeping-list">
              {deletedOrders.map((order) => (
                <li key={order.id} className="keeping-item">
                  <div className="keeping-head">
                    <span className="badge badge-만료">삭제됨</span>
                    <span className="keeping-location">{formatDateTime(order.createdAt)}</span>
                  </div>
                  <pre className="order-message">{formatOrderMessage(order.lines)}</pre>
                  <div className="keeping-actions">
                    <button type="button" className="btn" onClick={() => restore(order.id)}>
                      복구
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {receiving && (
        <ConfirmDialog
          title="입고 처리할까요?"
          message="주문한 수량만큼 재고 수량이 늘어납니다. 입고 처리는 취소할 수 없습니다."
          confirmLabel="입고 완료"
          onConfirm={() => handleReceive(receiving)}
          onCancel={() => setReceiving(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="이 발주를 삭제할까요?"
          message={
            deleting.receivedAt
              ? '발주 내역에서 지워집니다. 이미 입고 처리한 발주라서, 늘어난 재고 수량은 그대로 남습니다. 잘못 지웠다면 "삭제한 발주"에서 복구할 수 있습니다.'
              : '발주 내역에서 지워집니다. 담겨 있던 품목이 아직 부족하면 발주서에 다시 자동으로 담깁니다. 잘못 지웠다면 "삭제한 발주"에서 복구할 수 있습니다.'
          }
          confirmLabel="삭제"
          onConfirm={() => {
            remove(deleting.id)
            setDeleting(null)
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}

export default OrderPage
