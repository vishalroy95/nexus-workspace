# Nexus Workspace

Nexus Workspace is a responsive business workspace that brings project delivery, client relationships, finance, hiring, and sales into one consistent interface. It is built as a frontend product design assignment and uses connected local JavaScript mock data; it has no backend or database.

## Overview

The workspace helps teams see what needs attention, review client context before a call, and move between related records without switching between separate tools. Shared navigation, role-aware business modules, reusable components, and a common visual system keep the experience consistent.

## Workspace areas

- **Dashboard** — cross-module KPIs, attention items, waiting-on-client and waiting-on-us groups, recent activity, and the latest client-authored message.
- **Projects** — delivery status, progress, owners, deadlines, search, and status/client filters.
- **Clients** — client directory with contact details, relationship status, related project counts, and calculated outstanding balances.
- **Finance** — invoice summaries and a searchable, filterable invoice list with paid, unpaid, overdue, and due-date information.
- **Hiring** — candidate pipeline grouped by stage, with owner, next action, and attention details where available.
- **Sales** — opportunity pipeline grouped by stage, linked client records, deal values, expected close dates, and attention notes.
- **Before the Client Call / Client Overview** — a selected client’s profile, latest client message, linked projects, invoices, sales opportunities, communications, and explicit waiting-on-client / waiting-on-us sections. Records are shown when the local data contains a relationship to that client.
- **Design System** — an in-app reference for the shared colors, typography, spacing, and reusable UI components.

## Roles

- **Administrator** can access all five business modules: Projects, Clients, Finance, Hiring, and Sales.
- **Editor** can access Projects and Clients. Finance, Hiring, and Sales are restricted for this role.
- **Dashboard** and **Design System** are shared pages available to both roles.

The role selector in the top bar switches between the sample Administrator and Editor accounts. Navigation visibility and business-module route access use the centralized permission configuration in `src/app/permissions.js`.

## Key features

- Connected local sample records use stable IDs to relate clients to projects, invoices, and sales opportunities; communications are linked to clients and, where relevant, related records.
- Client names link to their Client Overview page.
- Search and filters are available across Projects, Finance, Hiring, and Sales and can be combined where applicable.
- Summary values are calculated from the mock records rather than entered as display totals.
- Project wait states distinguish **Waiting on Client** from **Waiting on Us**.
- Responsive layouts adapt navigation, cards, filters, and pipeline columns for desktop, tablet, and mobile screens.
- No payment, scheduling, or other unsupported actions are presented as functional controls.

## Design system

Design tokens are defined in `src/styles/tokens.css`, with global layout and typography foundations in `src/styles/global.css`. The reusable UI components in `src/components/ui/` are:

- Button
- Input
- TableRow
- StatusTag
- Card
- Tabs
- EmptyState
- Alert

The Design System page showcases the token scales and component variants used across the workspace.

## Technology

- React 18 with JavaScript (ES modules)
- Vite 5
- React Router DOM 7
- Lucide React icons
- Custom CSS with shared variables and responsive styles
- Local JavaScript arrays and objects for mock business data

## Project structure

```text
src/
├── app/                 # App, shell, route table, and role permissions
├── components/
│   ├── navigation/      # Sidebar, mobile navigation, and top bar
│   └── ui/              # Reusable design system components and styles
├── data/                # Clients, projects, invoices, candidates, sales, and communications
├── pages/               # Dashboard, module pages, Client Overview, and Design System
├── styles/              # Global CSS tokens and layout foundation
└── main.jsx             # Vite client entry point
```

## Run locally

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal. To create a production build:

```bash
npm run build
```

## AI assistance disclosure

OpenAI Codex was used to support implementation, debugging, and development work. The project was reviewed manually, and the production build was run to check the application compiles. The application remains a frontend prototype backed by local mock data.
