import { useState } from 'react'
import ItemForm from '../components/ItemForm'
import ItemList from '../components/ItemList'
import { useItems } from '../hooks/useItems'
import { CATEGORIES, filterByCategory, itemsToReorder, searchItems } from '../lib/item'
import type { Category } from '../lib/item'

type Props = {
  isLoggedIn: boolean
}

/** 재고 페이지: 품목 목록, 분류 필터, 수량 조절, 등록·수정, 발주 필요 표시 */
function InventoryPage({ isLoggedIn }: Props) {
  const { items, loading, error, add, update } = useItems(isLoggedIn)

  // 검색어, 고른 분류, "발주 필요만 보기" 여부. 세 조건을 차례로 적용한다
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | '전체'>('전체')
  const [onlyReorder, setOnlyReorder] = useState(false)

  const found = searchItems(items, query)
  const inCategory = filterByCategory(found, category)
  const shown = onlyReorder ? itemsToReorder(inCategory) : inCategory

  const isSearching = query.trim() !== ''

  return (
    <>
      <section className="hero">
        <h1>재고</h1>
        <p className="hero-sub">
          발주 필요 {itemsToReorder(items).length}개 · 전체 {items.length}개
        </p>
        <p className="notice">
          {isLoggedIn
            ? '등록·수정한 내용이 저장됩니다.'
            : '체험 모드입니다. 수량은 임시 값이고, 바꾼 내용은 새로고침하면 사라집니다.'}
        </p>
      </section>

      {error && <p className="form-error">{error}</p>}

      <input
        className="search search-wide"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="품목 이름 검색 (한글·영문, 일부만 입력해도 됩니다)"
        aria-label="품목 이름 검색"
      />

      <div className="toolbar">
        <nav className="tabs">
          {(['전체', ...CATEGORIES] as const).map((name) => (
            <button
              key={name}
              type="button"
              className={category === name ? 'tab tab-stored tab-active' : 'tab tab-stored'}
              onClick={() => setCategory(name)}
            >
              {name} {filterByCategory(found, name).length}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className={onlyReorder ? 'tab tab-reorder tab-active' : 'tab tab-reorder'}
          aria-pressed={onlyReorder}
          onClick={() => setOnlyReorder(!onlyReorder)}
        >
          발주 필요만 {itemsToReorder(inCategory).length}
        </button>
      </div>

      {loading && <p className="empty">재고를 불러오는 중입니다...</p>}

      {!loading && (
        <>
          <details className="form-toggle">
            <summary className="btn btn-primary">+ 품목 등록</summary>
            <ItemForm submitLabel="품목 등록" onSubmit={add} />
          </details>

          {isSearching && <p className="result-count">검색 결과 {shown.length}개</p>}
          <ItemList
            items={shown}
            emptyMessage={
              isSearching
                ? '검색된 품목이 없습니다.'
                : onlyReorder
                  ? '발주가 필요한 품목이 없습니다.'
                  : '등록된 품목이 없습니다.'
            }
            onUpdate={update}
          />
        </>
      )}
    </>
  )
}

export default InventoryPage
