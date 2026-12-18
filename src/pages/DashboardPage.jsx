import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarClock,
  CircleDollarSign,
  ClipboardCheck,
  FolderKanban,
  MessageSquareText,
  UsersRound,
  UserRoundSearch,
  TrendingUp,
  WalletCards,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { canAccessModule } from '../app/permissions.js'
import { clients, projects, invoices, candidates, opportunities, communications } from '../data/index.js'
import { Card, EmptyState, StatusTag } from '../components/ui/index.js'
import './DashboardPage.css'

const moduleInfo = {
  projects: { label: 'Projects', path: '/projects', icon: FolderKanban },
  clients: { label: 'Clients', path: '/clients', icon: UsersRound },
  finance: { label: 'Finance', path: '/finance', icon: WalletCards },
  hiring: { label: 'Hiring', path: '/hiring', icon: UserRoundSearch },
  sales: { label: 'Sales', path: '/sales', icon: TrendingUp },
}

const projectStatuses = {
  in_progress: { label: 'In progress', variant: 'primary' },
  at_risk: { label: 'At risk', variant: 'warning' },
  completed: { label: 'Completed', variant: 'success' },
  waiting_on_client: { label: 'Waiting on client', variant: 'info' },
  waiting_on_us: { label: 'Waiting on us', variant: 'primary' },
}

const invoiceStatuses = {
  overdue: { label: 'Overdue', variant: 'danger' },
  due_soon: { label: 'Due soon', variant: 'warning' },
  pending: { label: 'Pending', variant: 'neutral' },
  paid: { label: 'Paid', variant: 'success' },
}

function getToday() {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  return date
}

