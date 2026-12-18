import {
  CheckCircle2,
  CircleDashed,
  ListChecks,
  SearchX,
  TriangleAlert,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects, clients } from '../data/index.js'
import { Card, EmptyState, Input, StatusTag, Button } from '../components/ui/index.js'
import './ProjectsPage.css'

const projectStatuses = {
  in_progress: { label: 'In progress', variant: 'primary' },
  at_risk: { label: 'At risk', variant: 'warning' },
  completed: { label: 'Completed', variant: 'success' },
  waiting_on_client: { label: 'Waiting on client', variant: 'info' },
  waiting_on_us: { label: 'Waiting on us', variant: 'primary' },
}

const statusOptions = [...new Set(projects.map((project) => project.status))]

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function SummaryCard({ title, value, description, icon: Icon, tone }) {
  return (
    <Card className={`projects-summary-card projects-summary-card--${tone}`} title={title} padding="medium">
      <div className="projects-summary-card__content">
        <span className={`projects-summary-card__icon projects-summary-card__icon--${tone}`}><Icon size={18} aria-hidden="true" /></span>
        <strong>{value}</strong>
        <span>{description}</span>
      </div>
    </Card>
  )
}

function ProjectCard({ project, client }) {
  const status = projectStatuses[project.status] ?? { label: project.status, variant: 'neutral' }
  const progress = typeof project.progress === 'number'
    ? Math.max(0, Math.min(100, project.progress))
    : null

  return (
    <Card className="projects-project-card" title={project.name} action={<StatusTag variant={status.variant}>{status.label}</StatusTag>} padding="medium">
      <div className="projects-project-card__body">
        {client ? (
          <Link className="projects-project-card__client" to={`/clients/${client.id}`}>{client.name}</Link>
        ) : (
          <span className="projects-project-card__client">Client not linked</span>
        )}

        <dl className="projects-project-card__details">
          <div><dt>Owner</dt><dd>{project.owner || '—'}</dd></div>
          <div><dt>Due date</dt><dd>{formatDate(project.dueDate)}</dd></div>
        </dl>

        {progress !== null && (
          <div className="projects-project-card__progress">
            <div className="projects-project-card__progress-label"><span>Progress</span><strong>{progress}%</strong></div>
            <div
              className="projects-project-card__progress-track"
              role="progressbar"
              aria-label={`${project.name} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {project.attention && (
          <div className="projects-project-card__attention">
            <TriangleAlert size={15} aria-hidden="true" />
            <span>{project.attention}</span>
          </div>
        )}
      </div>
    </Card>
  )
}

export default function ProjectsPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [clientFilter, setClientFilter] = useState('all')

  const clientById = useMemo(() => new Map(clients.map((client) => [client.id, client])), [])
  const filteredProjects = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return projects.filter((project) => {
      const client = clientById.get(project.clientId)
      const matchesSearch = !query
        || project.name.toLocaleLowerCase().includes(query)
        || client?.name.toLocaleLowerCase().includes(query)
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter
      const matchesClient = clientFilter === 'all' || project.clientId === clientFilter
      return matchesSearch && matchesStatus && matchesClient
    })
  }, [search, statusFilter, clientFilter, clientById])

  const summary = useMemo(() => ({
    total: projects.length,
    inProgress: projects.filter((project) => project.status === 'in_progress').length,
    completed: projects.filter((project) => project.status === 'completed').length,
    attention: projects.filter((project) => project.status === 'at_risk' || Boolean(project.attention)).length,
  }), [])

  const hasFilters = Boolean(search.trim()) || statusFilter !== 'all' || clientFilter !== 'all'

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setClientFilter('all')
  }

  return (
    <div className="projects-page">
      <header className="projects-header">
        <div>
          <div className="page-intro__eyebrow">DELIVERY</div>
          <h1>Projects</h1>
          <p>Track delivery, owners, deadlines and work that needs attention.</p>
        </div>
        <StatusTag variant="neutral">{filteredProjects.length} of {projects.length} projects</StatusTag>
      </header>

      <section className="projects-summary" aria-label="Project summary">
        <SummaryCard title="Total projects" value={summary.total} description="All project records" icon={ListChecks} tone="blue" />
        <SummaryCard title="In progress" value={summary.inProgress} description="Active delivery work" icon={CircleDashed} tone="teal" />
        <SummaryCard title="Completed" value={summary.completed} description="Finished projects" icon={CheckCircle2} tone="green" />
        <SummaryCard title="At risk or attention" value={summary.attention} description="Projects with a flagged issue" icon={TriangleAlert} tone="amber" />
      </section>

      <Card className="projects-filter-card" title="Find a project" description="Search by project or client, then narrow by status or account." padding="medium">
        <div className="projects-filter-controls">
          <Input
            label="Search"
            type="search"
            placeholder="Search projects or clients"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <label className="projects-select-field">
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              {statusOptions.map((status) => (
                <option value={status} key={status}>{projectStatuses[status]?.label ?? status}</option>
              ))}
            </select>
          </label>
          <label className="projects-select-field">
            <span>Client</span>
            <select value={clientFilter} onChange={(event) => setClientFilter(event.target.value)}>
              <option value="all">All clients</option>
              {clients.map((client) => <option value={client.id} key={client.id}>{client.name}</option>)}
            </select>
          </label>
          {hasFilters && <Button variant="ghost" size="small" onClick={clearFilters}>Clear filters</Button>}
        </div>
      </Card>

      <section className="projects-results" aria-label="Projects list">
        <div className="projects-results__heading">
          <h2>All projects</h2>
          <span>{filteredProjects.length} {filteredProjects.length === 1 ? 'result' : 'results'}</span>
        </div>
        {filteredProjects.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No projects match these filters"
            description="Try another search term or clear one of the filters to see more projects."
            action={hasFilters ? <Button variant="secondary" size="small" onClick={clearFilters}>Clear filters</Button> : undefined}
          />
        ) : (
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                client={clientById.get(project.clientId)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
