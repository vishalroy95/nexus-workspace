import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  ExternalLink,
  FileText,
  Mail,
  MessageSquareText,
  Phone,
  TriangleAlert,
  TrendingUp,
  UserRound,
  UserRoundSearch,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { canAccessModule } from '../app/permissions.js'
import { clients, projects, invoices, candidates, opportunities, communications } from '../data/index.js'
import { Card, EmptyState, StatusTag, TableRow } from '../components/ui/index.js'
import './ClientOverviewPage.css'

const projectStatus = {
  in_progress: { label: 'In progress', variant: 'primary' },
  at_risk: { label: 'At risk', variant: 'warning' },
  completed: { label: 'Completed', variant: 'success' },
  waiting_on_client: { label: 'Waiting on client', variant: 'info' },
  waiting_on_us: { label: 'Waiting on us', variant: 'primary' },
}

const invoiceStatus = {
  overdue: { label: 'Overdue', variant: 'danger' },
  due_soon: { label: 'Due soon', variant: 'warning' },
  pending: { label: 'Pending', variant: 'neutral' },
  paid: { label: 'Paid', variant: 'success' },
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function formatTimestamp(value) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

function clientWaitMessage(project) {
  return communications
    .filter((communication) => (
      communication.authorType === 'client'
      && communication.clientId === project.clientId
      && communication.relatedRecord?.type === 'project'
      && communication.relatedRecord.id === project.id
    ))
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .find(({ message }) => (
      /\b(?:hold|pause)\b[\s\S]*\buntil\b/i.test(message)
      || /\bneed\s+until\b[\s\S]*\bto\s+(?:return|send|share|provide)\b/i.test(message)
    ))
}

function getProjectWait(project) {
  if (project.status === 'waiting_on_client') {
    return { side: 'client', description: project.nextAction, evidence: 'Project status' }
  }
  if (project.status === 'waiting_on_us') {
    return { side: 'team', description: project.nextAction, evidence: 'Project status' }
  }
  const message = clientWaitMessage(project)
  if (message) {
    return { side: 'client', description: message.message, evidence: `Client message · ${message.author}` }
  }
  return null
}

function RelationshipTag({ status }) {
  const variant = status === 'At risk' ? 'warning' : status === 'Needs attention' ? 'danger' : 'success'
  return <StatusTag variant={variant}>{status}</StatusTag>
}

function ClientSelector({ clients: clientRecords, selectedClientId, onChange }) {
  return (
    <label className="client-overview-selector">
      <span>Switch client</span>
      <select value={selectedClientId} onChange={(event) => onChange(event.target.value)} aria-label="Select a client">
        {clientRecords.map((client) => <option value={client.id} key={client.id}>{client.name}</option>)}
      </select>
    </label>
  )
}

function ClientProfile({ client }) {
  const initials = client.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('')
  return (
    <Card className="client-profile" padding="medium">
      <div className="client-profile__identity">
        <div className="client-profile__avatar" aria-hidden="true"><Building2 size={23} /></div>
        <div className="client-profile__title-block">
          <div className="client-profile__eyebrow">CLIENT ACCOUNT</div>
          <h1>{client.name}</h1>
          <div className="client-profile__metadata">
            <span>{client.industry}</span>
            <span>Account owner: {client.accountOwner}</span>
            <RelationshipTag status={client.relationshipStatus} />
          </div>
        </div>
      </div>
      <div className="client-profile__contact">
        <div className="client-profile__contact-name"><UserRound size={15} aria-hidden="true" /><strong>{client.contact.name}</strong><span>{client.contact.title}</span></div>
        <a href={`mailto:${client.contact.email}`}><Mail size={15} aria-hidden="true" />{client.contact.email}</a>
        <a href={`tel:${client.contact.phone.replace(/\s/g, '')}`}><Phone size={15} aria-hidden="true" />{client.contact.phone}</a>
        {client.website && <a href={`https://${client.website}`} target="_blank" rel="noreferrer"><ExternalLink size={14} aria-hidden="true" />{client.website}</a>}
      </div>
      <span className="client-profile__monogram" aria-hidden="true">{initials}</span>
    </Card>
  )
}

function LatestClientMessage({ message }) {
  if (!message) {
    return (
      <Card className="client-latest client-latest--empty" title="Latest client message" padding="medium">
        <EmptyState icon={MessageSquareText} title="No client message recorded" description="There are no client-authored communications for this account yet." />
      </Card>
    )
  }

  return (
    <Card className="client-latest" padding="medium">
      <div className="client-latest__heading">
        <div className="client-latest__title"><MessageSquareText size={18} aria-hidden="true" /><h2>Latest from the client</h2></div>
        <StatusTag variant="info">Client message</StatusTag>
      </div>
      <div className="client-latest__metadata">
        <strong>{message.author}</strong>
        <span>{message.channel}</span>
        <time dateTime={message.timestamp}><CalendarClock size={14} aria-hidden="true" />{formatTimestamp(message.timestamp)}</time>
      </div>
      <blockquote>{message.message}</blockquote>
    </Card>
  )
}

function ProjectsSection({ clientProjects }) {
  return (
    <Card title={`Projects · ${clientProjects.length}`} description="Delivery work and upcoming milestones" padding="medium">
      {clientProjects.length === 0 ? (
        <EmptyState icon={FileText} title="No projects for this client" description="There are no project records linked to this account." />
      ) : (
        <div className="client-project-list">
          {clientProjects.map((project) => {
            const status = projectStatus[project.status] ?? { label: project.status, variant: 'neutral' }
            return (
              <article className="client-project" key={project.id}>
                <div className="client-project__heading">
                  <h3>{project.name}</h3>
                  <StatusTag variant={status.variant}>{status.label}</StatusTag>
                </div>
                <div className="client-project__meta"><span>Owner <strong>{project.owner}</strong></span><span>Due <strong>{formatDate(project.dueDate)}</strong></span></div>
                {typeof project.progress === 'number' && (
                  <div className="client-project__progress-wrap">
                    <div className="client-project__progress-meta"><span>Progress</span><strong>{project.progress}%</strong></div>
                    <div className="client-project__progress-track" role="progressbar" aria-label={`${project.name} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={project.progress}>
                      <span style={{ width: `${Math.max(0, Math.min(100, project.progress))}%` }} />
                    </div>
                  </div>
                )}
                {project.attention && <p className="client-project__attention"><TriangleAlert size={15} aria-hidden="true" />{project.attention}</p>}
              </article>
            )
          })}
        </div>
      )}
    </Card>
  )
}

function FinanceSection({ clientInvoices }) {
  const outstanding = clientInvoices
    .filter((invoice) => invoice.status !== 'paid')
    .reduce((total, invoice) => total + invoice.amount, 0)

  return (
    <Card
      title="Finance"
      description={`${clientInvoices.filter((invoice) => invoice.status !== 'paid').length} unpaid · outstanding ${formatCurrency(outstanding)}`}
      padding="medium"
    >
      {clientInvoices.length === 0 ? (
        <EmptyState icon={CircleDollarSign} title="No invoices recorded" description="Invoices linked to this client will appear here." />
      ) : (
        <div className="ui-table-wrap client-finance-table">
          <table className="ui-table">
            <thead>
              <tr><th scope="col">Invoice</th><th scope="col">Amount</th><th scope="col">Due / payment</th></tr>
            </thead>
            <tbody>
              {clientInvoices.map((invoice) => {
                const status = invoiceStatus[invoice.status] ?? { label: invoice.status, variant: 'neutral' }
                return (
                  <TableRow key={invoice.id}>
                    <td>
                      <span className="ui-table__primary">{invoice.number}</span>
                      {invoice.projectId && <span className="ui-table__secondary">{projects.find((project) => project.id === invoice.projectId)?.name}</span>}
                    </td>
                    <td className="client-finance-table__amount">{formatCurrency(invoice.amount)}</td>
                    <td>
                      <div className="client-invoice-status">
                        <time dateTime={invoice.dueDate}>{formatDate(invoice.dueDate)}</time>
                        <StatusTag variant={status.variant}>{invoice.status === 'paid' ? 'Paid' : 'Unpaid'}</StatusTag>
                        {invoice.status !== 'paid' && <span>{status.label}</span>}
                      </div>
                    </td>
                  </TableRow>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function HiringSection({ clientCandidates }) {
  return (
    <Card title="Hiring" description="Candidates associated with this client" padding="medium">
      {clientCandidates.length === 0 ? (
        <EmptyState
          icon={UserRoundSearch}
          title="No client-linked candidates"
          description="The available candidate records are not associated with client IDs, so none can be attributed to this account."
        />
      ) : (
        <div className="client-hiring-list">
          {clientCandidates.map((candidate) => (
            <article className="client-hiring-item" key={candidate.id}>
              <div><h3>{candidate.name}</h3><span>{candidate.role}</span></div>
              <StatusTag variant="primary">{candidate.stage}</StatusTag>
              <p>{candidate.attention || candidate.nextAction}</p>
              <small>Owner {candidate.owner} · Next step {formatDate(candidate.nextActionDate)}</small>
            </article>
          ))}
        </div>
      )}
    </Card>
  )
}

function SalesSection({ clientOpportunities }) {
  return (
    <Card title={`Sales · ${clientOpportunities.length}`} description="Opportunities linked to this account" padding="medium">
      {clientOpportunities.length === 0 ? (
        <EmptyState icon={TrendingUp} title="No sales opportunities" description="There are no opportunity records linked to this client." />
      ) : (
        <div className="client-sales-list">
          {clientOpportunities.map((opportunity) => (
            <article className="client-sales-item" key={opportunity.id}>
              <div className="client-sales-item__main">
                <h3>{opportunity.name}</h3>
                <span>Owner {opportunity.owner}</span>
                {opportunity.attention && <p>{opportunity.attention}</p>}
                {!opportunity.attention && opportunity.nextAction && <p>Next: {opportunity.nextAction}</p>}
              </div>
              <div className="client-sales-item__meta">
                <StatusTag variant="primary">{opportunity.stage}</StatusTag>
                <strong>{formatCurrency(opportunity.dealValue)}</strong>
                {opportunity.expectedCloseDate && <span>Closes {formatDate(opportunity.expectedCloseDate)}</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  )
}

function WaitingSection({ clientProjects, clientInvoices, clientOpportunities }) {
  const clientProjectWaits = clientProjects.flatMap((project) => {
    const wait = getProjectWait(project)
    return wait?.side === 'client' ? [{
      id: project.id,
      title: project.name,
      detail: wait.description,
      evidence: wait.evidence,
      date: project.dueDate,
      type: 'Project',
    }] : []
  })
  const overdueInvoices = clientInvoices
    .filter((invoice) => invoice.status === 'overdue')
    .map((invoice) => ({
      id: invoice.id,
      title: invoice.number,
      detail: invoice.attention || 'Invoice payment is past due.',
      evidence: 'Invoice status',
      date: invoice.dueDate,
      type: 'Finance',
    }))
  const teamWaits = [
    ...clientProjects.flatMap((project) => {
      const wait = getProjectWait(project)
      return wait?.side === 'team' ? [{
        id: project.id,
        title: project.name,
        detail: wait.description,
        evidence: wait.evidence,
        date: project.dueDate,
        type: 'Project',
      }] : []
    }),
    ...clientOpportunities
      .filter((opportunity) => opportunity.attention?.toLowerCase().includes('internal legal review'))
      .map((opportunity) => ({
        id: opportunity.id,
        title: opportunity.name,
        detail: opportunity.attention,
        evidence: 'Sales attention',
        date: opportunity.expectedCloseDate,
        type: 'Sales',
      })),
  ]

  const renderWaitList = (items, side) => items.length ? (
    <div className="client-wait-list">
      {items.map((item) => (
        <article className="client-wait-item" key={item.id}>
          <div className="client-wait-item__heading">
            <div><span>{item.type}</span><h3>{item.title}</h3></div>
            <StatusTag variant={side === 'client' ? 'info' : 'primary'}>{side === 'client' ? 'Waiting on client' : 'Waiting on us'}</StatusTag>
          </div>
          <p>{item.detail}</p>
          <div className="client-wait-item__foot"><span>{item.evidence}</span><span><CalendarClock size={13} aria-hidden="true" />Due {formatDate(item.date)}</span></div>
        </article>
      ))}
    </div>
  ) : (
    <EmptyState
      icon={side === 'client' ? Clock3 : CheckCircle2}
      title={side === 'client' ? 'No client dependencies' : 'No team dependencies'}
      description={side === 'client' ? 'No client dependencies are recorded in the modules you can access.' : 'No internal dependencies are recorded in the modules you can access.'}
    />
  )

  return (
    <section className="client-overview-section" aria-labelledby="client-waiting-title">
      <div className="client-overview-section__heading">
        <div><div className="client-overview-section__eyebrow">CALL PREPARATION</div><h2 id="client-waiting-title">What is holding work?</h2></div>
        <p>Dependencies are grouped by who needs to act next.</p>
      </div>
      <div className="client-wait-grid">
        <Card title="Waiting on Client" description="Client input or payment is needed." padding="medium">{renderWaitList([...clientProjectWaits, ...overdueInvoices], 'client')}</Card>
        <Card title="Waiting on Us" description="An internal action or review is needed." padding="medium">{renderWaitList(teamWaits, 'team')}</Card>
      </div>
    </section>
  )
}

function CommunicationsSection({ clientCommunications }) {
  return (
    <Card title={`Communications · ${clientCommunications.length}`} description="Recent messages and call notes, newest first" padding="medium">
      {clientCommunications.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="No communication history" description="Client messages and team notes will appear here." />
      ) : (
        <ol className="client-communication-list">
          {clientCommunications.map((communication) => (
            <li className="client-communication" key={communication.id}>
              <span className={`client-communication__marker${communication.authorType === 'client' ? ' client-communication__marker--client' : ''}`} aria-hidden="true" />
              <div className="client-communication__content">
                <div className="client-communication__meta">
                  <strong>{communication.author}</strong>
                  <span>{communication.authorType === 'client' ? 'Client' : 'Nexus team'}</span>
                  <span>{communication.channel}</span>
                  <time dateTime={communication.timestamp}>{formatTimestamp(communication.timestamp)}</time>
                </div>
                <p>{communication.message}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}

export default function ClientOverviewPage({ user }) {
  const { clientId } = useParams()
  const navigate = useNavigate()
  const selectedClientId = clientId ?? clients[0]?.id
  const client = clients.find((record) => record.id === selectedClientId)
  const modules = {
    projects: canAccessModule(user?.role, 'projects'),
    finance: canAccessModule(user?.role, 'finance'),
    hiring: canAccessModule(user?.role, 'hiring'),
    sales: canAccessModule(user?.role, 'sales'),
  }

  const clientProjects = useMemo(
    () => projects.filter((project) => project.clientId === client?.id).slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [client?.id],
  )
  const clientInvoices = useMemo(
    () => invoices.filter((invoice) => invoice.clientId === client?.id).slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [client?.id],
  )
  const clientCandidates = useMemo(
    () => candidates.filter((candidate) => candidate.clientId === client?.id),
    [client?.id],
  )
  const clientOpportunities = useMemo(
    () => opportunities.filter((opportunity) => opportunity.clientId === client?.id).slice().sort((a, b) => (a.expectedCloseDate ?? '').localeCompare(b.expectedCloseDate ?? '')),
    [client?.id],
  )
  const clientCommunications = useMemo(
    () => communications
      .filter((communication) => communication.clientId === client?.id)
      .slice()
      .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)),
    [client?.id],
  )
  const latestClientMessage = clientCommunications
    .filter((communication) => communication.authorType === 'client')
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))[0]

  if (!client) {
    return (
      <div className="client-overview-page">
        <EmptyState
          icon={Building2}
          title="Client not found"
          description="Choose a client account to review its work and recent communication."
          action={<Link className="client-overview-back-link" to="/clients"><ArrowLeft size={15} aria-hidden="true" />Back to clients</Link>}
        />
      </div>
    )
  }

  return (
    <div className="client-overview-page">
      <div className="client-overview-toolbar">
        <Link className="client-overview-back-link" to="/clients"><ArrowLeft size={15} aria-hidden="true" />All clients</Link>
        <ClientSelector
          clients={clients}
          selectedClientId={client.id}
          onChange={(nextClientId) => navigate(`/clients/${nextClientId}`)}
        />
      </div>

      <ClientProfile client={client} />
      <LatestClientMessage message={latestClientMessage} />

      <div className="client-overview-grid">
        <div className="client-overview-main-column">
          {modules.projects && <ProjectsSection clientProjects={clientProjects} />}
          {modules.sales && <SalesSection clientOpportunities={clientOpportunities} />}
          <CommunicationsSection clientCommunications={clientCommunications} />
        </div>
        <aside className="client-overview-side-column" aria-label="Client account details">
          {modules.finance && <FinanceSection clientInvoices={clientInvoices} />}
          {modules.hiring && <HiringSection clientCandidates={clientCandidates} />}
        </aside>
      </div>

      {(modules.projects || modules.finance || modules.sales) && (
        <WaitingSection
          clientProjects={modules.projects ? clientProjects : []}
          clientInvoices={modules.finance ? clientInvoices : []}
          clientOpportunities={modules.sales ? clientOpportunities : []}
        />
      )}
    </div>
  )
}
