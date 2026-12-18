export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <section className={`ui-empty-state ${className}`.trim()} role="status">
      {Icon && <span className="ui-empty-state__icon"><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>}
      <h3 className="ui-empty-state__title">{title}</h3>
      {description && <p className="ui-empty-state__description">{description}</p>}
      {action && <div className="ui-empty-state__action">{action}</div>}
    </section>
  )
}