function dateFromISO(value) {
  if (!value) return null
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

function formatDate(value, options = { day: 'numeric', month: 'short' }) {
  const date = dateFromISO(value)
  if (!date) return ''
  return new Intl.DateTimeFormat('en-IN', options).format(date)
}

function getDateLabel(value, today, type = 'due') {
  const date = dateFromISO(value)
  if (!date) return null
  const labelDate = formatDate(value)
  if (type === 'close') return `Closes ${labelDate}`
  if (date.getTime() < today.getTime()) return `Overdue · ${labelDate}`
  if (date.getTime() === today.getTime()) return 'Due today'
  return `Due ${labelDate}`
}

function getDateVariant(value, today) {
  const date = dateFromISO(value)
  if (!date) return 'neutral'
  if (date.getTime() < today.getTime()) return 'danger'
  if (date.getTime() === today.getTime()) return 'warning'
  return 'neutral'
}

function getRelationshipStatus(client) {
  const status = client.relationshipStatus
  if (status === 'At risk') return { label: status, variant: 'warning' }
  if (status === 'Needs attention') return { label: status, variant: 'danger' }
  return { label: status, variant: 'success' }
}

function getProjectWaitSide(project) {
  if (project.status === 'waiting_on_client') return 'client'
  if (project.status === 'waiting_on_us') return 'us'
  if (project.status !== 'at_risk') return null

  const evidence = `${project.attention ?? ''} ${project.nextAction ?? ''}`.toLowerCase()
  if (evidence.includes('client approval') || evidence.includes('with the client')) return 'client'
  return null
}

function getAttentionItems(today, role) {
  const clientById = new Map(clients.map((client) => [client.id, client]))
  const items = []

  for (const project of projects) {
    if (!project.attention || project.status === 'completed') continue
    const client = clientById.get(project.clientId)
    items.push({
      id: project.id,
      moduleId: 'projects',
      recordName: project.name,
      client,
      description: project.attention,
      date: project.dueDate,
      dateType: 'due',
      waitLabel: getProjectWaitSide(project) === 'client'
        ? 'Waiting on client'
        : getProjectWaitSide(project) === 'us' ? 'Waiting on us' : null,
      status: projectStatuses[project.status] ?? { label: project.status, variant: 'neutral' },
    })
  }

  for (const client of clients) {
    if (!client.attention) continue
    items.push({
      id: client.id,
      moduleId: 'clients',
      recordName: client.name,
      client,
      description: client.attention,
      date: null,
      status: getRelationshipStatus(client),
    })
  }

  for (const invoice of invoices) {
    if (!invoice.attention || invoice.status === 'paid') continue
    const client = clientById.get(invoice.clientId)
    items.push({
      id: invoice.id,
      moduleId: 'finance',
      recordName: invoice.number,
      client,
      description: invoice.attention,
      date: invoice.dueDate,
      dateType: 'due',
      waitLabel: invoice.status === 'overdue' ? 'Waiting on client' : null,
      status: invoiceStatuses[invoice.status] ?? { label: invoice.status, variant: 'neutral' },
    })
  }

  for (const candidate of candidates) {
    if (!candidate.attention) continue
    items.push({
      id: candidate.id,
      moduleId: 'hiring',
      recordName: candidate.name,
      detail: candidate.role,
      description: candidate.attention,
      date: candidate.nextActionDate,
      dateType: 'due',
      waitLabel: candidate.attention.toLowerCase().includes('waiting on the hiring panel')
        ? 'Waiting on our team' : null,
      status: { label: candidate.stage, variant: 'neutral' },
    })
  }

  for (const opportunity of opportunities) {
    if (!opportunity.attention) continue
    const client = clientById.get(opportunity.clientId)
    items.push({
      id: opportunity.id,
      moduleId: 'sales',
      recordName: opportunity.name,
      client,
      description: opportunity.attention,
      date: opportunity.expectedCloseDate,
      dateType: 'close',
      waitLabel: opportunity.attention.toLowerCase().includes('internal legal review')
        ? 'Waiting on our team' : null,
      status: { label: opportunity.stage, variant: 'primary' },
    })
  }

  return items
    .filter((item) => canAccessModule(role, item.moduleId))
    .sort((a, b) => {
      const dateA = dateFromISO(a.date)?.getTime() ?? Number.POSITIVE_INFINITY
      const dateB = dateFromISO(b.date)?.getTime() ?? Number.POSITIVE_INFINITY
      return dateA - dateB
    })
}

function buildWaitItems(role) {
  const clientById = new Map(clients.map((client) => [client.id, client]))
  const waitingOnClient = [
    ...projects
      .filter((project) => getProjectWaitSide(project) === 'client')
      .map((project) => ({
        id: project.id,
        moduleId: 'projects',
        title: project.name,
        client: clientById.get(project.clientId),
        description: project.nextAction,
        date: project.dueDate,
        status: 'Waiting on client',
        variant: 'info',
      })),
    ...invoices
      .filter((invoice) => invoice.status === 'overdue')
      .map((invoice) => ({
        id: invoice.id,
        moduleId: 'finance',
        title: invoice.number,
        client: clientById.get(invoice.clientId),
        description: `Client payment is overdue · ${formatCurrency(invoice.amount)}`,
        date: invoice.dueDate,
        status: 'Payment overdue',
        variant: 'danger',
      })),
  ]

  const waitingOnUs = [
    ...projects
      .filter((project) => project.status === 'waiting_on_us')
      .map((project) => ({
        id: project.id,
        moduleId: 'projects',
        title: project.name,
        client: clientById.get(project.clientId),
        description: project.nextAction,
        date: project.dueDate,
        status: 'Waiting on us',
        variant: 'primary',
      })),
    ...candidates
      .filter((candidate) => candidate.attention?.toLowerCase().includes('waiting on the hiring panel'))
      .map((candidate) => ({
        id: candidate.id,
        moduleId: 'hiring',
        title: candidate.name,
        detail: candidate.role,
        description: candidate.nextAction,
        date: candidate.nextActionDate,
        status: 'Waiting on our team',
        variant: 'primary',
      })),
    ...opportunities
      .filter((opportunity) => opportunity.attention?.toLowerCase().includes('internal legal review'))
      .map((opportunity) => ({
        id: opportunity.id,
        moduleId: 'sales',
        title: opportunity.name,
        client: clientById.get(opportunity.clientId),
        description: opportunity.nextAction,
        date: opportunity.expectedCloseDate,
        status: 'Waiting on our team',
        variant: 'primary',
      })),
  ]

  const filterByPermission = (item) => canAccessModule(role, item.moduleId)
  const sortByDate = (items) => items
    .filter(filterByPermission)
    .sort((a, b) => (dateFromISO(a.date)?.getTime() ?? Number.POSITIVE_INFINITY)
      - (dateFromISO(b.date)?.getTime() ?? Number.POSITIVE_INFINITY))

  return {
    waitingOnClient: sortByDate(waitingOnClient),
    waitingOnUs: sortByDate(waitingOnUs),
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function getKpis(role) {
  const outstandingInvoices = invoices.filter((invoice) => invoice.status !== 'paid')
  const openCandidates = candidates.filter((candidate) => !['hired', 'rejected', 'withdrawn'].includes(candidate.stage.toLowerCase()))
  const activeOpportunities = opportunities.filter((opportunity) => !['won', 'lost', 'closed'].includes(opportunity.stage.toLowerCase()))
  const allKpis = [
    {
      moduleId: 'projects',
      label: 'Active projects',
      value: projects.filter((project) => project.status !== 'completed').length,
      supporting: 'Across all active delivery work',
      icon: FolderKanban,
      path: '/projects',
      tone: 'blue',
    },
    {
      moduleId: 'clients',
      label: 'Total clients',
      value: clients.length,
      supporting: `${clients.filter((client) => client.attention).length} need attention`,
      icon: UsersRound,
      path: '/clients',
      tone: 'teal',
    },
    {
      moduleId: 'finance',
      label: 'Outstanding invoices',
      value: formatCurrency(outstandingInvoices.reduce((total, invoice) => total + invoice.amount, 0)),
      supportingValue: outstandingInvoices.length,
      supportingLabel: 'unpaid invoices',
      icon: CircleDollarSign,
      path: '/finance',
      tone: 'amber',
    },
    {
      moduleId: 'hiring',
      label: 'Open hiring candidates',
      value: openCandidates.length,
      supporting: 'All active candidate stages',
      icon: BriefcaseBusiness,
      path: '/hiring',
      tone: 'violet',
    },
    {
      moduleId: 'sales',
      label: 'Active sales opportunities',
      value: activeOpportunities.length,
      supporting: 'Open pipeline opportunities',
      icon: TrendingUp,
      path: '/sales',
      tone: 'green',
    },
  ]

  return allKpis.filter((kpi) => canAccessModule(role, kpi.moduleId))
}

function getLatestClientMessage() {
  return communications
    .filter((communication) => communication.authorType === 'client')
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))[0]
}

function formatTimestamp(timestamp) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp))
}

