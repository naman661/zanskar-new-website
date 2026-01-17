# Zanskar Hostel Website - System Design Specification

A comprehensive role-based hostel website with event management, approval workflows, and modular architecture.

---

## 1. Tech Stack Recommendations

### Backend
| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Runtime** | Node.js (v20 LTS) | Async event-driven, large ecosystem |
| **Framework** | Express.js or Fastify | Lightweight, middleware support |
| **Database** | PostgreSQL | Relational integrity, JSONB support |
| **ORM** | Prisma | Type-safe queries, migrations |
| **Auth** | JWT + bcrypt | Stateless, scalable authentication |
| **Validation** | Zod | Runtime schema validation |

### Frontend
| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Framework** | Next.js 14+ (App Router) | SSR, file-based routing, React |
| **Styling** | Tailwind CSS | Utility-first, rapid development |
| **State** | React Query (TanStack) | Server state management |
| **Forms** | React Hook Form + Zod | Type-safe form handling |

### DevOps
| Layer | Technology |
|-------|------------|
| **Containerization** | Docker + Docker Compose |
| **CI/CD** | GitHub Actions |
| **Hosting** | Vercel (Frontend) + Railway/Render (Backend) |

---

## 2. Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ EVENT : creates
    USER ||--o{ APPROVAL : approves
    USER ||--o{ AUDIT_LOG : generates
    EVENT ||--o{ APPROVAL : requires
    EVENT ||--o{ RESULT : has
    EVENT ||--o{ AUDIT_LOG : tracked_by
    ROLE ||--o{ USER : assigned_to
    CATEGORY ||--o{ EVENT : categorizes

    USER {
        uuid id PK
        string email UK
        string password_hash
        string name
        enum role
        enum category
        timestamp created_at
        timestamp updated_at
    }

    ROLE {
        uuid id PK
        string name UK
        jsonb permissions
    }

    CATEGORY {
        uuid id PK
        string name UK
        string slug UK
        string description
    }

    EVENT {
        uuid id PK
        uuid category_id FK
        uuid created_by FK
        string title
        text description
        date event_date
        time start_time
        time end_time
        string venue
        enum status
        boolean is_approved
        timestamp created_at
        timestamp updated_at
    }

    RESULT {
        uuid id PK
        uuid event_id FK
        uuid created_by FK
        integer position
        string participant_name
        string achievement
        text remarks
        boolean is_approved
        timestamp created_at
    }

    APPROVAL {
        uuid id PK
        uuid event_id FK
        uuid result_id FK
        uuid approver_id FK
        enum entity_type
        enum action
        text remarks
        timestamp created_at
    }

    AUDIT_LOG {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        enum action
        jsonb old_values
        jsonb new_values
        string ip_address
        timestamp created_at
    }
```

### SQL Schema

```sql
-- Enums
CREATE TYPE user_role AS ENUM ('rep', 'secretary', 'house_secretary', 'warden', 'admin');
CREATE TYPE event_category AS ENUM ('cultural', 'sports', 'technical');
CREATE TYPE event_status AS ENUM ('upcoming', 'ongoing', 'completed', 'cancelled');
CREATE TYPE approval_action AS ENUM ('approved', 'rejected', 'pending');
CREATE TYPE audit_action AS ENUM ('create', 'update', 'delete', 'approve', 'reject');
CREATE TYPE entity_type AS ENUM ('event', 'result');

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role user_role NOT NULL,
    category event_category, -- NULL for house_secretary/warden
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Categories Table (Cultural, Sports, Technical)
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Events Table
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES categories(id) ON DELETE RESTRICT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    venue VARCHAR(200),
    status event_status DEFAULT 'upcoming',
    is_approved BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Results Table
CREATE TABLE results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    position INTEGER NOT NULL,
    participant_name VARCHAR(200) NOT NULL,
    achievement VARCHAR(200),
    remarks TEXT,
    is_approved BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Approvals Table (Approval History)
CREATE TABLE approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    result_id UUID REFERENCES results(id) ON DELETE CASCADE,
    approver_id UUID REFERENCES users(id) ON DELETE SET NULL,
    entity_type entity_type NOT NULL,
    action approval_action NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    
    CONSTRAINT check_entity CHECK (
        (event_id IS NOT NULL AND result_id IS NULL) OR
        (event_id IS NULL AND result_id IS NOT NULL)
    )
);

-- Audit Logs Table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    action audit_action NOT NULL,
    entity_type entity_type NOT NULL,
    entity_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for Performance
CREATE INDEX idx_events_category ON events(category_id);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_events_approved ON events(is_approved);
CREATE INDEX idx_results_event ON results(event_id);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_event ON audit_logs(event_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
```

---

## 3. Role-Based Access Control (RBAC)

### Role Hierarchy & Permissions Matrix

```mermaid
flowchart TD
    subgraph "Role Hierarchy"
        W[Warden] --> HS[House Secretary]
        HS --> S[Secretary]
        S --> R[Rep]
        P[Public User]
    end
```

| Permission | Public | Rep | Secretary | House Secretary | Warden |
|------------|--------|-----|-----------|-----------------|--------|
| View approved events | ✅ | ✅ | ✅ | ✅ | ✅ |
| View pending events | ❌ | Own | Category | All | All |
| Create events | ❌ | ✅ | ✅ | ❌ | ❌ |
| Edit events | ❌ | Own | Category | ❌ | ❌ |
| Delete events | ❌ | ❌ | Category | ❌ | All |
| Add results | ❌ | ✅ | ✅ | ❌ | ❌ |
| Approve events | ❌ | ❌ | Category | All | All |
| Approve results | ❌ | ❌ | Category | All | All |
| View audit logs | ❌ | ❌ | Category | All | All |
| Manage users | ❌ | ❌ | ❌ | ❌ | ✅ |

### Permission JSON Structure

```json
{
  "rep": {
    "events": ["create", "read:own", "update:own"],
    "results": ["create", "read:own"],
    "approvals": []
  },
  "secretary": {
    "events": ["create", "read:category", "update:category", "delete:category"],
    "results": ["create", "read:category", "update:category"],
    "approvals": ["approve:category", "reject:category"]
  },
  "house_secretary": {
    "events": ["read:all"],
    "results": ["read:all"],
    "approvals": ["approve:all", "reject:all", "read:all"]
  },
  "warden": {
    "events": ["read:all", "delete:all"],
    "results": ["read:all"],
    "approvals": ["approve:all", "reject:all", "read:all"],
    "users": ["create", "read", "update", "delete"]
  }
}
```

---

## 4. Approval Workflow

```mermaid
stateDiagram-v2
    [*] --> Draft: Rep/Secretary creates
    Draft --> PendingApproval: Submit for approval
    PendingApproval --> Approved: Secretary approves
    PendingApproval --> Rejected: Secretary rejects
    Rejected --> Draft: Edit and resubmit
    Approved --> Public: Visible to all users
    
    note right of PendingApproval
        House Secretary & Warden
        can also approve/reject
    end note
```

### Approval Flow Rules

1. **Event Creation**: Rep/Secretary creates event → Status: `pending`, not visible to public until approved
2. **Event Approval**: Secretary (same category), House Secretary, or Warden can approve
3. **Result Addition**: Rep/Secretary adds result → `is_approved: false`, same approval chain
4. **Audit Trail**: Every action logged with timestamp, old/new values as JSONB, IP and user agent captured

---

## 5. API Design

### Base URL Structure
```
/api/v1
├── /auth          # Authentication
├── /events        # Event CRUD
├── /results       # Results CRUD
├── /approvals     # Approval actions
├── /users         # User management
└── /audit         # Audit logs
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/login` | User login | ❌ |
| POST | `/auth/logout` | User logout | ✅ |
| GET | `/auth/me` | Get current user | ✅ |
| POST | `/auth/refresh` | Refresh token | ✅ |

### Events Endpoints

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | `/events` | List events (with filters) | Public |
| GET | `/events/:id` | Get event details | Public |
| POST | `/events` | Create event | Rep, Secretary |
| PATCH | `/events/:id` | Update event | Rep (own), Secretary |
| DELETE | `/events/:id` | Delete event | Secretary, Warden |
| GET | `/events/pending` | List pending approvals | Secretary+ |

#### Query Parameters for GET /events
```
?category=cultural|sports|technical
&status=upcoming|ongoing|completed
&approved=true|false
&from_date=2024-01-01
&to_date=2024-12-31
&page=1
&limit=20
```

### Results Endpoints

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | `/events/:eventId/results` | Get results for event | Public (approved only) |
| POST | `/events/:eventId/results` | Add result | Rep, Secretary |
| PATCH | `/results/:id` | Update result | Rep (own), Secretary |
| DELETE | `/results/:id` | Delete result | Secretary+ |

### Approvals Endpoints

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | `/approvals/pending` | List pending items | Secretary+ |
| GET | `/approvals/history` | Approval history | Secretary+ |
| POST | `/approvals/events/:id/approve` | Approve event | Secretary+ |
| POST | `/approvals/events/:id/reject` | Reject event | Secretary+ |
| POST | `/approvals/results/:id/approve` | Approve result | Secretary+ |
| POST | `/approvals/results/:id/reject` | Reject result | Secretary+ |

### Audit Endpoints

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | `/audit` | Get audit logs | House Secretary, Warden |
| GET | `/audit/events/:id` | Audit log for event | Secretary+ |

### Response Format

```json
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 150, "totalPages": 8 }
}
```

---

## 6. Frontend Page Structure

### Route Map

```
/
├── /                           # Home / Landing
├── /cultural                   # Cultural events (public)
├── /sports                     # Sports events (public)  
├── /technical                  # Technical events (public)
├── /mess                       # External link to Mess page
├── /alumni                     # Alumni page (placeholder)
├── /maintenance                # Maintenance page (placeholder)
│
├── /auth
│   ├── /login                  # Login page
│   └── /logout                 # Logout action
│
├── /dashboard                  # Protected routes
│   ├── /                       # Dashboard home (role-based)
│   ├── /events
│   │   ├── /                   # My events list
│   │   ├── /new                # Create event
│   │   └── /[id]/edit          # Edit event
│   ├── /results
│   │   └── /[eventId]/add      # Add results
│   ├── /approvals
│   │   ├── /pending            # Pending approvals
│   │   └── /history            # Approval history
│   ├── /audit                  # Audit logs (Warden/HS only)
│   └── /users                  # User management (Warden only)
```

### Component Architecture

```
src/
├── app/                        # Next.js App Router
│   ├── (public)/               # Public routes group
│   ├── (auth)/                 # Auth routes
│   └── (dashboard)/            # Protected routes
├── components/
│   ├── ui/                     # Button, Card, Modal, Table
│   ├── events/                 # EventCard, EventList, EventForm, EventFilters
│   ├── results/                # ResultsTable, ResultForm
│   ├── approvals/              # ApprovalCard, ApprovalActions
│   └── layout/                 # Header, Sidebar, Footer
├── lib/                        # api.ts, auth.ts, utils.ts
├── hooks/                      # useAuth, useEvents, useApprovals
└── types/                      # TypeScript types
```

### Shared Event Page Component

Cultural, Sports, and Technical use identical logic with a dynamic route:

```tsx
// app/(public)/[category]/page.tsx
type Props = { params: { category: 'cultural' | 'sports' | 'technical' } }

export default function CategoryEventsPage({ params }: Props) {
  return (
    <EventsPageLayout category={params.category}>
      <EventTabs>
        <Tab label="Upcoming" filter={{ status: 'upcoming' }} />
        <Tab label="Ongoing" filter={{ status: 'ongoing' }} />
        <Tab label="Past" filter={{ status: 'completed' }} />
      </EventTabs>
      <EventList category={params.category} />
    </EventsPageLayout>
  )
}
```

---

## 7. Backend Folder Structure

```
server/
├── src/
│   ├── config/                 # database.ts, auth.ts, env.ts
│   ├── middleware/             # auth, rbac, audit, error
│   ├── modules/
│   │   ├── auth/               # controller, service, routes, validation
│   │   ├── events/
│   │   ├── results/
│   │   ├── approvals/
│   │   ├── users/
│   │   └── audit/
│   ├── shared/                 # types, utils, constants
│   ├── prisma/                 # schema.prisma, migrations
│   └── app.ts
├── tests/
├── package.json
└── tsconfig.json
```

---

## 8. Security Considerations

| Concern | Mitigation |
|---------|------------|
| **Authentication** | JWT with short expiry (15min) + refresh tokens |
| **Password** | bcrypt with salt rounds ≥ 12 |
| **CSRF** | SameSite cookies + CSRF tokens |
| **XSS** | Content Security Policy headers |
| **SQL Injection** | Prisma parameterized queries |
| **Rate Limiting** | Express rate-limit (100 req/15min) |
| **Input Validation** | Zod schemas on all endpoints |

---

## Summary

This design provides:

- ✅ **Unified backend** for Cultural/Sports/Technical (category parameter only differs)
- ✅ **Complete RBAC** with granular permissions
- ✅ **Full approval workflow** with audit trail
- ✅ **Modular architecture** ready for Maintenance expansion
- ✅ **Placeholder pages** for Alumni and Maintenance
- ✅ **External link** for Mess page
- ✅ **Scalable tech stack** with modern tools
