import { useState } from 'react'
import type { FormEvent } from 'react'
import { calcExpiryDate, isValidDateString } from '../lib/keeping'
import type { NewKeeping } from '../lib/keeping'
import type { Item } from '../lib/item'
import LiquorInput from './LiquorInput'

type Props = {
  today: string
  // 주류를 적을 때 추천할 재고 목록
  items: Item[]
  onAdd: (keeping: NewKeeping) => void
}

/** 키핑 보틀 등록 폼 */
function KeepingForm({ today, items, onAdd }: Props) {
  // 입력 칸마다 "화면이 기억하는 값"을 하나씩 둔다
  const [customerName, setCustomerName] = useState('')
  const [phoneLast4, setPhoneLast4] = useState('')
  const [liquor, setLiquor] = useState('')
  const [keptOn, setKeptOn] = useState(today)
  const [expiresOn, setExpiresOn] = useState(calcExpiryDate(today))
  const [staff, setStaff] = useState('')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')

  // 키핑일을 바꾸면 만료일을 2개월 뒤로 다시 계산한다
  function handleKeptOnChange(value: string) {
    setKeptOn(value)
    if (isValidDateString(value)) setExpiresOn(calcExpiryDate(value))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault() // 폼 제출 시 페이지가 새로고침되는 기본 동작을 막는다

    if (!customerName.trim() || !liquor.trim()) {
      setError('손님 이름과 주류는 꼭 입력해야 합니다.')
      return
    }
    if (!isValidDateString(keptOn) || !isValidDateString(expiresOn)) {
      setError('키핑일과 만료일을 올바른 날짜로 입력해 주세요.')
      return
    }
    if (!/^\d{4}$/.test(phoneLast4)) {
      setError('전화번호 뒷자리는 숫자 4자리로 입력해 주세요.')
      return
    }
    if (expiresOn < keptOn) {
      setError('만료일은 키핑일보다 빠를 수 없습니다.')
      return
    }

    onAdd({
      customerName: customerName.trim(),
      phoneLast4,
      liquor: liquor.trim(),
      keptOn,
      expiresOn,
      staff: staff.trim(),
      location: location.trim(),
    })

    // 다음 등록을 위해 손님·술 입력 칸을 비운다 (날짜와 담당자는 그대로 둔다)
    setCustomerName('')
    setPhoneLast4('')
    setLiquor('')
    setLocation('')
    setError('')
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        손님 이름
        <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
      </label>
      <label>
        전화번호 뒷 4자리
        <input
          value={phoneLast4}
          onChange={(e) => setPhoneLast4(e.target.value)}
          inputMode="numeric"
          maxLength={4}
        />
      </label>
      <LiquorInput value={liquor} onChange={setLiquor} items={items} />
      <label>
        키핑일
        <input
          type="date"
          max="9999-12-31"
          value={keptOn}
          onChange={(e) => handleKeptOnChange(e.target.value)}
        />
      </label>
      <label>
        만료일 (자동 계산, 수정 가능)
        <input
          type="date"
          max="9999-12-31"
          value={expiresOn}
          onChange={(e) => setExpiresOn(e.target.value)}
        />
      </label>
      <label>
        보관 담당자
        <input value={staff} onChange={(e) => setStaff(e.target.value)} />
      </label>
      <label>
        보관 위치
        <input value={location} onChange={(e) => setLocation(e.target.value)} />
      </label>

      {error && <p className="form-error">{error}</p>}

      <button type="submit" className="btn btn-primary btn-large">키핑 등록</button>
    </form>
  )
}

export default KeepingForm
