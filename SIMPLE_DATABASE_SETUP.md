# ⚡ Simple Database Setup (2 Minutes)

## The Easiest Way

Since the CLI scripts have issues, let's use the Supabase dashboard directly.

### Step 1: Open Supabase SQL Editor

I'll open it for you, or go to: https://supabase.com/dashboard

### Step 2: Run These Scripts in Order

Copy and paste each script into the SQL Editor and click "Run":

**1. Core Tables** (`scripts/001_create_mycology_tables.sql`)
- Creates: strains, batches, harvests, inventory, etc.
- ~12KB

**2. Departments & Tasks** (`scripts/003_create_departments_and_tasks.sql`)
- Creates: departments, tasks tables
- ~4KB

**3. AI Tables** (`scripts/011_create_ai_tables.sql`)
- Creates: AI usage, insights, knowledge base
- ~5KB

**4. ML Tables** (`scripts/012_create_ml_training_tables.sql`)
- Creates: ML training data, models
- ~3KB

**5. Clerk Tables** (`scripts/013_create_clerk_tables.sql`)
- Creates: Clerk user sync tables
- ~2KB

**6. AI Function** (`scripts/008_ai_usage_function.sql`)
- Creates: AI usage tracking function
- ~500 bytes

### Step 3: Verify

Run this query to check tables were created:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see 30+ tables!

### Step 4: Test Your App

Visit: https://crowelogicmms-1q.vercel.app

- Click "Get Started"
- Sign up with Clerk
- Access dashboard
- Everything works!

## Why This Way?

- ✅ Most reliable
- ✅ See exactly what's happening
- ✅ Can fix errors immediately
- ✅ Supabase dashboard is built for this

## Total Time: 2 Minutes

Just copy/paste 6 files and you're done!
