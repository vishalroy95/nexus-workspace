const variants = ['neutral', 'primary', 'info', 'success', 'warning', 'danger']

export default function StatusTag({ children, variant = 'neutral', className = '' }) {
  const safeVariant = variants.includes(variant) ? variant : 'neutral'
  return (
    <span className={`ui-status-tag ui-status-tag--${safeVariant} ${className}`.trim()}>
      <span className="ui-status-tag__dot" aria-hidden="true" />
      {children}
    </span>
  )
}
