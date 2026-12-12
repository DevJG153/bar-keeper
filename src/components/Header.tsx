type Props = {
  isLoggedIn: boolean
  // 데이터베이스 연결 설정이 있을 때만 로그인 버튼을 보여준다
  canLogin: boolean
  onLoginClick: () => void
  onLogoutClick: () => void
  onHomeClick: () => void
}

/** 화면 위쪽에 떠 있는 알약 모양의 머리말 */
function Header({ isLoggedIn, canLogin, onLoginClick, onLogoutClick, onHomeClick }: Props) {
  return (
    <header className="site-header">
      <button type="button" className="brand" onClick={onHomeClick}>
        Bar Keeper
      </button>

      <div className="header-right">
        <span className={isLoggedIn ? 'mode mode-live' : 'mode mode-demo'}>
          {isLoggedIn ? '매장 계정' : '체험 모드'}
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
