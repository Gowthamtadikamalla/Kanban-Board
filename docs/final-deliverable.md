# TaskFlow — Final Deliverable

## Solution Overview

TaskFlow is a Kanban-style task board web application built with **Next.js 16**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Supabase**. It provides a polished, production-quality interface for task management with drag-and-drop support, anonymous guest authentication, and comprehensive advanced features.

The design is inspired by professional tools like Linear and Asana, with clean typography, cohesive color palette, smooth interactions, and thoughtful empty/loading/error states.

## Design Decisions

1. **Direct Supabase Access** — No separate backend. The frontend communicates directly with Supabase, protected by Row Level Security (RLS).
2. **Anonymous Auth** — Uses `signInAnonymously()` to create a session automatically on first visit. Each user only sees their own data.
3. **Optimistic UI** — Drag-and-drop updates the UI immediately, then syncs to the database. Failed updates are reverted.
4. **shadcn/ui + Tailwind** — Consistent, accessible UI primitives with Tailwind for custom styling.
5. **@dnd-kit** — Accessible, performant drag-and-drop library that works well with React's rendering model.
6. **Custom hooks** — Data access is abstracted into reusable hooks (`useTasks`, `useComments`, `useLabels`, `useTeam`, `useActivity`).

## Links

- **GitHub Repository**: `<INSERT_GITHUB_REPO_URL>`
- **Live Frontend**: `<INSERT_LIVE_URL>`

## Database Schema

The database consists of **6 tables** with full Row Level Security:

| Table | Description |
|-------|-------------|
| `tasks` | Core task data: title, description, status, priority, due_date, assignee_id, position |
| `team_members` | Team member profiles: name, avatar color |
| `comments` | Task comments with chronological ordering |
| `labels` | Custom labels with colors for task categorization |
| `task_labels` | Many-to-many join table between tasks and labels |
| `activity_logs` | Change history with action type and metadata |

Full SQL schema: `supabase/sql/schema.sql`
RLS policies: `supabase/sql/rls_policies.sql`

### Key Constraints
- `status` must be one of: `todo`, `in_progress`, `in_review`, `done`
- `priority` must be one of: `low`, `normal`, `high`
- All tables use `auth.uid()` based RLS policies
- Foreign keys with `ON DELETE CASCADE` for referential integrity
- Auto-updating `updated_at` trigger on tasks

## Setup Instructions

### Local Development
1. Clone the repository
2. Run `npm install`
3. Create a Supabase project and run the SQL schema files
4. Enable Anonymous Auth in Supabase settings
5. Copy `.env.example` to `.env.local` and fill in your Supabase credentials
6. Run `npm run dev`

### Deployment
1. Push to GitHub
2. Import into Vercel
3. Set environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy

## Advanced Features Implemented

All 7 advanced features are implemented:

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Task Detail Drawer** | Side panel for viewing/editing task details including title, description, status, priority, due date, assignee, and labels |
| 2 | **Comments** | Chronological comments with timestamps. Stored in separate `comments` table. Cmd+Enter shortcut to submit. |
| 3 | **Activity Log** | Timeline of changes inside the task detail. Tracks: creation, status changes, edits, comments, label updates. Human-readable formatting. |
| 4 | **Labels/Tags** | Custom labels with color picker (10 colors). Assign multiple labels to tasks. Filter board by label. |
| 5 | **Search & Filtering** | Real-time search by title. Collapsible filter panel for priority, assignee, and label. Clear all filters button. |
| 6 | **Due Date Indicators** | Visual badges on cards: Overdue (red), Due today (amber), Due soon (amber, within 3 days), Future date (neutral). |
| 7 | **Board Summary Stats** | Header shows total tasks, completed count, and overdue count with color-coded indicators. |
| 8 | **Team Members** | Add members with auto-generated avatar colors. Assign single member to tasks. Avatar initials shown on cards. |

## Tradeoffs

- **No real-time sync** — Chose refetch over Supabase Realtime for simplicity. Would enable real-time for multi-user scenarios.
- **Anonymous auth only** — No email/password flow. Meets the assessment requirement for guest accounts.
- **Client-side rendering** — Board requires browser APIs (DnD, auth). Server components would add complexity without benefit here.
- **No position reordering within columns** — Cards are positioned by creation order within each column. Full reordering would need more complex position management.

## What I'd Improve with More Time

- **Real-time collaboration** via Supabase Realtime subscriptions
- **Keyboard shortcuts** for task creation, navigation, and status changes
- **Dark mode** toggle with system preference detection
- **View switching** — List view, calendar view, table view
- **File attachments** on tasks
- **Subtasks** with progress tracking
- **Board customization** — Custom columns, board backgrounds
- **Performance** — Virtual scrolling for 100+ tasks, React.memo optimization
- **E2E tests** with Playwright
- **PWA support** for mobile usage
