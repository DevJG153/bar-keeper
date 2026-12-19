import { useState } from 'react'
import { adjustQuantity, searchItems } from '../lib/item'
import type { Item } from '../lib/item'
import { displayName } from '../lib/order'
import type { OrderLine } from '../lib/order'

type Props = {
  lines: OrderLine[]
  // 담을 품목을 찾을 재고 목록
  items: Item[]
  // 한 줄의 주문 수량을 바꾼다. 0이면 그 줄을 뺀다는 뜻이다
  onQuantityChange: (itemId: number, quantity: number) => void
  // 검색에서 고른 품목을 담는다
  onAdd: (item: Item) => void
}

// 품목 검색에서 한 번에 보여줄 결과 수
const MAX_SEARCH_RESULTS = 8

/**
 * 발주서의 줄들을 고치는 화면: 품목 검색해 담기, 수량 − +, 빼기.
 * 새 발주서를 쓸 때와 저장된 발주를 수정할 때 같이 쓴다.
 * 줄 목록은 부모가 갖고 있고, 이 컴포넌트는 "무엇을 바꾸고 싶은지"만 부모에게 알린다.
 */
function OrderLinesEditor({ lines, items, onQuantityChange, onAdd }: Props) {
  const [query, setQuery] = useState('')

  // 검색 결과에서 이미 담긴 품목은 뺀다
  const inLines = new Set(lines.map((line) => line.itemId))
  const isSearching = query.trim() !== ''
  const candidates = isSearching
    ? searchItems(items, query)
        .filter((item) => !inLines.has(item.id))
        .slice(0, MAX_SEARCH_RESULTS)
    : []

  return (
    <>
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
              <button
                type="button"
                className="btn"
                onClick={() => {
                  onAdd(item)
                  setQuery('')
                }}
              >
                담기
              </button>
            </li>
          ))}
        </ul>
      )}
      {isSearching && candidates.length === 0 && (
        <p className="result-count">담을 수 있는 품목이 없습니다.</p>
      )}

      {lines.length > 0 && (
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
                    onQuantityChange(line.itemId, Math.max(1, adjustQuantity(line.quantity, -1)))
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
                  onClick={() => onQuantityChange(line.itemId, adjustQuantity(line.quantity, 1))}
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn"
                  aria-label={`${displayName(line)} 빼기`}
                  onClick={() => onQuantityChange(line.itemId, 0)}
                >
                  빼기
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default OrderLinesEditor
