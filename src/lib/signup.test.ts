import { describe, expect, it } from 'vitest'
import { signupErrorMessage, validateSignup, loginErrorMessage } from './signup'

describe('validateSignup', () => {
  it('문제가 없으면 빈 문자열을 돌려준다', () => {
    expect(validateSignup('bar@example.com', 'abc123', 'abc123')).toBe('')
  })

  it('이메일 모양이 아니면 알려준다', () => {
    expect(validateSignup('bar', 'abc123', 'abc123')).toBe('이메일 주소를 확인해 주세요.')
  })

  it('비밀번호가 6자보다 짧으면 알려준다', () => {
    expect(validateSignup('bar@example.com', 'abc12', 'abc12')).toBe(
      '비밀번호는 6자 이상이어야 합니다.',
    )
  })

  it('비밀번호 확인이 다르면 알려준다', () => {
    expect(validateSignup('bar@example.com', 'abc123', 'abc124')).toBe('비밀번호가 서로 다릅니다.')
  })
})

describe('signupErrorMessage', () => {
  it('이미 가입된 이메일이면 로그인을 안내한다', () => {
    expect(signupErrorMessage('User already registered')).toBe(
      '이미 가입된 이메일입니다. 로그인해 주세요.',
    )
  })

  it('모르는 오류는 일반 안내로 바꾼다', () => {
    expect(signupErrorMessage('something unexpected')).toBe(
      '가입하지 못했습니다. 잠시 뒤에 다시 시도해 주세요.',
    )
  })
})

describe('loginErrorMessage', () => {
  it('메일 확인을 안 한 계정이면 메일을 확인하라고 알려 준다', () => {
    expect(loginErrorMessage('Email not confirmed')).toContain('이메일 확인')
  })

  it('그 밖의 실패는 이메일 또는 비밀번호 문제로 알려 준다', () => {
    expect(loginErrorMessage('Invalid login credentials')).toBe(
      '이메일 또는 비밀번호가 올바르지 않습니다.',
    )
  })
})
