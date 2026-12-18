import { useId } from 'react'

export default function Card({
  title,
  eyebrow,
  description,
  action,
  children,
  variant = 'default',
  padding = 'medium',
  as: Element = 'article',
  className = '',
  ...props
}) {
  const titleId = useId()
  const classes = [
    'ui-card',
    `ui-card--${variant}`,
    `ui-card--padding-${padding}`,
    className,
  ].join(' ')

  return (
    <Element className={classes} aria-labelledby={title ? titleId : undefined} {...props}>
      {(eyebrow || title || description || action) && (
        <header className="ui-card__header">
          <div>
            {eyebrow && <div className="ui-card__eyebrow">{eyebrow}</div>}
            {title && <h3 className="ui-card__title" id={titleId}>{title}</h3>}
            {description && <p className="ui-card__description">{description}</p>}
          </div>
          {action && <div className="ui-card__action">{action}</div>}
        </header>
      )}
      {children && <div className="ui-card__content">{children}</div>}
    </Element>
  )
}
