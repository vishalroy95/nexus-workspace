import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, CircleDollarSign, FileText, SearchX, TriangleAlert, Wallet } from 'lucide-react'
import { clients, invoices, projects } from '../data/index.js'
import { Button, Card, EmptyState, Input, StatusTag, TableRow } from '../components/ui/index.js'
import './FinancePage.css'

const detailedStatuses = {
  overdue: { label: 'Overdue', variant: 'danger' },
  due_soon: { label: 'Due soon', variant: 'warning' },
  pending: { label: 'Pending', variant: 'neutral' },
  paid: { label: 'Paid', variant: 'success' },
}

function todayISO() {
  const now = new Date()
  const localDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, '0')}-${String(localDate.getDate()).padStart(2, '0')}`
}

function isPaid(invoice) {
  return invoice.status === 'paid'
}

function isOverdue(invoice, today) {
  return !isPaid(invoice) && Boolean(invoice.dueDate) && invoice.dueDate.slice(0, 10) < today
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function SummaryCard({ title, value, description, icon: Icon, tone }) {
  return (
    <Card className={`finance-summary-card finance-summary-card--${tone}`} title={title} padding="medium">
      <div className="finance-summary-card__content">
        <span className={`finance-summary-card__icon finance-summary-card__icon--${tone}`}><Icon size={18} aria-hidden="true" /></span>
        <strong>{value}</strong>
        <span>{description}</span>
      </div>
    </Card>
  )
}

export default function FinancePage() {
  const [search, setSearch] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [clientFilter, setClientFilter] = useState('all')
  const [overdueOnly, setOverdueOnly] = useState(false)
  const today = todayISO()

  const clientById = useMemo(() => new Map(clients.map((client) => [client.id, client])), [])
  const projectById = useMemo(() => new Map(projects.map((project) => [project.id, project])), [])
  const summary = useMemo(() => {
    const paid = invoices.filter(isPaid)
    const unpaid = invoices.filter((invoice) => !isPaid(invoice))
    const overdue = unpaid.filter((invoice) => isOverdue(invoice, today))
    return {
      total: invoices.length,
      paidCount: paid.length,
      unpaidCount: unpaid.length,
      overdueCount: overdue.length,
      paidAmount: paid.reduce((sum, invoice) => sum + invoice.amount, 0),
      outstanding: unpaid.reduce((sum, invoice) => sum + invoice.amount, 0),
      overdueAmount: overdue.reduce((sum, invoice) => sum + invoice.amount, 0),
    }
  }, [today])

  const filteredInvoices = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return invoices.filter((invoice) => {
      const clientName = clientById.get(invoice.clientId)?.name ?? ''
      const matchesSearch = !query || invoice.number.toLocaleLowerCase().includes(query) || clientName.toLocaleLowerCase().includes(query)
      const matchesPayment = paymentFilter === 'all' || (paymentFilter === 'paid' ? isPaid(invoice) : !isPaid(invoice))
      const matchesClient = clientFilter === 'all' || invoice.clientId === clientFilter
      return matchesSearch && matchesPayment && matchesClient && (!overdueOnly || isOverdue(invoice, today))
    })
  }, [search, paymentFilter, clientFilter, overdueOnly, today, clientById])

  const hasFilters = Boolean(search.trim()) || paymentFilter !== 'all' || clientFilter !== 'all' || overdueOnly
  function clearFilters() {
    setSearch('')
    setPaymentFilter('all')
    setClientFilter('all')
    setOverdueOnly(false)
  }

  return (
    <div className="finance-page">
      <header className="finance-header">
        <div>
          <div className="page-intro__eyebrow">OPERATIONS</div>
          <h1>Finance</h1>
          <p>Review invoice health, upcoming payments and outstanding balances.</p>
        </div>
        <StatusTag variant="neutral">{filteredInvoices.length} of {invoices.length} invoices</StatusTag>
      </header>

      <section className="finance-summary" aria-label="Finance summary">
        <SummaryCard title="Total invoices" value={summary.total} description="All invoice records" icon={FileText} tone="blue" />
        <SummaryCard title="Paid invoices" value={summary.paidCount} description={`${formatCurrency(summary.paidAmount)} received`} icon={BadgeCheck} tone="green" />
        <SummaryCard title="Unpaid invoices" value={summary.unpaidCount} description={`${formatCurrency(summary.outstanding)} outstanding`} icon={Wallet} tone="teal" />
        <SummaryCard title="Overdue invoices" value={summary.overdueCount} description={`${formatCurrency(summary.overdueAmount)} past due`} icon={TriangleAlert} tone="amber" />
        <SummaryCard title="Total outstanding" value={formatCurrency(summary.outstanding)} description="Unpaid invoices only" icon={CircleDollarSign} tone="purple" />
      </section>

      <Card className="finance-filter-card" title="Find invoices" description="Search by invoice or client, then narrow the list." padding="medium">
        <div className="finance-filter-controls">
          <Input label="Search" type="search" placeholder="Invoice number or client" value={search} onChange={(event) => setSearch(event.target.value)} />
          <label className="finance-select-field">
            <span>Payment status</span>
            <select value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </label>
          <label className="finance-select-field">
            <span>Client</span>
            <select value={clientFilter} onChange={(event) => setClientFilter(event.target.value)}>
              <option value="all">All clients</option>
              {clients.map((client) => <option value={client.id} key={client.id}>{client.name}</option>)}
            </select>
          </label>
          <label className="finance-overdue-filter">
            <input type="checkbox" checked={overdueOnly} onChange={(event) => setOverdueOnly(event.target.checked)} />
            <span>Overdue only</span>
          </label>
          {hasFilters && <Button variant="ghost" size="small" onClick={clearFilters}>Clear filters</Button>}
        </div>
      </Card>

      <section className="finance-results" aria-label="Invoice list">
        <div className="finance-results__heading">
          <h2>Invoices</h2>
          <span>{filteredInvoices.length} {filteredInvoices.length === 1 ? 'result' : 'results'}</span>
        </div>
        {filteredInvoices.length === 0 ? (
          <EmptyState icon={SearchX} title="No invoices match these filters" description="Try another search or clear a filter to see more invoices." action={hasFilters ? <Button variant="secondary" size="small" onClick={clearFilters}>Clear filters</Button> : undefined} />
        ) : (
          <Card className="finance-table-card" padding="none">
            <div className="finance-table-scroll" role="region" aria-label="Invoices table" tabIndex="0">
              <table className="ui-table finance-table">
                <thead><tr><th>Invoice</th><th>Client</th><th>Project</th><th>Amount</th><th>Issued</th><th>Due date</th><th>Payment status</th></tr></thead>
                <tbody>
                  {filteredInvoices.map((invoice) => {
                    const client = clientById.get(invoice.clientId)
                    const project = invoice.projectId ? projectById.get(invoice.projectId) : null
                    const overdue = isOverdue(invoice, today)
                    const detail = overdue ? detailedStatuses.overdue : detailedStatuses[invoice.status] ?? { label: invoice.status, variant: 'neutral' }
                    return (
                      <TableRow key={invoice.id}>
                        <td><span className="ui-table__primary">{invoice.number}</span></td>
                        <td>{client ? <Link className="finance-client-link" to={`/clients/${client.id}`}>{client.name}</Link> : '—'}</td>
                        <td>{project?.name ?? '—'}</td>
                        <td className="finance-amount">{formatCurrency(invoice.amount)}</td>
                        <td>{formatDate(invoice.issuedDate)}</td>
                        <td>{formatDate(invoice.dueDate)}</td>
                        <td><div className="finance-status-cell"><StatusTag variant={isPaid(invoice) ? 'success' : 'warning'}>{isPaid(invoice) ? 'Paid' : 'Unpaid'}</StatusTag><StatusTag variant={detail.variant}>{detail.label}</StatusTag></div></td>
                      </TableRow>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>
    </div>
  )
}
