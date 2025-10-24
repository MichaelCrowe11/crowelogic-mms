# Setup Vercel Environment Variables

## Quick Setup via Vercel Dashboard (Recommended)

1. Go to https://vercel.com/michael-9927s-projects/crowelogicmms-1q/settings/environment-variables

2. Add these environment variables for **Production, Preview, and Development**:

### Required - Clerk (Authentication)
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### Required - Supabase (Database)
```
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### Required - AI Providers
```
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

### Optional - Additional AI
```
XAI_API_KEY=xai-...
FAL_KEY=...
```

### Optional - Stripe (Payments)
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## After Adding Variables

1. Click "Save" for each variable
2. Redeploy your project:
   - Go to Deployments tab
   - Click "..." on latest deployment
   - Click "Redeploy"

OR run: `npx vercel --prod`

## Get Your Keys

- **Clerk**: https://dashboard.clerk.com/last-active?path=api-keys
- **Supabase**: https://supabase.com/dashboard/project/_/settings/api
- **OpenAI**: https://platform.openai.com/api-keys
- **Anthropic**: https://console.anthropic.com/settings/keys
- **Stripe**: https://dashboard.stripe.com/apikeys

## Verify Setup

After deployment, check:
```bash
npx vercel env ls
```

You should see all your environment variables listed.
