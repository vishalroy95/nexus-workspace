import { useId, useRef, useState } from 'react'

export default function Tabs({
  items = [],
  value,
  defaultValue,
  onValueChange,
  ariaLabel = 'Content sections',
  className = '',
}) {
  const id = useId()
  const enabledItems = items.filter((item) => !item.disabled)
  const [internalValue, setInternalValue] = useState(defaultValue ?? enabledItems[0]?.id)
  const selectedValue = value ?? internalValue
  const refs = useRef([])
  const selectedItem = items.find((item) => item.id === selectedValue) ?? enabledItems[0]

  function selectTab(item) {
    if (value === undefined) setInternalValue(item.id)
    onValueChange?.(item.id)
  }

  function handleKeyDown(event, currentItem) {
    const currentIndex = enabledItems.findIndex((item) => item.id === currentItem.id)
    let nextIndex = currentIndex
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % enabledItems.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + enabledItems.length) % enabledItems.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = enabledItems.length - 1
    else return

    event.preventDefault()
    const nextItem = enabledItems[nextIndex]
    selectTab(nextItem)
    refs.current[nextIndex]?.focus()
  }

  if (!items.length || !selectedItem) return null

  return (
    <div className={`ui-tabs ${className}`.trim()}>
      <div className="ui-tabs__list" role="tablist" aria-label={ariaLabel}>
        {items.map((item) => {
          const itemIndex = enabledItems.findIndex((enabledItem) => enabledItem.id === item.id)
          const selected = item.id === selectedItem.id
          return (
            <button
              key={item.id}
              ref={(element) => { if (itemIndex >= 0) refs.current[itemIndex] = element }}
              className={`ui-tabs__tab${selected ? ' ui-tabs__tab--selected' : ''}`}
              id={`${id}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${id}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => selectTab(item)}
              onKeyDown={(event) => handleKeyDown(event, item)}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          className="ui-tabs__panel"
          role="tabpanel"
          id={`${id}-panel-${item.id}`}
          aria-labelledby={`${id}-tab-${item.id}`}
          tabIndex={0}
          hidden={item.id !== selectedItem.id}
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}
