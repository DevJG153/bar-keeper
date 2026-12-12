import { useState } from 'react'
import Header from './components/Header'
import LoginPage from './components/LoginPage'
import { useSession } from './hooks/useSession'
import type { Section } from './lib/sections'
import { supabase } from './lib/supabase'
import InventoryPage from './pages/InventoryPage'
import KeepingPage from './pages/KeepingPage'

/**
 * 앱의 뼈대. 로그인 상태와 "지금 어느 페이지를 보는지"만 관리하고,
 * 각 페이지의 내용은 pages 폴더의 컴포넌트가 맡는다.
 */
function App() {
  const { session, checking } = useSession()
  const isLoggedIn = session !== null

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
              <KeepingPage isLoggedIn={isLoggedIn} />
            </div>
            <div hidden={showLoginPage || section !== '재고'}>
              <InventoryPage isLoggedIn={isLoggedIn} />
            </div>
          </>
        )}
      </main>
    </>
  )
}

export default App
