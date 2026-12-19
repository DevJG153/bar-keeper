import { useState } from 'react'
import Header from './components/Header'
import LoginPage from './components/LoginPage'
import { useItems } from './hooks/useItems'
import { useKeepings } from './hooks/useKeepings'
import { useOrders } from './hooks/useOrders'
import { useSession } from './hooks/useSession'
import type { Section } from './lib/sections'
import { supabase } from './lib/supabase'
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

  const [section, setSection] = useState<Section>('키핑')
  const [wantsLogin, setWantsLogin] = useState(false)

  // 로그인 버튼을 눌렀고 아직 로그인하지 않았을 때만 로그인 페이지를 보여준다
  const showLoginPage = wantsLogin && !isLoggedIn

  function handleLogout() {
    setWantsLogin(false)
    supabase?.auth.signOut()
  }

  function handleSectionChange(next: Section) {
    setWantsLogin(false)
    setSection(next)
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
          두 페이지를 항상 그려 두고, 보지 않는 쪽은 hidden으로 숨긴다.
          페이지를 오갈 때 화면에서 없앴다 다시 만들면, 체험 모드에서 등록한 내용이 사라지기 때문이다.
        */}
        {!checking && (
          <>
            <div hidden={showLoginPage || section !== '키핑'}>
              <KeepingPage isLoggedIn={isLoggedIn} keepingState={keepingState} />
            </div>
            <div hidden={showLoginPage || section !== '재고'}>
              <InventoryPage isLoggedIn={isLoggedIn} inventory={inventory} />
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
