// Supabase의 기본 최소 길이와 맞춘다
export const MIN_PASSWORD_LENGTH = 6

/**
 * 회원가입 입력을 검사한다. 문제가 있으면 안내 문구를, 없으면 빈 문자열을 돌려준다.
 * 같은 검사를 서버(Supabase)도 하지만, 화면에서 먼저 알려 주기 위한 것이다.
 */
export function validateSignup(email: string, password: string, passwordAgain: string): string {
  if (!email.includes('@')) return '이메일 주소를 확인해 주세요.'
  if (password.length < MIN_PASSWORD_LENGTH)
    return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 합니다.`
  if (password !== passwordAgain) return '비밀번호가 서로 다릅니다.'
  return ''
}

/** Supabase가 돌려준 영어 오류 문구를 사용자에게 보여줄 말로 바꾼다 */
export function signupErrorMessage(message: string): string {
  const text = message.toLowerCase()
  if (text.includes('already registered')) return '이미 가입된 이메일입니다. 로그인해 주세요.'
  if (text.includes('password')) return '사용할 수 없는 비밀번호입니다. 더 길게 정해 주세요.'
  if (text.includes('rate limit') || text.includes('security purposes'))
    return '요청이 너무 많습니다. 잠시 뒤에 다시 시도해 주세요.'
  if (text.includes('invalid') && text.includes('email')) return '이메일 주소를 확인해 주세요.'
  if (text.includes('signups not allowed') || text.includes('signup is disabled'))
    return '지금은 회원가입을 받지 않습니다.'
  return '가입하지 못했습니다. 잠시 뒤에 다시 시도해 주세요.'
}

/**
 * 로그인에 실패했을 때 보여줄 말.
 * 비밀번호가 틀린 것과 "가입은 했지만 메일 확인을 아직 안 한 것"은 해야 할 일이 다르므로 구분해서 알려 준다.
 */
export function loginErrorMessage(message: string): string {
  const text = message.toLowerCase()
  if (text.includes('not confirmed'))
    return '이메일 확인이 아직 끝나지 않았습니다. 가입할 때 받은 메일의 링크를 눌러 주세요.'
  if (text.includes('rate limit') || text.includes('security purposes'))
    return '요청이 너무 많습니다. 잠시 뒤에 다시 시도해 주세요.'
  return '이메일 또는 비밀번호가 올바르지 않습니다.'
}
