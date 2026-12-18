import { useId } from 'react'

export default function Input({
  id,
  label,
  hint,
  error,
  required = false,
  disabled = false,
  className = '',
  ...inputProps
}) {
  const generatedId = useId()
  const inputId = id ?? `ui-input-${generatedId}`
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const { 'aria-describedby': externalDescribedBy, ...inputAttributes } = inputProps
  const describedBy = [hint && hintId, error && errorId, externalDescribedBy]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className={`ui-field ${className}`.trim()}>
      {label && (
        <label className="ui-field__label" htmlFor={inputId}>
          {label}{required && <span className="ui-field__required" aria-hidden="true"> *</span>}
        </label>
      )}
      <input
        id={inputId}
        className="ui-input"
        disabled={disabled}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...inputAttributes}
      />
      {hint && !error && <div className="ui-field__hint" id={hintId}>{hint}</div>}
      {error && <div className="ui-field__error" id={errorId}>{error}</div>}
    </div>
  )
}
