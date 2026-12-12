import { useState } from 'react'
import { adjustQuantity, needsReorder, sortForDisplay } from '../lib/item'
import type { Item, NewItem } from '../lib/item'
import ItemForm from './ItemForm'

type Props = {
  items: Item[]
  emptyMessage: string
  onUpdate: (id: number, changes: Partial<NewItem>) => void
}

/** 재고 품목 목록. 발주가 필요한 품목이 앞에 온다. */
function ItemList({ items, emptyMessage, onUpdate }: Props) {
  // 지금 수정 중인 품목의 id. 수정 중인 품목이 없으면 null
  const [editingId, setEditingId] = useState<number | null>(null)

  if (items.length === 0) {
    return <p className="empty">{emptyMessage}</p>
  }

  return (
    <ul className="keeping-list">
      {sortForDisplay(items).map((item) => {
        const reorder = needsReorder(item)

        // 수정 중인 품목은 카드 대신 폼을 보여준다
        if (editingId === item.id) {
          return (
            <li key={item.id} className="keeping-item">
              <ItemForm
                initial={item}
                submitLabel="저장"
                onSubmit={(changes) => {
                  onUpdate(item.id, changes)
                  setEditingId(null)
                }}
                onCancel={() => setEditingId(null)}
              />
            </li>
          )
        }

        return (
          <li key={item.id} className="keeping-item">
            <div className="keeping-head">
              <span className={reorder ? 'badge badge-만료' : 'badge badge-정상'}>
                {reorder ? '발주 필요' : '충분'}
              </span>
              <span className="keeping-location">{item.category}</span>
            </div>

            <strong className="keeping-liquor">{item.name}</strong>
            {item.nameKo && <span className="item-name-ko">{item.nameKo}</span>}

            <div className="stepper">
              <button
                type="button"
                className="btn stepper-button"
                aria-label={`${item.name} 수량 1 줄이기`}
                onClick={() => onUpdate(item.id, { quantity: adjustQuantity(item.quantity, -1) })}
              >
                −
              </button>
              <span className="stepper-value">
                {item.quantity}
                <small>{item.unit}</small>
              </span>
              <button
                type="button"
                className="btn stepper-button"
                aria-label={`${item.name} 수량 1 늘리기`}
                onClick={() => onUpdate(item.id, { quantity: adjustQuantity(item.quantity, 1) })}
              >
                +
              </button>
            </div>

            <dl className="keeping-meta">
              <div>
                <dt>기준 수량</dt>
                <dd>
                  {item.minQuantity}
                  {item.unit} 이하이면 발주
                </dd>
              </div>
              <div>
                <dt>공급처</dt>
                <dd>{item.supplier || '-'}</dd>
              </div>
            </dl>

            <div className="keeping-actions">
              <button type="button" className="btn" onClick={() => setEditingId(item.id)}>
                수정
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default ItemList
