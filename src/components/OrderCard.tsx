import { useState } from 'react'
import type { Item } from '../lib/item'
import { addLine, formatOrderMessage, setLineQuantity } from '../lib/order'
import type { Order, OrderLine } from '../lib/order'
import OrderLinesEditor from './OrderLinesEditor'

type Props = {
  order: Order
  items: Item[]
  // 수정한 품목 목록을 저장한다. 성공하면 true
  onSave: (lines: OrderLine[]) => Promise<boolean>
  onReceive: () => void
  onDelete: () => void
}

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })

/** 발주 내역의 카드 한 장. 입고 대기 중인 발주는 여기서 바로 수정할 수 있다 */
function OrderCard({ order, items, onSave, onReceive, onDelete }: Props) {
  // 수정 중일 때만 값이 있다. 저장을 누르기 전까지는 이 복사본만 바뀌고 원래 발주는 그대로다
  const [draft, setDraft] = useState<OrderLine[] | null>(null)

  const received = order.receivedAt !== null

  async function handleSave() {
    if (draft === null) return
    const saved = await onSave(draft)
    if (saved) setDraft(null)
  }

  return (
    <li className={draft ? 'keeping-item order-card-editing' : 'keeping-item'}>
      <div className="keeping-head">
        <span className={received ? 'badge badge-정상' : 'badge badge-임박'}>
          {received ? '입고 완료' : '입고 대기'}
        </span>
        <span className="keeping-location">{formatDateTime(order.createdAt)}</span>
      </div>

      {draft ? (
        <>
          <OrderLinesEditor
            lines={draft}
            items={items}
            onQuantityChange={(itemId, quantity) =>
              setDraft(setLineQuantity(draft, itemId, quantity))
            }
            onAdd={(item) => setDraft(addLine(draft, item))}
          />
          {draft.length === 0 && (
            <p className="form-error">
              품목이 하나도 없습니다. 발주 자체를 없애려면 취소한 뒤 삭제를 눌러 주세요.
            </p>
          )}
          <div className="keeping-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={draft.length === 0}
            >
              저장
            </button>
            <button type="button" className="btn" onClick={() => setDraft(null)}>
              취소
            </button>
          </div>
        </>
      ) : (
        <>
          <pre className="order-message">{formatOrderMessage(order.lines)}</pre>

          {received && (
            <dl className="keeping-meta">
              <div>
                <dt>입고</dt>
                <dd>{formatDateTime(order.receivedAt!)}</dd>
              </div>
            </dl>
          )}

          <div className="keeping-actions">
            {/* 입고가 끝난 발주는 이미 재고에 반영됐으므로 수정할 수 없다 */}
            {!received && (
              <>
                <button type="button" className="btn btn-primary" onClick={onReceive}>
                  입고 완료
                </button>
                <button type="button" className="btn" onClick={() => setDraft(order.lines)}>
                  수정
                </button>
              </>
            )}
            <button type="button" className="btn btn-danger-outline" onClick={onDelete}>
              삭제
            </button>
          </div>
        </>
      )}
    </li>
  )
}

export default OrderCard
