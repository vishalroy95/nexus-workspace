import { ArrowUpRight, CircleDollarSign, FolderKanban, Mail, Phone, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clients, projects, invoices } from '../data/index.js'
import { Card, EmptyState, StatusTag } from '../components/ui/index.js'
import './ClientsPage.css'

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function getStatusVariant(status) {
  if (status === 'At risk') return 'warning'
  if (status === 'Needs attention') return 'danger'
  return 'success'
}

function ClientCard({ client }) {
  const projectCount = projects.filter((project) => project.clientId === client.id).length
  const clientInvoices = invoices.filter((invoice) => invoice.clientId === client.id)
  const outstandingBalance = clientInvoices
    .filter((invoice) => invoice.status !== 'paid')
    .reduce((total, invoice) => total + invoice.amount, 0)

  return (
    <Card
      as={Link}
      to={`/clients/${client.id}`}
      className="client-directory-card"
      title={client.name}
      description={`${client.industry} · Account owner ${client.accountOwner}`}
      action={<ArrowUpRight size={17} aria-hidden="true" />}
      padding="medium"
    >
      <div className="client-directory-card__status">
        <StatusTag variant={getStatusVariant(client.relationshipStatus)}>{client.relationshipStatus}</StatusTag>
      </div>

      <div className="client-directory-card__contact">
        <span className="client-directory-card__contact-name">{client.contact.name}</span>
        <span className="client-directory-card__contact-role">{client.contact.title}</span>
        <span className="client-directory-card__contact-detail"><Mail size={14} aria-hidden="true" />{client.contact.email}</span>
        <span className="client-directory-card__contact-detail"><Phone size={14} aria-hidden="true" />{client.contact.phone}</span>
      </div>

      <div className="client-directory-card__summary">
        <div>
          <span><FolderKanban size={14} aria-hidden="true" />Projects</span>
          <strong>{projectCount}</strong>
        </div>
        <div>
          <span><CircleDollarSign size={14} aria-hidden="true" />Outstanding</span>
          <strong>{formatCurrency(outstandingBalance)}</strong>
        </div>
      </div>
    </Card>
  )
}

export default function ClientsPage() {
  return (
    <div className="client-directory-page">
      <header className="client-directory-header">
        <div>
          <div className="page-intro__eyebrow">RELATIONSHIPS</div>
          <h1>Clients</h1>
          <p>Review account health, key contacts and outstanding work.</p>
        </div>
        <StatusTag variant="neutral"><UsersRound size={14} aria-hidden="true" />{clients.length} accounts</StatusTag>
      </header>

      {clients.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No clients yet"
          description="Client accounts will appear here when they are added to the workspace."
        />
      ) : (
        <div className="client-directory-grid" aria-label="Client accounts">
          {clients.map((client) => <ClientCard client={client} key={client.id} />)}
        </div>
      )}
    </div>
  )
}
