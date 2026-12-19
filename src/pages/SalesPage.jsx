import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, CircleDollarSign, Handshake, SearchX, TrendingUp, UserRound, UsersRound } from 'lucide-react'
import { clients, opportunities } from '../data/index.js'
import { Alert, Button, Card, EmptyState, Input, StatusTag } from '../components/ui/index.js'
import './SalesPage.css'

const stageOrder = [...new Set(opportunities.map((opportunity) => opportunity.stage))]

function isClosed(stage = '') {
  return ['won', 'lost'].includes(stage.toLocaleLowerCase())
}

function stageVariant(stage = '') {
  const value = stage.toLocaleLowerCase()
  if (value === 'won') return 'success'
  if (value === 'lost') return 'danger'
  if (value.includes('negotiation') || value.includes('commitment')) return 'warning'
  if (value.includes('proposal')) return 'info'
  return 'primary'
}

function localISODate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

function formatDate(value) {
  if (!value) return null
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function SummaryCard({ title, value, description, icon: Icon, tone }) {
  return (
    <Card className={`sales-summary-card sales-summary-card--${tone}`} title={title} padding="medium">
      <div className="sales-summary-card__content">
        <span className={`sales-summary-card__icon sales-summary-card__icon--${tone}`}><Icon size={18} aria-hidden="true" /></span>
        <strong>{value}</strong>
        <span>{description}</span>
      </div>
    </Card>
  )
}

function OpportunityCard({ opportunity, client, today, soonDate }) {
  const closeDate = opportunity.expectedCloseDate?.slice(0, 10)
  const closeOverdue = Boolean(closeDate) && closeDate < today && !isClosed(opportunity.stage)
  const closeUpcoming = Boolean(closeDate) && closeDate >= today && closeDate <= soonDate && !isClosed(opportunity.stage)
  const needsAttention = Boolean(opportunity.attention) || closeOverdue || closeUpcoming

  return (
    <Card className={`sales-opportunity-card${needsAttention ? ' sales-opportunity-card--attention' : ''}`} title={opportunity.name} action={<StatusTag variant={stageVariant(opportunity.stage)}>{opportunity.stage}</StatusTag>} padding="medium">
      <div className="sales-opportunity-card__body">
        {client ? <Link className="sales-opportunity-card__client" to={`/clients/${client.id}`}>{client.name}</Link> : <span className="sales-opportunity-card__client">Client not linked</span>}
        <div className="sales-opportunity-card__value"><CircleDollarSign size={17} aria-hidden="true" /><strong>{formatCurrency(opportunity.dealValue)}</strong></div>
        {opportunity.owner && <div className="sales-opportunity-card__owner"><UserRound size={15} aria-hidden="true" /><span>{opportunity.owner}</span></div>}
        {opportunity.expectedCloseDate && (
          <div className={`sales-opportunity-card__date${closeOverdue ? ' sales-opportunity-card__date--overdue' : ''}`}>
            <CalendarClock size={15} aria-hidden="true" />
            <span>{closeOverdue ? 'Expected close passed · ' : closeUpcoming ? 'Closing soon · ' : ''}{formatDate(opportunity.expectedCloseDate)}</span>
          </div>
        )}
        {opportunity.nextAction && <div className="sales-opportunity-card__next"><span className="sales-opportunity-card__label">Next step</span><p>{opportunity.nextAction}</p></div>}
        {opportunity.attention && <p className="sales-opportunity-card__attention">{opportunity.attention}</p>}
      </div>
    </Card>
  )
}

export default function SalesPage() {
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState('all')
  const [ownerFilter, setOwnerFilter] = useState('all')
  const now = new Date()
  const today = localISODate(now)
  const nextWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7)
  const soonDate = localISODate(nextWeek)
  const clientById = useMemo(() => new Map(clients.map((client) => [client.id, client])), [])
  const ownerOptions = useMemo(() => [...new Set(opportunities.map((opportunity) => opportunity.owner).filter(Boolean))].sort(), [])

  const filteredOpportunities = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return opportunities.filter((opportunity) => {
      const clientName = clientById.get(opportunity.clientId)?.name ?? ''
      const matchesSearch = !query || opportunity.name.toLocaleLowerCase().includes(query) || clientName.toLocaleLowerCase().includes(query)
      const matchesStage = stageFilter === 'all' || opportunity.stage === stageFilter
      const matchesOwner = ownerFilter === 'all' || opportunity.owner === ownerFilter
      return matchesSearch && matchesStage && matchesOwner
    })
  }, [search, stageFilter, ownerFilter, clientById])

  const summary = useMemo(() => {
    const won = opportunities.filter((opportunity) => opportunity.stage.toLocaleLowerCase() === 'won')
    const lost = opportunities.filter((opportunity) => opportunity.stage.toLocaleLowerCase() === 'lost')
    const open = opportunities.filter((opportunity) => !isClosed(opportunity.stage))
    return {
      total: opportunities.length,
      open: open.length,
      won: won.length,
      lost: lost.length,
      openValue: open.reduce((total, opportunity) => total + opportunity.dealValue, 0),
    }
  }, [])

  const attentionOpportunities = filteredOpportunities.filter((opportunity) => {
    const closeDate = opportunity.expectedCloseDate?.slice(0, 10)
    return Boolean(opportunity.attention) || Boolean(closeDate && !isClosed(opportunity.stage) && closeDate <= soonDate)
  })
  const hasFilters = Boolean(search.trim()) || stageFilter !== 'all' || ownerFilter !== 'all'
  function clearFilters() {
    setSearch('')
    setStageFilter('all')
    setOwnerFilter('all')
  }

  return (
    <div className="sales-page">
      <header className="sales-header">
        <div>
          <div className="page-intro__eyebrow">GROWTH</div>
          <h1>Sales</h1>
          <p>Track opportunities, deal stages and upcoming close dates.</p>
        </div>
        <StatusTag variant="neutral">{filteredOpportunities.length} of {opportunities.length} opportunities</StatusTag>
      </header>

      <section className="sales-summary" aria-label="Sales summary">
        <SummaryCard title="Total opportunities" value={summary.total} description="All deal records" icon={Handshake} tone="blue" />
        <SummaryCard title="Open opportunities" value={summary.open} description="Deals not yet closed" icon={TrendingUp} tone="teal" />
        <SummaryCard title="Won deals" value={summary.won} description="Closed won" icon={CircleDollarSign} tone="green" />
        <SummaryCard title="Lost deals" value={summary.lost} description="Closed lost" icon={UsersRound} tone="amber" />
        <SummaryCard title="Open pipeline value" value={formatCurrency(summary.openValue)} description="Open opportunities only" icon={CircleDollarSign} tone="purple" />
      </section>

      <Card className="sales-filter-card" title="Find an opportunity" description="Search by deal or client, then narrow the pipeline." padding="medium">
        <div className="sales-filter-controls">
          <Input label="Search" type="search" placeholder="Opportunity or client name" value={search} onChange={(event) => setSearch(event.target.value)} />
          <label className="sales-select-field">
            <span>Stage</span>
            <select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}>
              <option value="all">All stages</option>
              {stageOrder.map((stage) => <option value={stage} key={stage}>{stage}</option>)}
            </select>
          </label>
          <label className="sales-select-field">
            <span>Owner</span>
            <select value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}>
              <option value="all">All owners</option>
              {ownerOptions.map((owner) => <option value={owner} key={owner}>{owner}</option>)}
            </select>
          </label>
          {hasFilters && <Button variant="ghost" size="small" onClick={clearFilters}>Clear filters</Button>}
        </div>
      </Card>

      {attentionOpportunities.length > 0 && (
        <Alert variant="warning" title={`${attentionOpportunities.length} open opportunit${attentionOpportunities.length === 1 ? 'y' : 'ies'} need attention`}>
          Includes opportunities with an attention note or an expected close date that has passed or falls within the next seven days.
        </Alert>
      )}

      <section className="sales-pipeline" aria-label="Sales pipeline">
        <div className="sales-results__heading">
          <h2>Sales pipeline</h2>
          <span>{filteredOpportunities.length} {filteredOpportunities.length === 1 ? 'opportunity' : 'opportunities'}</span>
        </div>
        {filteredOpportunities.length === 0 ? (
          <EmptyState icon={SearchX} title="No opportunities match these filters" description="Try another search or clear a filter to see more opportunities." action={hasFilters ? <Button variant="secondary" size="small" onClick={clearFilters}>Clear filters</Button> : undefined} />
        ) : (
          <div className="sales-stage-grid">
            {stageOrder.filter((stage) => filteredOpportunities.some((opportunity) => opportunity.stage === stage)).map((stage) => {
              const stageOpportunities = filteredOpportunities.filter((opportunity) => opportunity.stage === stage)
              return (
                <section className="sales-stage" key={stage} aria-label={`${stage} stage`}>
                  <header className="sales-stage__header">
                    <h3><StatusTag variant={stageVariant(stage)}>{stage}</StatusTag></h3>
                    <span>{stageOpportunities.length}</span>
                  </header>
                  <div className="sales-stage__cards">
                    {stageOpportunities.map((opportunity) => (
                      <OpportunityCard key={opportunity.id} opportunity={opportunity} client={clientById.get(opportunity.clientId)} today={today} soonDate={soonDate} />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
