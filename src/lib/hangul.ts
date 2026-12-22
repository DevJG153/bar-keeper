// 유니코드의 한글 글자는 초성 19개 × 중성 21개 × 종성 28개 순서로 '가'부터 차례대로 놓여 있다.
// 그래서 글자 번호를 나누면 초성, 중성, 종성을 알 수 있다
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'
const FIRST = '가'.charCodeAt(0)
const LAST = '힣'.charCodeAt(0)
const PER_CHO = 21 * 28 // 초성이 같은 글자 수
const PER_VOWEL = 28 // 초성과 중성이 같은 글자 수

// 'ㄱ'과 'ㅅ'을 이어서 치면 키보드가 'ㄳ' 한 글자로 합쳐 버린다. 초성 검색에서는 다시 나눈다
const CLUSTERS: Record<string, string> = {
  ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ',
  ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ',
}

const isSyllable = (code: number) => code >= FIRST && code <= LAST

/** 검색어의 한 글자가 이름의 한 글자와 맞는지. isLast면 아직 받침을 치지 않은 글자로도 본다 */
function charMatches(target: string, typed: string, isLast: boolean): boolean {
  if (target === typed) return true

  const code = target.charCodeAt(0)
  if (!isSyllable(code)) return false
  if (CHO.includes(typed)) return CHO[Math.floor((code - FIRST) / PER_CHO)] === typed

  // '글레'까지 쳤을 때도 '글렌'을 찾는다
  const typedCode = typed.charCodeAt(0)
  if (!isLast || !isSyllable(typedCode) || (typedCode - FIRST) % PER_VOWEL !== 0) return false
  return code > typedCode && code < typedCode + PER_VOWEL
}

/** 받침이 다음 글자의 초성일 수도 있는 마지막 글자를 나눈다. 예: '글렌핃' → '글렌피ㄷ' */
function splitLastFinal(query: string): string | null {
  const code = query.charCodeAt(query.length - 1)
  if (!isSyllable(code)) return null

  const final = (code - FIRST) % PER_VOWEL
  if (final === 0 || !CHO.includes(JONG[final])) return null
  return query.slice(0, -1) + String.fromCharCode(code - final) + JONG[final]
}

function indexOfTyped(text: string, query: string): number {
  for (let start = 0; start + query.length <= text.length; start++) {
    let i = 0
    while (i < query.length && charMatches(text[start + i], query[i], i === query.length - 1)) i++
    if (i === query.length) return start
  }
  return -1
}

/**
 * text에서 검색어가 시작하는 자리를 돌려준다. 없으면 -1.
 * 초성('ㄱㄹㅍㄷ')과 아직 다 치지 않은 글자('글레')로도 찾는다.
 */
export function findHangul(text: string, query: string): number {
  const typed = query.replace(/[ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ]/g, (cluster) => CLUSTERS[cluster])
  const found = indexOfTyped(text, typed)
  if (found >= 0) return found

  const split = splitLastFinal(typed)
  return split === null ? -1 : indexOfTyped(text, split)
}
