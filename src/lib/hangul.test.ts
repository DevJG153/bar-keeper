import { describe, expect, it } from 'vitest'
import { findHangul } from './hangul'

describe('findHangul', () => {
  it('이름의 일부로 찾고 시작하는 자리를 알려준다', () => {
    expect(findHangul('글렌피딕12년', '피딕')).toBe(2)
    expect(findHangul('글렌피딕12년', '발베니')).toBe(-1)
  })

  it('초성만으로 찾는다', () => {
    expect(findHangul('글렌피딕12년', 'ㄱㄹㅍㄷ')).toBe(0)
    expect(findHangul('글렌피딕12년', 'ㅍㄷ12')).toBe(2)
    expect(findHangul('깔루아', 'ㄲㄹㅇ')).toBe(0)
  })

  it('글자와 초성을 섞어도 찾는다', () => {
    expect(findHangul('발베니12년', '발ㅂㄴ')).toBe(0)
  })

  it('키보드가 합쳐 버린 초성도 나눠서 찾는다', () => {
    // '갈색'의 초성 ㄱㅅ을 치면 ㄳ이 된다
    expect(findHangul('갈색', 'ㄳ')).toBe(0)
  })

  it('글자를 치는 도중에도 결과가 끊기지 않는다', () => {
    for (const typing of ['ㄱ', '그', '글', '글ㄹ', '글레', '글렌', '글렌ㅍ', '글렌피', '글렌핃', '글렌피디', '글렌피딕']) {
      expect(findHangul('글렌피딕', typing)).toBe(0)
    }
  })

  it('다 친 글자는 받침이 다르면 찾지 않는다', () => {
    expect(findHangul('글렌', '글렘')).toBe(-1)
    expect(findHangul('글렌피딕', '글레피')).toBe(-1)
  })
})
