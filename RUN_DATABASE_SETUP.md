# Run Database Setup via CLI

## Option 1: PowerShell Script (Recommended for Windows)

```powershell
.\setup-database.ps1
```

**What it does:**
- Loads environment variables from .env.local
- Reads MASTER_SETUP.sql
- Executes all SQL statements via Supabase REST API
- Shows progress for each statement
- Verifies completion

## Option 2: Node.js Script

```bash
node setup-database.js
```

**Requirements:**
- Node.js installed
- .env.local file with Supabase credentials

## Option 3: Direct SQL (Easiest)

If the scripts don't work, use Supabase dashboard:

1. Go to: https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor" in sidebar
4. Click "New Query"
5. Copy entire contents of `scripts/MASTER_SETUP.sql`
6. Paste into editor
7. Click "Run" (or Ctrl+Enter)
8. Wait for "Success. No rows returned"

## Troubleshooting

### "Missing Supabase credentials"
Run: `npx vercel env pull .env.local`

### "REST API error"
The Supabase REST API might not support direct SQL execution.
Use Option 3 (Supabase dashboard) instead.

### "Permission denied"
Make sure you're using the SERVICE_ROLE_KEY, not the ANON_KEY.

## After Running

Your database will have:
- ✅ 30+ tables created
- ✅ Indexes for performance
- ✅ RLS policies enabled
- ✅ Functions created
- ✅ Ready for production

Then visit: https://crowelogicmms-1q.vercel.app