function AttentionRow({ item, today }) {
  const module = moduleInfo[item.moduleId]
  const ModuleIcon = module.icon
  const dateText = getDateLabel(item.date, today, item.dateType)
  const dateVariant = item.dateType === 'close' ? 'neutral' : getDateVariant(item.date, today)

  return (
    <article className="dashboard-attention-row">
      <div className="dashboard-attention-row__module" title={module.label}>
        <ModuleIcon size={16} aria-hidden="true" />
        <span>{module.label}</span>
      </div>
      <div className="dashboard-attention-row__main">
        <Link className="dashboard-record-link" to={module.path}>{item.recordName}<ArrowUpRight size={14} aria-hidden="true" /></Link>
        {item.client && (
          <Link className="dashboard-attention-row__client" to={`/clients/${item.client.id}`}>{item.client.name}</Link>
        )}
        {item.detail && <span className="dashboard-attention-row__client">{item.detail}</span>}
        <p>{item.description}</p>
      </div>
      <div className="dashboard-attention-row__meta">
        <StatusTag variant={item.status.variant}>{item.status.label}</StatusTag>
        {item.waitLabel && <StatusTag variant={item.waitLabel === 'Waiting on client' ? 'info' : 'primary'}>{item.waitLabel}</StatusTag>}
        {dateText && <span className={`dashboard-date dashboard-date--${dateVariant}`}><CalendarClock size={13} aria-hidden="true" />{dateText}</span>}
      </div>
    </article>
  )
}

