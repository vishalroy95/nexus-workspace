export default function TableRow({ children, highlighted = false, className = '', ...props }) {
  const classes = [
    'ui-table-row',
    highlighted && 'ui-table-row--highlighted',
    className,
  ].filter(Boolean).join(' ')

  return <tr className={classes} {...props}>{children}</tr>
}
