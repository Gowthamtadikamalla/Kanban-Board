# Manual Deployment Guide

## Supabase Setup

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose an organization, name, password, and region
4. Wait for the project to be provisioned

### 2. Run the Database Schema
1. Go to **SQL Editor** in the left sidebar
2. Click "New Query"
3. Paste the contents of `supabase/sql/schema.sql` and click "Run"
4. Create another new query
5. Paste the contents of `supabase/sql/rls_policies.sql` and click "Run"
6. Verify tables were created by going to **Table Editor**

### 3. Enable Anonymous Authentication
1. Go to **Authentication** → **Settings** → **Auth Providers**
2. Find "Anonymous Sign-ins" and toggle it **ON**
3. Save

### 4. Get Your API Keys
1. Go to **Settings** → **API**
2. Copy:
   - **Project URL** (e.g., `https://abc123.supabase.co`)
   - **Project API key → anon / public** (the `anon` key)
3. **Never** use the `service_role` key in the frontend

## Vercel Deployment

### 1. Push Code to GitHub
```bash
git init
git add .
git commit -m "Initial commit: TaskFlow Kanban Board"
git remote add origin https://github.com/YOUR_USERNAME/kanban-board.git
git push -u origin main
```

### 2. Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click "Import Project"
3. Select your `kanban-board` repository
4. In **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key
5. Click "Deploy"
6. Wait for the build to complete
7. Copy the live URL for your final deliverable

### Security Reminders
- ✅ Only use the `anon` (public) key in the frontend
- ✅ RLS policies protect data at the database level
- ❌ Never commit `.env.local` or secrets to Git
- ❌ Never use the `service_role` key in client-side code
