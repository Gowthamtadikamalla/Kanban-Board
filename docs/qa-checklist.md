# QA Checklist

## Core Requirements

| # | Requirement | Status | Notes |
|---|-------------|--------|-------|
| 1 | Kanban board with 4 columns (To Do, In Progress, In Review, Done) | ✅ | Columns render with status-specific colors |
| 2 | Users can view their task board | ✅ | Board loads tasks on mount |
| 3 | Users can create a new task | ✅ | Dialog with title, description, status, priority, due date, assignee, labels |
| 4 | Users can edit a task | ✅ | Both inline editing in detail drawer and full form |
| 5 | Users can drag tasks between columns | ✅ | @dnd-kit with smooth visual feedback |
| 6 | Status updates persist in Supabase | ✅ | Optimistic update with fallback on error |
| 7 | Loading states shown clearly | ✅ | Skeleton loaders in columns |
| 8 | Error states shown clearly | ✅ | Error banner with retry button |
| 9 | Empty states shown clearly | ✅ | Icon + message + "Add a task" link |
| 10 | Guest accounts via Supabase anonymous auth | ✅ | Auto sign-in on first visit |
| 11 | Tasks tied to guest session (user_id) | ✅ | user_id set from auth.uid() |
| 12 | RLS enabled on all tables | ✅ | 6 tables with full CRUD policies |
| 13 | Users only see their own data | ✅ | Enforced by RLS policies |

## Database Schema

| # | Requirement | Status | Notes |
|---|-------------|--------|-------|
| 1 | tasks table with id, title, status, user_id, created_at | ✅ | Plus description, priority, due_date, assignee_id, position, updated_at |
| 2 | Bonus: description field | ✅ | |
| 3 | Bonus: priority field | ✅ | low, normal, high with check constraint |
| 4 | Bonus: due_date field | ✅ | |
| 5 | Bonus: assignee_id field | ✅ | References team_members |
| 6 | comments table | ✅ | FK to tasks with CASCADE |
| 7 | labels table | ✅ | With color field |
| 8 | task_labels join table | ✅ | Composite primary key |
| 9 | activity_logs table | ✅ | With JSONB meta field |
| 10 | team_members table | ✅ | With avatar color |

## Advanced Features

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 1 | Task detail drawer/modal | ✅ | Side panel with inline editing |
| 2 | Comments | ✅ | Chronological, with timestamps, Cmd+Enter submit |
| 3 | Activity log | ✅ | Tracks create, status change, edit, comment, label changes |
| 4 | Labels/tags | ✅ | Create with color picker, assign multiple, filter by label |
| 5 | Search & filtering | ✅ | Title search + priority/assignee/label filters |
| 6 | Due date indicators | ✅ | Overdue, due today, due soon, future badges |
| 7 | Board summary stats | ✅ | Total, completed, overdue counts |
| 8 | Team members & assignees | ✅ | Add members, assign to tasks, avatar on cards |

## Design Quality

| # | Requirement | Status | Notes |
|---|-------------|--------|-------|
| 1 | Cohesive color palette | ✅ | Indigo/purple primary, slate neutrals |
| 2 | Typography system | ✅ | Inter font, consistent sizing |
| 3 | Smooth drag-and-drop | ✅ | @dnd-kit with drag overlay rotation |
| 4 | Thoughtful empty states | ✅ | Icons + descriptive text |
| 5 | Loading skeletons | ✅ | Card-shaped skeletons in columns |
| 6 | Error handling | ✅ | Banner with retry, auth error screen |
| 7 | Responsive layout | ✅ | Horizontal scroll on mobile |
| 8 | Premium card design | ✅ | Priority badges, due date, labels, assignee avatar |

## Security

| # | Requirement | Status | Notes |
|---|-------------|--------|-------|
| 1 | RLS enabled on every table | ✅ | 6 tables |
| 2 | auth.uid() based policies | ✅ | All CRUD operations restricted |
| 3 | No service_role key in frontend | ✅ | Only anon key used |
| 4 | No secrets committed | ✅ | .env.example only, .env.local gitignored |
| 5 | Check constraints on status/priority | ✅ | Enforced at DB level |

## Code Quality

| # | Requirement | Status | Notes |
|---|-------------|--------|-------|
| 1 | Clean TypeScript types | ✅ | All entities typed |
| 2 | No dead code | ✅ | All imports used |
| 3 | Sensible folder structure | ✅ | board/, tasks/, team/, providers/, hooks/, types/ |
| 4 | Build passes | ✅ | `npm run build` succeeds |
| 5 | Type checking passes | ✅ | No TypeScript errors |

## Deliverables

| # | File | Status | Notes |
|---|------|--------|-------|
| 1 | Full application source code | ✅ | |
| 2 | README.md | ✅ | Setup, architecture, features, deployment |
| 3 | .env.example | ✅ | |
| 4 | supabase/sql/schema.sql | ✅ | All 6 tables + indexes + triggers |
| 5 | supabase/sql/rls_policies.sql | ✅ | All CRUD policies |
| 6 | docs/final-deliverable.md | ✅ | Submission-ready document |
| 7 | docs/manual-deployment.md | ✅ | Supabase + Vercel steps |
| 8 | docs/qa-checklist.md | ✅ | This file |
