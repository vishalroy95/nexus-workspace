import { ArrowRight, BadgeCheck, BriefcaseBusiness, CirclePlus, Inbox, Search } from 'lucide-react'
import {
  Alert,
  Button,
  Card,
  EmptyState,
  Input,
  StatusTag,
  TableRow,
  Tabs,
} from '../components/ui/index.js'
import './DesignSystemPage.css'

const colorGroups = [
  {
    title: 'Brand',
    colors: [
      { name: 'Primary', token: '--color-primary' },
      { name: 'Secondary', token: '--color-secondary' },
      { name: 'Accent', token: '--color-accent' },
      { name: 'Primary soft', token: '--color-primary-soft' },
    ],
  },
  {
    title: 'Semantic',
    colors: [
      { name: 'Success', token: '--color-success' },
      { name: 'Warning', token: '--color-warning' },
      { name: 'Danger', token: '--color-danger' },
      { name: 'Information', token: '--color-info' },
    ],
  },
  {
    title: 'Surfaces',
    colors: [
      { name: 'Canvas', token: '--color-canvas' },
      { name: 'Surface', token: '--color-surface' },
      { name: 'Subtle surface', token: '--color-surface-subtle' },
      { name: 'Border', token: '--color-border' },
    ],
  },
]

const typeSamples = [
  { name: 'Display', token: '--font-size-4xl', sample: 'Make work clear.' },
  { name: 'Heading 1', token: '--font-size-3xl', sample: 'A connected workspace' },
  { name: 'Heading 2', token: '--font-size-2xl', sample: 'Client launch overview' },
  { name: 'Heading 3', token: '--font-size-xl', sample: 'Project activity' },
  { name: 'Body', token: '--font-size-md', sample: 'A clear view of the work, decisions and next steps across the team.' },
  { name: 'Small', token: '--font-size-sm', sample: 'Last updated today at 10:45 AM' },
  { name: 'Caption', token: '--font-size-xs', sample: 'OWNER · DUE DATE · STATUS' },
]

const spacingTokens = [
  ['1', '--space-1'], ['2', '--space-2'], ['3', '--space-3'], ['4', '--space-4'],
  ['5', '--space-5'], ['6', '--space-6'], ['8', '--space-8'], ['10', '--space-10'],
  ['12', '--space-12'], ['16', '--space-16'],
]

const tabs = [
  { id: 'summary', label: 'Summary', content: 'The launch plan is on track. The creative team is preparing the final review for Thursday.' },
  { id: 'activity', label: 'Activity', content: 'Kavya shared the final product list this morning. The team added it to the launch checklist.' },
  { id: 'files', label: 'Files', content: '12 project files are organized in the shared launch folder.' },
]

function SectionHeading({ number, title, description }) {
  return (
    <div className="design-section__heading">
      <span className="design-section__number">{number}</span>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  )
}