function WaitItem({ item, today }) {
  const module = moduleInfo[item.moduleId]
  const dateText = getDateLabel(item.date, today, item.moduleId === 'sales' ? 'close' : 'due')
  const dateVariant = item.moduleId === 'sales' ? 'neutral' : getDateVariant(item.date, today)

  return (
    <div className="dashboard-wait-item">
      <div className="dashboard-wait-item__heading">
        <div>
          <Link className="dashboard-record-link" to={module.path}>{item.title}<ArrowUpRight size={14} aria-hidden="true" /></Link>
          {item.client && <Link className="dashboard-attention-row__client" to={`/clients/${item.client.id}`}>{item.client.name}</Link>}
          {item.detail && <span className="dashboard-attention-row__client">{item.detail}</span>}
        </div>
        <StatusTag variant={item.variant}>{item.status}</StatusTag>
      </div>
      <p>{item.description}</p>
      {dateText && <span className={`dashboard-date dashboard-date--${dateVariant}`}><CalendarClock size={13} aria-hidden="true" />{dateText}</span>}
    </div>
  )
}

function LatestClientMessage({ message }) {
  const client = clients.find((item) => item.id === message.clientId)
  if (!client) return null

  return (
    <Card className="dashboard-latest" variant="elevated" padding="medium">
      <div className="dashboard-latest__heading">
        <div className="dashboard-latest__label"><MessageSquareText size={17} aria-hidden="true" /> Latest client message</div>
        <StatusTag variant="info">From client</StatusTag>
      </div>
      <div className="dashboard-latest__byline">
        <Link to={`/clients/${client.id}`}>{client.name}</Link>
        <span>{message.author} · {message.channel} · {formatTimestamp(message.timestamp)}</span>
      </div>
      <blockquote>{message.message}</blockquote>
    </Card>
  )
}

