# Clerk Webhook Setup for Crowe Logic, Inc

## Quick Setup Guide

You're currently looking at the Clerk Webhooks configuration screen. Here's what to enter:

### 1. Endpoint URL
\`\`\`
https://your-vercel-domain.vercel.app/api/webhooks/clerk
\`\`\`
Replace `your-vercel-domain` with your actual Vercel deployment URL.

### 2. Subscribe to Events
Select these events from the Event Catalog:

**User Events:**
- ✅ `user.created` - When a new user signs up
- ✅ `user.updated` - When user profile is updated
- ✅ `user.deleted` - When a user is deleted

**Organization Events:**
- ✅ `organization.created` - When a new organization is created
- ✅ `organization.updated` - When organization details change

**Membership Events:**
- ✅ `organizationMembership.created` - When a user joins an organization
- ✅ `organizationMembership.updated` - When membership role changes

### 3. Get the Signing Secret

After clicking "Create", Clerk will show you a **Signing Secret** that looks like:
\`\`\`
whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
\`\`\`

### 4. Add to Vercel Environment Variables

1. Go to your Vercel project
2. Settings → Environment Variables
3. Add new variable:
   - **Name:** `CLERK_WEBHOOK_SECRET`
   - **Value:** `whsec_...` (paste the signing secret from Clerk)
   - **Environments:** Production, Preview, Development

4. Redeploy your application for the changes to take effect

## What This Webhook Does

The webhook automatically syncs Clerk data to your Supabase database:

- **User Profiles** - Creates user records in `user_profiles` table
- **Organizations** - Tracks organizations in `organizations` table  
- **Memberships** - Records who belongs to which organization in `organization_members` table

This enables:
- Analytics on user growth
- Organization-level reporting
- Audit trails for compliance
- Custom business logic based on user/org data

## Optional Setup

The webhook is **optional** - your app will work without it. User data will be initialized on first login instead of immediately on signup. However, the webhook provides:

- Real-time data sync
- Better analytics
- Audit trail for compliance
- Organization tracking

## Testing

After setup, you can test the webhook:

1. Create a test user in Clerk
2. Check Supabase `user_profiles` table - should see new record
3. Check Vercel logs for webhook events
4. Look for `[v0] Clerk webhook event:` messages

## Troubleshooting

**Webhook failing?**
- Verify the signing secret is correct
- Check Vercel logs for error messages
- Ensure Supabase tables exist (run script 013)
- Verify endpoint URL is correct (no trailing slash)

**Not seeing data in Supabase?**
- Run `scripts/013_create_clerk_tables.sql` in Supabase
- Check RLS policies allow service role access
- Verify `SUPABASE_SERVICE_ROLE_KEY` is set in Vercel
