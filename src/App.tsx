import { useState } from 'react'
import Header from './components/Header'
import LoginPage from './components/LoginPage'
import { useItems } from './hooks/useItems'
import { useKeepings } from './hooks/useKeepings'
import { useOrders } from './hooks/useOrders'
import { useSession } from './hooks/useSession'
import type { Page } from './lib/sections'
import { supabase } from './lib/supabase'
import HomePage from './pages/HomePage'
import InventoryPage from './pages/InventoryPage'
import KeepingPage from './pages/KeepingPage'
import OrderPage from './pages/OrderPage'

/**
 * 앱의 뼈대. 로그인 상태, "지금 어느 페이지를 보는지", 여러 페이지가 함께 쓰는 재고 데이터를 관리한다.
 * 각 페이지의 내용은 pages 폴더의 컴포넌트가 맡는다.
 */
function App() {
  const { session, checking } = useSession()
  const isLoggedIn = session !== null

  // 데이터는 여러 페이지가 함께 쓰므로 여기서 한 번만 불러온다.
  // 페이지마다 따로 불러오면 한쪽에서 바꾼 내용이 다른 쪽에 반영되지 않는다.
  const keepingState = useKeepings(isLoggedIn)
  const inventory = useItems(isLoggedIn)
  const orderState = useOrders(isLoggedIn)

  // 앱을 열면 홈(오늘 할 일)부터 보여준다
  const [section, setSection] = useState<Page>('홈')
  const [wantsLogin, setWantsLogin] = useState(false)

  // 홈에서 "발주 필요"를 눌러 재고로 들어온 횟수.
  // 이 값을 재고 페이지의 key로 쓴다. key가 바뀌면 React가 그 페이지를 새로 만들기 때문에,
  // 검색어와 분류가 초기화되고 "발주 필요만 보기"가 켜진 상태로 다시 시작한다.
  const [reorderVisits, setReorderVisits] = useState(0)

  // 로그인 버튼을 눌렀고 아직 로그인하지 않았을 때만 로그인 페이지를 보여준다
  const showLoginPage = wantsLogin && !isLoggedIn

  function handleLogout() {
    setWantsLogin(false)
    supabase?.auth.signOut()
  }

  function handleSectionChange(next: Page) {
    setWantsLogin(false)
    setSection(next)
    window.scrollTo({ top: 0 })
  }

  function openReorderList() {
    setReorderVisits(reorderVisits + 1)
    handleSectionChange('재고')
  }

  return (
    <>
      <Header
        section={section}
        onSectionChange={handleSectionChange}
        isLoggedIn={isLoggedIn}
        canLogin={supabase !== null && !checking}
        onLoginClick={() => setWantsLogin(true)}
        onLogoutClick={handleLogout}
      />

      <main>
        {checking && <p className="empty">로그인 상태를 확인하는 중입니다...</p>}

        {!checking && showLoginPage && <LoginPage onBack={() => setWantsLogin(false)} />}

        {/*
          모든 페이지를 항상 그려 두고, 보지 않는 쪽은 hidden으로 숨긴다.
          페이지를 오갈 때 화면에서 없앴다 다시 만들면, 입력하던 검색어나 작성 중인 발주서가 사라지기 때문이다.
        */}
        {!checking && (
          <>
            <div hidden={showLoginPage || section !== '홈'}>
              <HomePage
                isLoggedIn={isLoggedIn}
                accountEmail={session?.user.email ?? ''}
                keepingState={keepingState}
                inventory={inventory}
                orderState={orderState}
                onOpenKeeping={() => handleSectionChange('키핑')}
                onOpenReorder={openReorderList}
                onOpenOrder={() => handleSectionChange('발주')}
              />
            </div>
            <div hidden={showLoginPage || section !== '키핑'}>
              <KeepingPage
                isLoggedIn={isLoggedIn}
                keepingState={keepingState}
                items={inventory.items}
              />
            </div>
            <div hidden={showLoginPage || section !== '재고'}>
              <InventoryPage
                key={reorderVisits}
                isLoggedIn={isLoggedIn}
                inventory={inventory}
                startWithReorderOnly={reorderVisits > 0}
              />
            </div>
            <div hidden={showLoginPage || section !== '발주'}>
              <OrderPage isLoggedIn={isLoggedIn} inventory={inventory} orderState={orderState} />
            </div>
          </>
        )}
      </main>
    </>
  )
}

export default App
