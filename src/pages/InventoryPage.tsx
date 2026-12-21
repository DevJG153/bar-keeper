import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import ItemForm from '../components/ItemForm'
import ItemList from '../components/ItemList'
import type { Inventory } from '../hooks/useItems'
import { CATEGORIES, filterByCategory, itemsToReorder, searchItems } from '../lib/item'
import type { Category } from '../lib/item'

type Props = {
  isLoggedIn: boolean
  // 재고 데이터는 App이 한 번만 불러와서 재고·발주 페이지에 함께 넘겨준다
  inventory: Inventory
  // 홈에서 "발주 필요"를 눌러 들어왔으면 true. 발주 필요만 보기를 켠 채로 시작한다
  startWithReorderOnly: boolean
}

/** 재고 페이지: 품목 목록, 분류 필터, 수량 조절, 등록·수정, 발주 필요 표시 */
function InventoryPage({ isLoggedIn, inventory, startWithReorderOnly }: Props) {
  const { items, deletedCount, loading, error, add, update, clear, restore, loadDefaults } =
    inventory

  // 기본 품목을 불러오는 중인지. 두 번 눌리지 않게 버튼을 잠근다
  const [loadingDefaults, setLoadingDefaults] = useState(false)

  async function handleLoadDefaults() {
    setLoadingDefaults(true)
    await loadDefaults()
    setLoadingDefaults(false)
  }

  // 전체 지우기 경고 창이 떠 있는지
  const [confirmingClear, setConfirmingClear] = useState(false)

  // 검색어, 고른 분류, "발주 필요만 보기" 여부. 세 조건을 차례로 적용한다
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | '전체'>('전체')
  const [onlyReorder, setOnlyReorder] = useState(startWithReorderOnly)

  const found = searchItems(items, query)
  const inCategory = filterByCategory(found, category)
  const shown = onlyReorder ? itemsToReorder(inCategory) : inCategory

  const isSearching = query.trim() !== ''
  const reorderCount = itemsToReorder(items).length

  // 발주 필요 버튼: 켜면 검색어와 분류를 풀어서 발주가 필요한 품목을 전부 보여준다
  function toggleOnlyReorder() {
    if (!onlyReorder) {
      setQuery('')
      setCategory('전체')
    }
    setOnlyReorder(!onlyReorder)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <section className="hero">
        <h1>재고</h1>
        <p className="hero-sub">
          발주 필요 {reorderCount}개 · 전체 {items.length}개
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
      </div>

      {onlyReorder && (
        <p className="notice notice-left">발주가 필요한 품목만 보고 있습니다.</p>
      )}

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

          {/* 품목이 하나도 없는 매장(막 가입했거나 전부 지운 경우)에는 기본 품목을 불러오는 길을 보여준다 */}
          {items.length === 0 && (
            <div className="restore-box">
              <p>
                바에서 자주 쓰는 기본 품목을 한 번에 불러올 수 있습니다. 불러온 뒤에는 이 매장의
                품목이라 자유롭게 고치거나 지울 수 있습니다. 수량은 임시 값이니 세어서 고쳐 주세요.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                disabled={loadingDefaults}
                onClick={handleLoadDefaults}
              >
                {loadingDefaults ? '불러오는 중...' : '기본 품목 불러오기'}
              </button>
            </div>
          )}

          {/* 실수로 누르지 않도록, 자주 쓰는 버튼들과 떨어진 목록 맨 아래에 둔다 */}
          {(items.length > 0 || deletedCount > 0) && (
            <div className="danger-zone">
              {/* 지운 품목이 있을 때만 복구 버튼을 보여준다 */}
              {deletedCount > 0 && (
                <div className="restore-box">
                  <p>지운 품목 {deletedCount}개를 복구할 수 있습니다.</p>
                  <button type="button" className="btn btn-primary" onClick={restore}>
                    지운 품목 복구
                  </button>
                </div>
              )}

              {items.length > 0 && (
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  onClick={() => setConfirmingClear(true)}
                >
                  품목 전체 지우기
                </button>
              )}
            </div>
          )}
        </>
      )}

      {confirmingClear && (
        <ConfirmDialog
          title="정말 전부 지우시겠습니까?"
          message={`재고 품목 ${items.length}개가 목록에서 모두 지워집니다. 실수로 지웠다면 목록 아래의 "지운 품목 복구" 버튼으로 되돌릴 수 있습니다.`}
          confirmLabel="전부 지우기"
          onConfirm={() => {
            setConfirmingClear(false)
            setOnlyReorder(false)
            clear()
          }}
          onCancel={() => setConfirmingClear(false)}
        />
      )}

      {/*
        화면 아래쪽에 떠 있는 버튼. 휴대폰을 한 손으로 쥐었을 때 엄지가 닿는 자리(Thumb Zone)에 둔다.
        목록 맨 아래 카드가 버튼에 가려지지 않도록 빈 공간(fab-spacer)을 둔다.
      */}
      <div className="fab-spacer" />
      <button
        type="button"
        className={onlyReorder ? 'fab fab-active' : 'fab'}
        aria-pressed={onlyReorder}
        onClick={toggleOnlyReorder}
      >
        {onlyReorder ? '전체 품목 보기' : `발주 필요 ${reorderCount}`}
      </button>
    </>
  )
}

export default InventoryPage
