import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'

const alertIcons = {
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: AlertCircle,
}

export default function Alert({
  variant = 'info',
  title,
  children,
  onDismiss,
  icon: CustomIcon,
  className = '',
}) {
  const Icon = CustomIcon ?? alertIcons[variant] ?? Info
  const urgent = variant === 'danger'

  return (
    <div
      className={`ui-alert ui-alert--${variant} ${className}`.trim()}
      role={urgent ? 'alert' : 'status'}
      aria-live={urgent ? 'assertive' : 'polite'}
    >
      <Icon className="ui-alert__icon" size={19} strokeWidth={1.9} aria-hidden="true" />
      <div className="ui-alert__body">
        {title && <h3 className="ui-alert__title">{title}</h3>}
        <div className="ui-alert__message">{children}</div>
      </div>
      {onDismiss && (
        <button className="ui-alert__dismiss" type="button" onClick={onDismiss} aria-label="Dismiss message">
          <X size={17} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
