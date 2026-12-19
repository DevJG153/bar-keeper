import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import type { Inventory } from '../hooks/useItems'
import { useOrders } from '../hooks/useOrders'
import { adjustQuantity, searchItems } from '../lib/item'
import {
  buildOrderLines,
  displayName,
  formatOrderMessage,
  pendingItemIds,
  quantitiesAfterReceipt,
} from '../lib/order'
import type { ChosenQuantities, Order } from '../lib/order'

type Props = {
  isLoggedIn: boolean
  inventory: Inventory
}

// 품목 추가 검색에서 한 번에 보여줄 결과 수
const MAX_SEARCH_RESULTS = 8

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })

/** 발주 페이지: 발주서 작성, 메시지 복사·공유, 발주 내역, 입고 처리 */
function OrderPage({ isLoggedIn, inventory }: Props) {
  const { items } = inventory
  const { orders, loading, error, add, markReceived } = useOrders(isLoggedIn)

  // 사용자가 직접 정한 주문 수량. 비어 있으면 발주 필요 품목이 1개씩 자동으로 담긴다
  const [chosen, setChosen] = useState<ChosenQuantities>({})
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  // 입고 확인 창을 띄운 발주. 없으면 null
  const [receiving, setReceiving] = useState<Order | null>(null)

  const pendingIds = pendingItemIds(orders)
  const lines = buildOrderLines(items, chosen, pendingIds)
  const message = formatOrderMessage(lines)

  // 검색 결과에서 이미 담긴 품목은 뺀다
  const inDraft = new Set(lines.map((line) => line.itemId))
  const candidates =
    query.trim() === ''
      ? []
      : searchItems(items, query)
          .filter((item) => !inDraft.has(item.id))
          .slice(0, MAX_SEARCH_RESULTS)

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
    setQuery('')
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

        <input
          className="search search-wide"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="담을 품목 검색 (한글·영문)"
          aria-label="담을 품목 검색"
        />
        {candidates.length > 0 && (
          <ul className="order-candidates">
            {candidates.map((item) => (
              <li key={item.id}>
                <span>
                  {item.nameKo || item.name}
                  <small>
                    재고 {item.quantity}
                    {item.unit}
                  </small>
                </span>
                <button type="button" className="btn" onClick={() => setQuantity(item.id, 1)}>
                  담기
                </button>
              </li>
            ))}
          </ul>
        )}
        {query.trim() !== '' && candidates.length === 0 && (
          <p className="result-count">담을 수 있는 품목이 없습니다.</p>
        )}

        {lines.length === 0 ? (
          <p className="empty">
            담긴 품목이 없습니다. 발주가 필요한 품목이 없거나, 이미 발주해서 입고를 기다리는
            중입니다.
          </p>
        ) : (
          <>
            <ul className="order-lines">
              {lines.map((line) => (
                <li key={line.itemId}>
                  <span className="order-line-name">{displayName(line)}</span>

                  <div className="order-line-controls">
                    <button
                      type="button"
                      className="btn stepper-button"
                      aria-label={`${displayName(line)} 주문 수량 1 줄이기`}
                      // 주문 수량은 1 아래로 내려가지 않는다. 빼려면 "빼기"를 누른다
                      onClick={() =>
                        setQuantity(line.itemId, Math.max(1, adjustQuantity(line.quantity, -1)))
                      }
                    >
                      −
                    </button>
                    <span className="order-line-quantity">
                      {line.quantity}
                      <small>{line.unit}</small>
                    </span>
                    <button
                      type="button"
                      className="btn stepper-button"
                      aria-label={`${displayName(line)} 주문 수량 1 늘리기`}
                      onClick={() => setQuantity(line.itemId, adjustQuantity(line.quantity, 1))}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="btn"
                      aria-label={`${displayName(line)} 빼기`}
                      onClick={() => setQuantity(line.itemId, 0)}
                    >
                      빼기
                    </button>
                  </div>
                </li>
              ))}
            </ul>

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
            <li key={order.id} className="keeping-item">
              <div className="keeping-head">
                <span className={order.receivedAt ? 'badge badge-정상' : 'badge badge-임박'}>
                  {order.receivedAt ? '입고 완료' : '입고 대기'}
                </span>
                <span className="keeping-location">{formatDateTime(order.createdAt)}</span>
              </div>

              <pre className="order-message">{formatOrderMessage(order.lines)}</pre>

              {order.receivedAt ? (
                <dl className="keeping-meta">
                  <div>
                    <dt>입고</dt>
                    <dd>{formatDateTime(order.receivedAt)}</dd>
                  </div>
                </dl>
              ) : (
                <div className="keeping-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setReceiving(order)}
                  >
                    입고 완료
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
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
    </>
  )
}

export default OrderPage
