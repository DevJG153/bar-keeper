import { useState } from 'react'
import type { FormEvent } from 'react'
import { CATEGORIES, UNITS, parseQuantity } from '../lib/item'
import type { Category, NewItem, Unit } from '../lib/item'

type Props = {
  // 수정할 때는 기존 값을 넘긴다. 새로 등록할 때는 넘기지 않는다
  initial?: NewItem
  submitLabel: string
  onSubmit: (item: NewItem) => void
  onCancel?: () => void
}

/** 재고 품목 등록·수정 폼. 같은 폼을 두 용도로 쓴다 */
function ItemForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const [category, setCategory] = useState<Category>(initial?.category ?? '리큐르·베이스')
  const [name, setName] = useState(initial?.name ?? '')
  const [nameKo, setNameKo] = useState(initial?.nameKo ?? '')
  const [unit, setUnit] = useState<Unit>(initial?.unit ?? '병')
  // 숫자 입력 칸도 입력 중에는 문자열로 기억하고, 제출할 때 숫자로 바꾼다
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? ''))
  const [minQuantity, setMinQuantity] = useState(String(initial?.minQuantity ?? ''))
  const [supplier, setSupplier] = useState(initial?.supplier ?? '')
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const parsedQuantity = parseQuantity(quantity)
    const parsedMin = parseQuantity(minQuantity)

    if (!name.trim()) {
      setError('품목 이름을 입력해 주세요.')
      return
    }
    if (parsedQuantity === null || parsedMin === null) {
      setError('현재 수량과 기준 수량은 0 이상의 숫자로 입력해 주세요. (소수 첫째 자리까지)')
      return
    }

    onSubmit({
      category,
      name: name.trim(),
      nameKo: nameKo.trim(),
      unit,
      quantity: parsedQuantity,
      minQuantity: parsedMin,
      supplier: supplier.trim(),
    })

    // 새로 등록하는 폼이면 다음 입력을 위해 비운다 (단위와 공급처는 그대로 둔다)
    if (!initial) {
      setName('')
      setNameKo('')
      setQuantity('')
      setMinQuantity('')
    }
    setError('')
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        분류
        <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {CATEGORIES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        품목 이름
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        한글 이름 (검색용, 선택)
        <input value={nameKo} onChange={(e) => setNameKo(e.target.value)} />
      </label>
      <label>
        단위
        <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
          {UNITS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        현재 수량
        <input
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          inputMode="decimal"
        />
      </label>
      <label>
        기준 수량 (이 수량 이하이면 발주 필요)
        <input
          value={minQuantity}
          onChange={(e) => setMinQuantity(e.target.value)}
          inputMode="decimal"
        />
      </label>
      <label>
        공급처
        <input value={supplier} onChange={(e) => setSupplier(e.target.value)} />
      </label>

      {error && <p className="form-error">{error}</p>}

      <button type="submit" className="btn btn-primary btn-large">
        {submitLabel}
      </button>
      {onCancel && (
        <button type="button" className="btn btn-large" onClick={onCancel}>
          취소
        </button>
      )}
    </form>
  )
}

export default ItemForm
