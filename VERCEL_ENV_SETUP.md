# Vercel Environment Variables Setup

## Error: MIDDLEWARE_INVOCATION_FAILED

This means Clerk environment variables are missing in Vercel.

## Quick Fix (5 minutes)

### Step 1: Open Vercel Dashboard
Go to: https://vercel.com/michael-9927s-projects/crowelogicmms-1q/settings/environment-variables

### Step 2: Add These Variables

**CRITICAL - Required for deployment:**

```
Name: NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
Value: pk_test_... (from Clerk dashboard)
Environments: ✓ Production ✓ Preview ✓ Development

Name: CLERK_SECRET_KEY
Value: sk_test_... (from Clerk dashboard)
Environments: ✓ Production ✓ Preview ✓ Development

Name: NEXT_PUBLIC_CLERK_SIGN_IN_URL
Value: /sign-in
Environments: ✓ Production ✓ Preview ✓ Development

Name: NEXT_PUBLIC_CLERK_SIGN_UP_URL
Value: /sign-up
Environments: ✓ Production ✓ Preview ✓ Development

Name: NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL
Value: /dashboard
Environments: ✓ Production ✓ Preview ✓ Development

Name: NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL
Value: /dashboard
Environments: ✓ Production ✓ Preview ✓ Development
```

**Also Required - Supabase:**

```
Name: NEXT_PUBLIC_SUPABASE_URL
Value: https://your-project.supabase.co
Environments: ✓ Production ✓ Preview ✓ Development

Name: NEXT_PUBLIC_SUPABASE_ANON_KEY
Value: eyJ... (from Supabase)
Environments: ✓ Production ✓ Preview ✓ Development

Name: SUPABASE_SERVICE_ROLE_KEY
Value: eyJ... (from Supabase)
Environments: ✓ Production ✓ Preview ✓ Development
```

**Optional - AI Features:**

```
Name: OPENAI_API_KEY
Value: sk-... (from OpenAI)
Environments: ✓ Production ✓ Preview ✓ Development

Name: ANTHROPIC_API_KEY
Value: sk-ant-... (from Anthropic)
Environments: ✓ Production ✓ Preview ✓ Development
```

### Step 3: Get Your Keys

**Clerk Keys:**
1. Go to: https://dashboard.clerk.com/last-active?path=api-keys
2. Copy "Publishable key" → Use for NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
3. Copy "Secret key" → Use for CLERK_SECRET_KEY

**Supabase Keys:**
1. Go to: https://supabase.com/dashboard/project/_/settings/api
2. Copy "Project URL" → Use for NEXT_PUBLIC_SUPABASE_URL
3. Copy "anon public" → Use for NEXT_PUBLIC_SUPABASE_ANON_KEY
4. Copy "service_role" → Use for SUPABASE_SERVICE_ROLE_KEY

### Step 4: Redeploy

After adding all variables:
1. Go to: https://vercel.com/michael-9927s-projects/crowelogicmms-1q
2. Click "Deployments" tab
3. Click "..." on latest deployment
4. Click "Redeploy"

OR run: `npx vercel --prod`

## Verify Variables Are Set

After adding, run:
```bash
npx vercel env ls production
```

You should see all your variables listed.

## Common Issues

### "No environment variables found"
- Make sure you clicked "Save" for each variable
- Make sure you selected all 3 environments (Production, Preview, Development)
- Try refreshing the Vercel dashboard

### "Still getting 500 error"
- Wait 30 seconds after adding variables
- Redeploy the project
- Check deployment logs for specific error

### "Can't find my keys"
- Clerk: https://dashboard.clerk.com
- Supabase: https://supabase.com/dashboard
- OpenAI: https://platform.openai.com/api-keys
- Anthropic: https://console.anthropic.com/settings/keys

## After Adding Variables

Your app will work! You'll be able to:
- ✅ Visit the landing page
- ✅ Sign up with Clerk
- ✅ Access dashboard
- ✅ Use all features

The middleware error will be gone once Clerk keys are set.
