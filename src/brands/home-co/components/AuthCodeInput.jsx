import { useEffect, useRef } from 'react'

// One-time-code boxes. `digits` is an array of single characters owned by the parent, which drops it after use.
// `focusKey` moves the focus back to the first empty box whenever it changes (after an error or a resend).
function AuthCodeInput({ digits, onChange, invalid = false, disabled = false, labelledBy, describedBy, focusKey = 0 }) {
  const inputs = useRef([])
  const length = digits.length

  const focusBox = (index) => inputs.current[Math.min(Math.max(index, 0), length - 1)]?.focus()

  useEffect(() => {
    const boxes = inputs.current
    const firstEmpty = boxes.findIndex((box) => box && !box.value)
    boxes[firstEmpty === -1 ? boxes.length - 1 : firstEmpty]?.focus()
  }, [focusKey])

  // Writes one or more digits starting at `index` (typing, pasting or a one-time-code autofill).
  const fill = (index, text) => {
    const entered = text.replace(/\D/g, '').slice(0, length - index)
    if (!entered) return
    onChange(digits.map((digit, position) => entered[position - index] ?? digit))
    focusBox(index + entered.length)
  }

  const clear = (index) => onChange(digits.map((digit, position) => (position === index ? '' : digit)))

  // A box holds one digit: typing over a filled box keeps the new digit.
  const change = (index, value) => {
    if (value === '') clear(index)
    else fill(index, value.length > 1 && digits[index] ? value.replace(digits[index], '') || value : value)
  }

  const keyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault()
      clear(index - 1)
      focusBox(index - 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const paste = (index, event) => {
    event.preventDefault()
    // A pasted full code fills from the first box wherever the cursor is.
    const text = event.clipboardData.getData('text')
    fill(text.replace(/\D/g, '').length >= length ? 0 : index, text)
  }

  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="flex gap-2 lg:gap-2.5">
      {digits.map((digit, index) => (
        <input
          // The boxes are fixed positions, so the index is a stable key.
          key={index}
          ref={(node) => {
            inputs.current[index] = node
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={invalid && !digit ? true : undefined}
          value={digit}
          disabled={disabled}
          onChange={(event) => change(index, event.target.value)}
          onKeyDown={(event) => keyDown(index, event)}
          onPaste={(event) => paste(index, event)}
          onFocus={(event) => event.target.select()}
          className={`h-[52px] w-[44px] rounded-[10px] border bg-white text-center text-[20px] leading-[1.5] font-semibold text-[#111] outline-none focus:border-2 focus:border-[#111] disabled:opacity-60 lg:h-16 lg:w-14 lg:rounded-[14px] lg:text-[24px] ${invalid ? 'border-sale' : 'border-line'}`}
        />
      ))}
    </div>
  )
}

export default AuthCodeInput
