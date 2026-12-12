import { useState } from 'react'
import ItemForm from '../components/ItemForm'
import ItemList from '../components/ItemList'
import { useItems } from '../hooks/useItems'
import { itemsToReorder } from '../lib/item'

type Props = {
  isLoggedIn: boolean
}

// 목록 화면 안의 탭
type Tab = '전체' | '발주 필요'

/** 재고 페이지: 품목 목록, 수량 조절, 등록·수정, 발주 필요 표시 */
function InventoryPage({ isLoggedIn }: Props) {
  const { items, loading, error, add, update } = useItems(isLoggedIn)
  const [tab, setTab] = useState<Tab>('전체')

  const reorderItems = itemsToReorder(items)
  const shown = tab === '전체' ? items : reorderItems

  return (
    <>
      <section className="hero">
        <h1>재고</h1>
        <p className="hero-sub">
          발주 필요 {reorderItems.length}개 · 전체 {items.length}개
        </p>
        <p className="notice">
          {isLoggedIn
            ? '등록·수정한 내용이 저장됩니다.'
            : '체험 모드입니다. 품목과 수량은 예시이고, 바꾼 내용은 새로고침하면 사라집니다.'}
        </p>
      </section>

      {error && <p className="form-error">{error}</p>}

      <div className="toolbar">
        <nav className="tabs">
          <button
            type="button"
            className={tab === '전체' ? 'tab tab-stored tab-active' : 'tab tab-stored'}
            onClick={() => setTab('전체')}
          >
            전체 {items.length}
          </button>
          <button
            type="button"
            className={tab === '발주 필요' ? 'tab tab-reorder tab-active' : 'tab tab-reorder'}
            onClick={() => setTab('발주 필요')}
          >
            발주 필요 {reorderItems.length}
          </button>
        </nav>
      </div>

      {loading && <p className="empty">재고를 불러오는 중입니다...</p>}

      {!loading && (
        <>
          <details className="form-toggle">
            <summary className="btn btn-primary">+ 품목 등록</summary>
            <ItemForm submitLabel="품목 등록" onSubmit={add} />
          </details>

          <ItemList
            items={shown}
            emptyMessage={
              tab === '전체' ? '등록된 품목이 없습니다.' : '발주가 필요한 품목이 없습니다.'
            }
            onUpdate={update}
          />
        </>
      )}
    </>
  )
}

export default InventoryPage
