import { SECTIONS } from '../lib/sections'
import type { Page } from '../lib/sections'

type Props = {
  section: Page
  onSectionChange: (page: Page) => void
  isLoggedIn: boolean
  // 데이터베이스 연결 설정이 있을 때만 로그인 버튼을 보여준다
  canLogin: boolean
  onLoginClick: () => void
  onLogoutClick: () => void
}

/** 화면 위쪽에 떠 있는 알약 모양의 머리말 */
function Header({
  section,
  onSectionChange,
  isLoggedIn,
  canLogin,
  onLoginClick,
  onLogoutClick,
}: Props) {
  return (
    <header className="site-header">
      <div className="header-left">
        {/* 앱 이름을 누르면 홈으로 간다. 메뉴 칸을 늘리지 않기 위해 "홈" 버튼을 따로 두지 않았다 */}
        <button
          type="button"
          className="brand"
          aria-label="Bar Keeper 홈으로"
          aria-current={section === '홈' ? 'page' : undefined}
          onClick={() => onSectionChange('홈')}
        >
          Bar Keeper
        </button>

        <nav className="header-nav">
          {SECTIONS.map((name) => (
            <button
              key={name}
              type="button"
              className={name === section ? 'nav-link nav-link-active' : 'nav-link'}
              onClick={() => onSectionChange(name)}
            >
              {name}
            </button>
          ))}
        </nav>
      </div>

      <div className="header-right">
        <span className={isLoggedIn ? 'mode mode-live' : 'mode mode-demo'}>
          <span className="mode-text">{isLoggedIn ? '매장 계정' : '체험 모드'}</span>
        </span>

        {isLoggedIn && (
          <button type="button" className="btn" onClick={onLogoutClick}>
            로그아웃
          </button>
        )}
        {!isLoggedIn && canLogin && (
          <button type="button" className="btn btn-primary" onClick={onLoginClick}>
            로그인
          </button>
        )}
      </div>
    </header>
  )
}

export default Header