function RecentActivity({ activity }) {
  return (
    <Card className="dashboard-activity" title="Recent activity" description="Latest client and team updates" padding="medium">
      {activity.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="No recent activity" description="Client and team updates will appear here." />
      ) : (
        <ol className="dashboard-activity-list">
          {activity.map((item) => {
            const client = clients.find((record) => record.id === item.clientId)
            return (
              <li className="dashboard-activity-item" key={item.id}>
                <span className={`dashboard-activity-item__avatar${item.authorType === 'client' ? ' dashboard-activity-item__avatar--client' : ''}`} aria-hidden="true">
                  {item.author.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                </span>
                <div className="dashboard-activity-item__content">
                  <div className="dashboard-activity-item__meta">
                    <strong>{item.author}</strong>
                    <time dateTime={item.timestamp}>{formatTimestamp(item.timestamp)}</time>
                  </div>
                  <Link to={`/clients/${item.clientId}`} className="dashboard-activity-item__client">{client?.name ?? 'Client'}</Link>
                  <p>{item.message}</p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Card>
  )
}

export default function DashboardPage({ user }) {
  const today = getToday()
  const role = user?.role

  const visibleAttention = getAttentionItems(today, role)
  const kpis = getKpis(role)
  const { waitingOnClient, waitingOnUs } = buildWaitItems(role)
  const visibleClients = new Set(clients.filter(() => canAccessModule(role, 'clients')).map((client) => client.id))
  const latestClientMessage = canAccessModule(role, 'clients') ? getLatestClientMessage() : null
  const recentActivity = communications
    .filter((item) => visibleClients.has(item.clientId))
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, 5)
  const todayLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(today)

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <div className="page-intro__eyebrow">YOUR WORKSPACE</div>
          <h1>Good morning, {user?.name?.split(' ')[0] ?? 'there'}</h1>
          <p>Here’s what needs attention across your workspace today.</p>
        </div>
        <div className="dashboard-header__date"><CalendarClock size={16} aria-hidden="true" />{todayLabel}</div>
      </header>

      {latestClientMessage && <LatestClientMessage message={latestClientMessage} />}

      <section className={`dashboard-kpis dashboard-kpis--${kpis.length}`} aria-label="Workspace summary">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card
              key={kpi.moduleId}
              as={Link}
              to={kpi.path}
              className={`dashboard-kpi dashboard-kpi--${kpi.tone}`}
              padding="medium"
            >
              <div className="dashboard-kpi__top">
                <span className={`dashboard-kpi__icon dashboard-kpi__icon--${kpi.tone}`}><Icon size={18} aria-hidden="true" /></span>
                <ArrowUpRight className="dashboard-kpi__arrow" size={15} aria-hidden="true" />
              </div>
              <span className="dashboard-kpi__label">{kpi.label}</span>
              <strong className="dashboard-kpi__value">{kpi.value}</strong>
              <span className={`dashboard-kpi__supporting${kpi.supportingValue !== undefined ? ' dashboard-kpi__supporting--count' : ''}`}>
                {kpi.supportingValue !== undefined
                  ? <><strong>{kpi.supportingValue}</strong> {kpi.supportingLabel}</>
                  : kpi.supporting}
              </span>
            </Card>
          )
        })}
      </section>

      <div className="dashboard-content-grid">
        <Card className="dashboard-attention" title="Attention required" description={`${visibleAttention.length} items across the modules you can access`} padding="medium">
          {visibleAttention.length === 0 ? (
            <EmptyState icon={ClipboardCheck} title="You’re all caught up" description="There are no open items that need attention right now." />
          ) : (
            <div className="dashboard-attention-list">
              {visibleAttention.map((item) => <AttentionRow key={`${item.moduleId}-${item.id}`} item={item} today={today} />)}
            </div>
          )}
        </Card>
        <RecentActivity activity={recentActivity} />
      </div>

      <section className="dashboard-waiting-section" aria-labelledby="dashboard-waiting-title">
        <div className="dashboard-section-heading">
          <div>
            <div className="page-intro__eyebrow">DEPENDENCIES</div>
            <h2 id="dashboard-waiting-title">What’s holding work?</h2>
          </div>
          <p>Clear ownership helps the team keep work moving.</p>
        </div>
        <div className="dashboard-waiting-grid">
          <Card className="dashboard-wait-card" title="Waiting on client" description="Client input or payment is needed to move forward." padding="medium">
            {waitingOnClient.length ? (
              <div className="dashboard-wait-list">
                {waitingOnClient.map((item) => <WaitItem key={`${item.moduleId}-${item.id}`} item={item} today={today} />)}
              </div>
            ) : (
              <EmptyState title="Nothing waiting on clients" description="No client dependencies are currently recorded." />
            )}
          </Card>
          <Card className="dashboard-wait-card" title="Waiting on us" description="Internal work or a team decision is needed next." padding="medium">
            {waitingOnUs.length ? (
              <div className="dashboard-wait-list">
                {waitingOnUs.map((item) => <WaitItem key={`${item.moduleId}-${item.id}`} item={item} today={today} />)}
              </div>
            ) : (
              <EmptyState title="Nothing waiting on the team" description="No internal dependencies are currently recorded." />
            )}
          </Card>
        </div>
      </section>
    </div>
  )
}
