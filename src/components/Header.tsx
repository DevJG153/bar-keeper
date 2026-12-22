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

// 메뉴에는 '홈'을 "오늘"로 적는다. 열면 오늘 할 일이 나오기 때문이다
const MENU: { page: Page; label: string }[] = [
  { page: '홈', label: '오늘' },
  ...SECTIONS.map((name) => ({ page: name, label: name })),
]

/** 앱 이름, 로그인 버튼, 메뉴. 휴대폰에서는 메뉴가 엄지가 닿는 화면 아래쪽에 붙는다 */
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
        <button
          type="button"
          className="brand"
          aria-label="Bar Keeper 홈으로"
          onClick={() => onSectionChange('홈')}
        >
          Bar Keeper
        </button>

        <nav className="header-nav">
          {MENU.map(({ page, label }) => (
            <button
              key={page}
              type="button"
              className={page === section ? 'nav-link nav-link-active' : 'nav-link'}
              aria-current={page === section ? 'page' : undefined}
              onClick={() => onSectionChange(page)}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      <div className="header-right">
        <span className="mode">{isLoggedIn ? '매장 계정' : '체험 모드'}</span>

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
