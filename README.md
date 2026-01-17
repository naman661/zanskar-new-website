# Zanskar Hostel Website

A role-based hostel management system with event management, approval workflows, and modular architecture.

## Project Structure

```
zanskar design/
├── docs/                    # Documentation
│   ├── SYSTEM_DESIGN.md     # System design specification
│   └── database/
│       └── schema.sql       # PostgreSQL schema
├── server/                  # Backend (Express + Prisma)
│   ├── src/
│   │   ├── config/          # Database, env config
│   │   ├── middleware/      # Auth, RBAC, audit, error handling
│   │   ├── modules/         # Feature modules
│   │   │   ├── auth/        # Authentication
│   │   │   ├── events/      # Event CRUD
│   │   │   ├── results/     # Results CRUD
│   │   │   ├── approvals/   # Approval workflow
│   │   │   └── audit/       # Audit logs
│   │   └── shared/          # Types, constants, utils
│   └── prisma/              # Schema and migrations
└── web/                     # Frontend (Next.js)
    ├── src/
    │   ├── app/             # Next.js App Router pages
    │   ├── components/      # React components
    │   ├── lib/             # API client, auth, utils
    │   └── types/           # TypeScript types
    └── public/              # Static assets
```

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm or pnpm

### Backend Setup

```bash
cd server
cp .env.example .env
# Edit .env with your database URL and secrets

npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

### Frontend Setup

```bash
cd web
npm install
npm run dev
```

## Features

- **Role-Based Access Control (RBAC)**
  - Rep, Secretary, House Secretary, Warden roles
  - Category-based permissions for Cultural/Sports/Technical

- **Event Management**
  - Create, edit, delete events
  - Add results with positions
  - Filter by status and category

- **Approval Workflow**
  - Events and results require approval
  - Secretary+ can approve/reject
  - Full approval history

- **Audit Logging**
  - Track all user actions
  - Before/after values stored
  - IP and user agent logging

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Warden | warden@zanskar.edu | admin123 |
| Cultural Secretary | cultural.secretary@zanskar.edu | admin123 |
| Sports Secretary | sports.secretary@zanskar.edu | admin123 |
| Technical Secretary | technical.secretary@zanskar.edu | admin123 |

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| POST /api/v1/auth/login | User login |
| GET /api/v1/events | List events |
| POST /api/v1/events | Create event |
| GET /api/v1/approvals/pending | Pending items |
| POST /api/v1/approvals/events/:id/approve | Approve event |
| GET /api/v1/audit | Audit logs |

## Tech Stack

- **Backend**: Node.js, Express, Prisma, PostgreSQL, JWT
- **Frontend**: Next.js 14, React, Tailwind CSS, React Query
- **Validation**: Zod (shared between frontend/backend)
