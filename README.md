# TaskFlow — Kanban Task Board

A beautiful, production-quality Kanban-style task board built with Next.js, Supabase, and modern web technologies. Features drag-and-drop task management, anonymous guest authentication, and a full suite of advanced features including comments, activity logs, labels, search, and team management.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-Auth_&_DB-3ecf8e)

## Features

### Core
- **Kanban Board** — 4 columns: To Do, In Progress, In Review, Done
- **Drag & Drop** — Smooth drag-and-drop with @dnd-kit
- **Supabase Persistence** — All data persisted in PostgreSQL via Supabase
- **Anonymous Guest Auth** — Automatic sign-in, no email/password required
- **Row Level Security** — Users can only access their own data

### Advanced
- **Task Detail Drawer** — Side panel with full task editing
- **Comments** — Chronological comments with timestamps
- **Activity Log** — Timeline of task changes (status, edits, labels)
- **Labels/Tags** — Custom labels with color picker, filter by label
- **Search & Filtering** — Search by title, filter by priority/assignee/label
- **Due Date Indicators** — Overdue, due today, and due soon badges
- **Board Summary Stats** — Total, completed, and overdue task counts
- **Team Members** — Add members with auto-generated avatar colors, assign to tasks

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui |
| Drag & Drop | @dnd-kit/core + sortable |
| Database & Auth | Supabase (PostgreSQL + Auth) |
| Date Utilities | date-fns |
| Icons | lucide-react |
| Deployment | Vercel-ready |

## Architecture Decisions

- **Direct Supabase Access** — No separate backend API. The frontend calls Supabase directly using the public anon key, with RLS policies enforcing access control.
- **Anonymous Auth** — Supabase's `signInAnonymously()` creates a guest session on first visit. Tasks are tied to this session via `user_id`.
- **Optimistic Updates** — Drag-and-drop status changes update the UI immediately, then sync to the database. Failed updates are reverted.
- **Component Composition** — Modular components (`Board` → `Column` → `TaskCard`) with custom hooks for data access.
- **Type Safety** — All database entities have TypeScript interfaces and status/priority use string literal union types.

## Local Setup

### Prerequisites
- Node.js 18+
- npm
- A free [Supabase](https://supabase.com) account

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd kanban-board
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run:
   - `supabase/sql/schema.sql` — Creates all tables
   - `supabase/sql/rls_policies.sql` — Creates RLS policies
3. Go to **Authentication → Settings → Auth Providers** and enable **Anonymous Sign-ins**
4. Copy your project URL and anon key from **Settings → API**

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push to a GitHub repository
2. Import the repo in [vercel.com](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

## Database Schema

6 tables with full RLS:

| Table | Purpose |
|-------|---------|
| `tasks` | Core task data (title, status, priority, due_date, assignee) |
| `team_members` | Team member profiles (name, avatar color) |
| `comments` | Task comments with timestamps |
| `labels` | Custom labels with colors |
| `task_labels` | Many-to-many join table |
| `activity_logs` | Change history timeline |

Full SQL: [`supabase/sql/schema.sql`](./supabase/sql/schema.sql)
RLS Policies: [`supabase/sql/rls_policies.sql`](./supabase/sql/rls_policies.sql)

## Project Structure

```
kanban-board/
├── src/
│   ├── app/                    # Next.js pages
│   ├── components/
│   │   ├── board/              # Board, Column, TaskCard, Header
│   │   ├── tasks/              # TaskForm, TaskDetail, LabelManager
│   │   ├── team/               # TeamManager
│   │   ├── providers/          # AuthProvider
│   │   └── ui/                 # shadcn/ui primitives
│   └── lib/
│       ├── hooks/              # useTasks, useComments, useLabels, useTeam, useActivity
│       ├── supabase/           # Client configuration
│       ├── types/              # TypeScript interfaces
│       └── utils.ts            # Utility functions
├── supabase/sql/               # Schema & RLS SQL files
├── docs/                       # Deliverable documentation
└── public/
```

## Tradeoffs

- **No real-time subscriptions** — Chose polling/refetch over Supabase Realtime to keep complexity lower. Would add subscriptions for multi-user collaboration.
- **Anonymous auth only** — No email/password or social login. The assessment requires guest accounts.
- **No server components** — The entire board is client-rendered because it requires browser-only APIs (drag-and-drop, auth state). A hybrid approach would be better at scale.
- **Single-page app** — All features on one page. With more time, would add dedicated views for settings, analytics, etc.

## Future Improvements

- Real-time collaboration with Supabase Realtime subscriptions
- Email/password authentication + linking anonymous accounts
- Keyboard shortcuts for power users
- Board view customization (list view, calendar view)
- Dark mode toggle
- File attachments on tasks
- Task position ordering within columns
- Batch operations (multi-select, bulk move)
- Performance optimization with React.memo and virtual scrolling for large boards

## License

MIT
