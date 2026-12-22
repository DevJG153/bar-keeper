import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { suggestLiquors } from '../lib/item'
import type { Item } from '../lib/item'
import { displayName } from '../lib/order'

type Props = {
  value: string
  onChange: (value: string) => void
  // 추천할 술을 찾을 재고 목록
  items: Item[]
}

/** 주류 입력 칸. 치는 동안 아래에 재고의 술을 보여주고, 고르면 이름을 채운다. 목록에 없는 술은 그냥 적으면 된다 */
function LiquorInput({ value, onChange, items }: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  // 화살표 키로 가리키는 줄. 아무것도 가리키지 않으면 -1
  const [active, setActive] = useState(-1)

  const suggestions = open ? suggestLiquors(items, value) : []
  const showsHint = open && value.trim() !== '' && suggestions.length === 0 && items.length > 0

  function choose(item: Item) {
    onChange(displayName(item))
    setOpen(false)
    setActive(-1)
  }

  function move(next: number) {
    setActive(next)
    document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' })
  }

  function handleKeyDown(event: KeyboardEvent) {
    // 한글을 조합하는 중의 Enter는 글자를 확정하는 키라서 고르기로 쓰지 않는다
    if (event.nativeEvent.isComposing || suggestions.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move((active + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(active <= 0 ? suggestions.length - 1 : active - 1)
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault() // 폼이 바로 등록되지 않게 한다
      choose(suggestions[active])
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <div className="liquor-field">
      <label htmlFor={id}>주류</label>
      <input
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => setOpen(false)}
        placeholder="이름 일부나 초성 (예: ㅂㅂㄴ)"
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
      />

      {suggestions.length > 0 && (
        <ul
          id={`${id}-list`}
          className="liquor-options"
          role="listbox"
          aria-label="재고에 있는 주류"
          // 목록을 누를 때 입력 칸이 초점을 잃어 목록이 먼저 닫히는 것을 막는다
          onMouseDown={(e) => e.preventDefault()}
        >
          {suggestions.map((item, index) => (
            <li
              key={item.id}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              onClick={() => choose(item)}
            >
              <span>{displayName(item)}</span>
              <small>{item.nameKo ? item.name : item.category}</small>
            </li>
          ))}
        </ul>
      )}
      {showsHint && <p className="liquor-hint">재고에 없는 술입니다. 적은 이름 그대로 등록됩니다.</p>}
    </div>
  )
}

export default LiquorInput