export default function DesignSystemPage() {
  return (
    <div className="design-system">
      <header className="design-system__header">
        <div>
          <div className="page-intro__eyebrow">FOUNDATIONS & COMPONENTS</div>
          <h1>Design system</h1>
          <p>Shared building blocks for a calm, consistent workspace.</p>
        </div>
        <StatusTag variant="primary">Nexus UI · 1.0</StatusTag>
      </header>

      <section className="design-section" aria-labelledby="colors-heading">
        <SectionHeading number="01" title="Color palette" description="Brand, semantic and surface colors keep product states easy to scan." />
        <div className="design-color-groups">
          {colorGroups.map((group) => (
            <Card key={group.title} title={group.title} padding="small" variant="outlined">
              <div className="design-swatches">
                {group.colors.map((color) => (
                  <div className="design-swatch" key={color.token}>
                    <span className="design-swatch__color" style={{ backgroundColor: `var(${color.token})` }} />
                    <span className="design-swatch__name">{color.name}</span>
                    <code>{color.token}</code>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="design-section" aria-labelledby="type-heading">
        <SectionHeading number="02" title="Typography" description="A compact type scale with clear hierarchy and comfortable reading rhythm." />
        <Card padding="small" variant="outlined">
          <div className="design-type-list">
            {typeSamples.map((sample) => (
              <div className="design-type-row" key={sample.name}>
                <div className="design-type-meta"><strong>{sample.name}</strong><code>{sample.token}</code></div>
                <div className="design-type-sample" style={{ fontSize: `var(${sample.token})` }}>{sample.sample}</div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="design-section" aria-labelledby="spacing-heading">
        <SectionHeading number="03" title="Spacing" description="A 4px-based scale creates steady rhythm between controls and content." />
        <Card padding="medium" variant="outlined">
          <div className="design-spacing-list">
            {spacingTokens.map(([step, token]) => (
              <div className="design-spacing-row" key={token}>
                <code>{token}</code>
                <span className="design-spacing-bar" style={{ width: `var(${token})` }} />
                <span className="design-spacing-label">Step {step}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="design-section" aria-labelledby="components-heading">
        <SectionHeading number="04" title="Components" description="Reusable controls, feedback patterns and content containers." />
        <div className="design-component-grid">
          <Card title="Button" description="Actions use clear priority and predictable sizing." variant="outlined">
            <div className="design-example-stack">
              <div className="design-example-row">
                <Button leadingIcon={<CirclePlus size={16} />}>New project</Button>
                <Button variant="secondary">Save draft</Button>
              </div>
              <div className="design-example-row">
                <Button variant="outline" size="small">View details</Button>
                <Button variant="ghost" trailingIcon={<ArrowRight size={15} />}>Open record</Button>
                <Button variant="danger" size="small">Archive</Button>
              </div>
              <div className="design-example-row">
                <Button size="small" disabled>Disabled</Button>
                <Button size="small" loading>Saving</Button>
              </div>
            </div>
          </Card>

          <Card title="Input" description="Labels, helper text and validation stay connected to each field." variant="outlined">
            <div className="design-example-stack">
              <Input label="Client name" placeholder="e.g. Aurora Foods & Beverages" hint="Use the client’s registered business name." />
              <Input label="Work email" type="email" defaultValue="kavya@aurorafoods.in" />
              <Input label="Invoice reference" defaultValue="NEX-2026-104" error="This invoice reference is already in use." />
              <Input label="Assigned owner" defaultValue="Managed by Finance" disabled />
            </div>
          </Card>

          <Card title="Table row" description="Rows preserve native table semantics and keep key details scannable." variant="outlined" className="design-component-grid__wide">
            <div className="ui-table-wrap">
              <table className="ui-table">
                <thead><tr><th scope="col">Project</th><th scope="col">Client</th><th scope="col">Status</th><th scope="col">Due date</th></tr></thead>
                <tbody>
                  <TableRow>
                    <td><span className="ui-table__primary">Spring product launch</span><span className="ui-table__secondary">Campaign · #PRJ-204</span></td>
                    <td>Aurora Foods</td><td><StatusTag variant="warning">At risk</StatusTag></td><td>22 Dec 2026</td>
                  </TableRow>
                  <TableRow highlighted>
                    <td><span className="ui-table__primary">Dealer network website</span><span className="ui-table__secondary">Digital · #PRJ-198</span></td>
                    <td>BluePeak Mobility</td><td><StatusTag variant="success">On track</StatusTag></td><td>16 Jan 2027</td>
                  </TableRow>
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Status tag" description="Consistent semantic colors make state clear at a glance." variant="outlined">
            <div className="design-example-row design-example-row--wrap">
              <StatusTag variant="neutral">Not started</StatusTag>
              <StatusTag variant="primary">In progress</StatusTag>
              <StatusTag variant="info">Waiting on client</StatusTag>
              <StatusTag variant="success">Completed</StatusTag>
              <StatusTag variant="warning">At risk</StatusTag>
              <StatusTag variant="danger">Overdue</StatusTag>
            </div>
          </Card>

          <Card title="Card" description="Surface variants establish hierarchy without adding visual noise." variant="outlined">
            <div className="design-card-variants">
              <Card eyebrow="CLIENT HEALTH" title="Aurora Foods" variant="default" padding="small">
                <div className="design-inline-stat"><BadgeCheck size={16} aria-hidden="true" /><span>Account review due this week</span></div>
              </Card>
              <Card title="Next milestone" variant="elevated" padding="small">
                <p className="design-card-copy">Creative review · Thursday, 11:00 AM</p>
              </Card>
            </div>
          </Card>

          <Card title="Tabs" description="Tabs support pointer, arrow-key, Home and End navigation." variant="outlined">
            <Tabs items={tabs} ariaLabel="Project information" />
          </Card>

          <Card title="Empty state" description="A useful next step keeps a blank area from feeling like a dead end." variant="outlined">
            <EmptyState
              icon={Inbox}
              title="No invoices to review"
              description="Invoices that need your attention will appear here. You can also search the finance records."
              action={<Button variant="secondary" size="small" leadingIcon={<Search size={15} />}>Search invoices</Button>}
            />
          </Card>

          <Card title="Alert" description="Inline messages explain important changes and action items." variant="outlined" className="design-component-grid__wide">
            <div className="design-example-stack">
              <Alert variant="info" title="Client response received">Kavya approved the nutrition panel. The product claim is still under legal review.</Alert>
              <Alert variant="warning" title="Invoice due soon">Invoice NEX-2026-117 is due in five days.</Alert>
              <Alert variant="success" title="Payment received">BluePeak Mobility paid invoice NEX-2026-089.</Alert>
            </div>
          </Card>
        </div>
      </section>

      <footer className="design-system__footer">
        <BriefcaseBusiness size={16} aria-hidden="true" />
        <span>Shared foundations for Projects, Clients, Finance, Hiring and Sales.</span>
      </footer>
    </div>
  )
}
