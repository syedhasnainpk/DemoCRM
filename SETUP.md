# TechKhwa PM — Supabase Setup

## 1. Create Supabase Project
Go to https://supabase.com → New Project → fill in name & password → Create.

## 2. Run the Schema
- Open your project → SQL Editor → New query
- Paste the contents of `supabase/schema.sql` → Run

## 3. Add Your Credentials
Edit `.env` in the project root:

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Find both values at: **Project Settings → API**
- Project URL → `VITE_SUPABASE_URL`
- `anon` `public` key → `VITE_SUPABASE_ANON_KEY`

## 4. Create Your First User
- Supabase dashboard → **Authentication → Users → Add user**
- Email: your email, Password: your password
- The trigger auto-creates your profile as `admin`

## 5. Run the App
```bash
npm run dev
```

Sign in with the email/password you just created. Your workspace is auto-created on first login.

## Done!
Everything is live — create spaces, folders, lists, tasks, log time, build automations.
