# 📊 Database Setup - Manual Guide

## Quick Setup (2 Minutes)

Your SQL script is ready at: `scripts/COMPLETE_SETUP.sql`

### Option 1: Supabase Dashboard (Easiest) ✅

1. **Open Supabase SQL Editor**:
   ```
   https://supabase.com/dashboard/project/kwhcekkrlnstklopawsh/sql
   ```

2. **Copy the SQL**:
   - Open `scripts/COMPLETE_SETUP.sql` in your editor
   - Select all (Ctrl+A)
   - Copy (Ctrl+C)

3. **Paste and Run**:
   - Paste into the SQL Editor
   - Click "Run" button
   - Wait ~10 seconds

4. **Verify**:
   - Check "Table Editor" tab
   - You should see 25+ new tables

---

### Option 2: Use temp_setup.sql (Quick Copy) ✅

I've created a ready-to-copy file:

1. **Open the file**:
   ```powershell
   notepad temp_setup.sql
   ```

2. **Copy all content** (Ctrl+A, Ctrl+C)

3. **Paste in Supabase**:
   - Go to: https://supabase.com/dashboard/project/kwhcekkrlnstklopawsh/sql
   - Paste and click "Run"

---

### Option 3: Supabase CLI (Advanced) 🔧

If you have Supabase CLI installed:

```powershell
# Install via Scoop (if not installed)
scoop bucket add supabase https://github.com/supabase/scoop-bucket
scoop install supabase

# Link to your project
supabase link --project-ref kwhcekkrlnstklopawsh

# Run migrations
supabase db push
```

---

## What Gets Created

### Core Tables (10)
- `grow_rooms` - Facility rooms
- `strains` - Mushroom strains
- `cultivation_batches` - Active batches
- `harvest_logs` - Harvest records
- `inventory_items` - Supplies tracking
- `environmental_readings` - Temp/humidity logs
- `quality_checks` - QC records
- `sops` - Standard procedures
- `departments` - Team organization
- `tasks` - Task management

### Food Safety (1)
- `food_safety_plans` - HACCP plans

### AI & ML (7)
- `subscriptions` - User tiers
- `ai_usage` - AI query tracking
- `ai_insights` - AI recommendations
- `knowledge_base` - Help articles
- `documents` - File storage
- `ml_training_data` - Training datasets
- `ml_models` - Trained models
- `model_performance` - Model metrics
- `kaggle_datasets` - Kaggle integration

### Authentication (2)
- `clerk_users` - User profiles
- `clerk_organizations` - Organizations

### Features
- ✅ Row-level security (RLS) enabled
- ✅ Indexes for performance
- ✅ Foreign key relationships
- ✅ Check constraints
- ✅ Default values
- ✅ Timestamps

---

## Verification

After running the SQL, verify in Supabase:

1. **Table Editor**:
   - Should see 25+ tables
   - Click on any table to see structure

2. **SQL Editor**:
   ```sql
   SELECT table_name 
   FROM information_schema.tables 
   WHERE table_schema = 'public'
   ORDER BY table_name;
   ```
   Should return 25+ rows

3. **Test Insert**:
   ```sql
   INSERT INTO strains (user_id, code, name, species)
   VALUES ('test-user', 'TEST-001', 'Test Strain', 'Oyster')
   RETURNING *;
   ```
   Should succeed

---

## Troubleshooting

### "Permission denied"
- Make sure you're logged into Supabase
- Use the service role key (not anon key)

### "Table already exists"
- The script uses `CREATE TABLE IF NOT EXISTS`
- Safe to run multiple times
- Will skip existing tables

### "Syntax error"
- Make sure you copied the entire SQL file
- Check for any truncation
- Try copying from `temp_setup.sql`

---

## After Setup

Once tables are created:

1. **Test the app**:
   ```
   https://crowelogicmms-1q.vercel.app
   ```

2. **Sign up** with Clerk

3. **Access dashboard**:
   - Create your first strain
   - Start a cultivation batch
   - Use the facility designer

4. **Verify data persistence**:
   - Create a record
   - Refresh the page
   - Record should still be there

---

## Quick Links

- **Supabase Dashboard**: https://supabase.com/dashboard/project/kwhcekkrlnstklopawsh
- **SQL Editor**: https://supabase.com/dashboard/project/kwhcekkrlnstklopawsh/sql
- **Table Editor**: https://supabase.com/dashboard/project/kwhcekkrlnstklopawsh/editor
- **Your App**: https://crowelogicmms-1q.vercel.app

---

## Need Help?

The SQL file is at: `scripts/COMPLETE_SETUP.sql`  
Ready-to-copy version: `temp_setup.sql`

Just copy, paste, and run in the Supabase SQL Editor!
