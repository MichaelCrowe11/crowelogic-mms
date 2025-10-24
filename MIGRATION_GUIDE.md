# Authentication Migration Guide

## Overview
The application now uses **Clerk** for authentication and **Supabase** for database operations only.

## Changes Made

### 1. Authentication Provider
- **Before**: Supabase Auth
- **After**: Clerk Auth

### 2. Sign In/Sign Up Pages
- **Old**: `/auth/login` and `/auth/sign-up` (custom pages)
- **New**: `/sign-in` and `/sign-up` (Clerk components)

### 3. User ID Source
- **Before**: `supabase.auth.getUser()` returns Supabase user ID
- **After**: `auth()` from Clerk returns Clerk user ID

## Database Migration Required

All database tables use `user_id` which currently expects Supabase UUIDs. You have two options:

### Option A: Keep Existing Data (Recommended for Production)
1. Add a `clerk_user_id` column to all tables
2. Create a mapping table between Clerk and Supabase user IDs
3. Update queries to use Clerk user ID

### Option B: Fresh Start (Recommended for Development)
1. Drop all user data
2. Update RLS policies to use Clerk user IDs
3. Re-run initialization for new users

## Files to Update

### Pages Using Supabase Auth (Need Updates)
All files in `app/dashboard/**/*.tsx` that call:
- `supabase.auth.getUser()`
- `createClient()` for auth purposes

### Recommended Pattern
\`\`\`typescript
// Before
const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()

// After
import { requireAuth } from "@/lib/auth-helpers"
const userId = await requireAuth()

// For database operations, still use Supabase
import { createClient } from "@/lib/supabase/server"
const supabase = await createClient()
const { data } = await supabase
  .from("table")
  .select()
  .eq("user_id", userId)
\`\`\`

## Next Steps

1. **Update all dashboard pages** to use Clerk auth helper
2. **Remove old auth pages** (`/app/auth/*`)
3. **Update database queries** to use Clerk user IDs
4. **Test the initialization flow** with new Clerk users
5. **Update RLS policies** if needed

## Testing Checklist

- [ ] Sign up with Clerk works
- [ ] Sign in with Clerk works
- [ ] Dashboard redirects work
- [ ] User initialization creates data
- [ ] Database queries use correct user ID
- [ ] Feature gating works with Clerk orgs
- [ ] Sign out works
\`\`\`
