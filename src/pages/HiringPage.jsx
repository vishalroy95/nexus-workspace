import { useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, CircleUserRound, SearchX, UserRoundSearch, UsersRound } from 'lucide-react'
import { candidates } from '../data/index.js'
import { Button, Card, EmptyState, Input, StatusTag, Alert } from '../components/ui/index.js'
import './HiringPage.css'

const stageOrder = [...new Set(candidates.map((candidate) => candidate.stage))]

function getStageVariant(stage = '') {
  const value = stage.toLocaleLowerCase()
  if (value.includes('offer') || value.includes('reference')) return 'warning'
  if (value.includes('interview') || value.includes('review')) return 'info'
  if (value.includes('hired')) return 'success'
  if (value.includes('reject')) return 'danger'
  return 'primary'
}

function localISODate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatDate(value) {
  if (!value) return null
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function CandidateCard({ candidate, today, soonDate }) {
  const date = candidate.nextActionDate?.slice(0, 10)
  const overdue = Boolean(date) && date < today
  const upcoming = Boolean(date) && date >= today && date <= soonDate
  const needsAttention = Boolean(candidate.attention) || overdue || upcoming

  return (
    <Card className={`hiring-candidate-card${needsAttention ? ' hiring-candidate-card--attention' : ''}`} title={candidate.name} action={<StatusTag variant={getStageVariant(candidate.stage)}>{candidate.stage}</StatusTag>} padding="medium">
      <div className="hiring-candidate-card__body">
        <p className="hiring-candidate-card__role">{candidate.role}</p>
        {candidate.owner && <div className="hiring-candidate-card__owner"><CircleUserRound size={15} aria-hidden="true" /><span>{candidate.owner}</span></div>}
        {candidate.nextAction && <div className="hiring-candidate-card__next"><span className="hiring-candidate-card__label">Next action</span><p>{candidate.nextAction}</p></div>}
        {candidate.nextActionDate && (
          <div className={`hiring-candidate-card__date${overdue ? ' hiring-candidate-card__date--overdue' : ''}`}>
            <CalendarClock size={15} aria-hidden="true" />
            <span>{overdue ? 'Overdue · ' : upcoming ? 'Upcoming · ' : ''}{formatDate(candidate.nextActionDate)}</span>
          </div>
        )}
        {candidate.attention && <p className="hiring-candidate-card__attention">{candidate.attention}</p>}
      </div>
    </Card>
  )
}

function SummaryCard({ title, value, description, icon: Icon, tone }) {
  return (
    <Card className={`hiring-summary-card hiring-summary-card--${tone}`} title={title} padding="medium">
      <div className="hiring-summary-card__content">
        <span className={`hiring-summary-card__icon hiring-summary-card__icon--${tone}`}><Icon size={18} aria-hidden="true" /></span>
        <strong>{value}</strong>
        <span>{description}</span>
      </div>
    </Card>
  )
}

export default function HiringPage() {
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState('all')
  const [ownerFilter, setOwnerFilter] = useState('all')
  const now = new Date()
  const today = localISODate(now)
  const nextWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7)
  const soonDate = localISODate(nextWeek)

  const ownerOptions = useMemo(() => [...new Set(candidates.map((candidate) => candidate.owner).filter(Boolean))].sort(), [])
  const filteredCandidates = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return candidates.filter((candidate) => {
      const matchesSearch = !query || candidate.name.toLocaleLowerCase().includes(query) || candidate.role.toLocaleLowerCase().includes(query)
      const matchesStage = stageFilter === 'all' || candidate.stage === stageFilter
      const matchesOwner = ownerFilter === 'all' || candidate.owner === ownerFilter
      return matchesSearch && matchesStage && matchesOwner
    })
  }, [search, stageFilter, ownerFilter])

  const summary = useMemo(() => ({
    total: candidates.length,
    active: candidates.filter((candidate) => !['hired', 'rejected'].includes(candidate.stage.toLocaleLowerCase())).length,
    interviewing: candidates.filter((candidate) => candidate.stage.toLocaleLowerCase().includes('interview')).length,
    offers: candidates.filter((candidate) => candidate.stage.toLocaleLowerCase().includes('offer')).length,
    hired: candidates.filter((candidate) => candidate.stage.toLocaleLowerCase() === 'hired').length,
  }), [])

  const attentionCandidates = filteredCandidates.filter((candidate) => {
    const date = candidate.nextActionDate?.slice(0, 10)
    return Boolean(candidate.attention) || Boolean(date && date <= soonDate)
  })
  const hasFilters = Boolean(search.trim()) || stageFilter !== 'all' || ownerFilter !== 'all'
  function clearFilters() {
    setSearch('')
    setStageFilter('all')
    setOwnerFilter('all')
  }

  return (
    <div className="hiring-page">
      <header className="hiring-header">
        <div>
          <div className="page-intro__eyebrow">PEOPLE</div>
          <h1>Hiring</h1>
          <p>Track candidates, pipeline stages and the next hiring actions.</p>
        </div>
        <StatusTag variant="neutral">{filteredCandidates.length} of {candidates.length} candidates</StatusTag>
      </header>

      <section className="hiring-summary" aria-label="Hiring summary">
        <SummaryCard title="Total candidates" value={summary.total} description="All candidate records" icon={UsersRound} tone="blue" />
        <SummaryCard title="Active candidates" value={summary.active} description="Not hired or rejected" icon={UserRoundSearch} tone="teal" />
        <SummaryCard title="In interview" value={summary.interviewing} description="Interview stage candidates" icon={CalendarClock} tone="amber" />
        <SummaryCard title="Offers in progress" value={summary.offers} description="Offer stage candidates" icon={CircleUserRound} tone="purple" />
        <SummaryCard title="Hired" value={summary.hired} description="Completed hiring" icon={CheckCircle2} tone="green" />
      </section>

      <Card className="hiring-filter-card" title="Find a candidate" description="Search by name or role and filter the pipeline." padding="medium">
        <div className="hiring-filter-controls">
          <Input label="Search" type="search" placeholder="Candidate name or role" value={search} onChange={(event) => setSearch(event.target.value)} />
          <label className="hiring-select-field">
            <span>Stage</span>
            <select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}>
              <option value="all">All stages</option>
              {stageOrder.map((stage) => <option value={stage} key={stage}>{stage}</option>)}
            </select>
          </label>
          <label className="hiring-select-field">
            <span>Recruiter / owner</span>
            <select value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}>
              <option value="all">All owners</option>
              {ownerOptions.map((owner) => <option value={owner} key={owner}>{owner}</option>)}
            </select>
          </label>
          {hasFilters && <Button variant="ghost" size="small" onClick={clearFilters}>Clear filters</Button>}
        </div>
      </Card>

      {attentionCandidates.length > 0 && (
        <section className="hiring-attention" aria-label="Candidate follow-up">
          <Alert variant="warning" title={`${attentionCandidates.length} candidate${attentionCandidates.length === 1 ? '' : 's'} need attention`}>
            Follow up on flagged items and actions due today or in the next seven days.
          </Alert>
        </section>
      )}

      <section className="hiring-pipeline" aria-label="Hiring pipeline">
        <div className="hiring-results__heading">
          <h2>Hiring pipeline</h2>
          <span>{filteredCandidates.length} {filteredCandidates.length === 1 ? 'candidate' : 'candidates'}</span>
        </div>
        {filteredCandidates.length === 0 ? (
          <EmptyState icon={SearchX} title="No candidates match these filters" description="Try another search or clear a filter to see more candidates." action={hasFilters ? <Button variant="secondary" size="small" onClick={clearFilters}>Clear filters</Button> : undefined} />
        ) : (
          <div className="hiring-stage-grid">
            {stageOrder.filter((stage) => filteredCandidates.some((candidate) => candidate.stage === stage)).map((stage) => {
              const stageCandidates = filteredCandidates.filter((candidate) => candidate.stage === stage)
              return (
                <section className="hiring-stage" key={stage} aria-label={`${stage} stage`}>
                  <header className="hiring-stage__header">
                    <h3><StatusTag variant={getStageVariant(stage)}>{stage}</StatusTag></h3>
                    <span>{stageCandidates.length}</span>
                  </header>
                  <div className="hiring-stage__cards">
                    {stageCandidates.map((candidate) => <CandidateCard candidate={candidate} today={today} soonDate={soonDate} key={candidate.id} />)}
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
