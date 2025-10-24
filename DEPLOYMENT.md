# Crowe Logic MMS - Deployment Guide

## Pre-Deployment Checklist

### 1. Authentication Setup (Clerk)
- [x] Clerk integration installed
- [ ] Configure Clerk dashboard (https://dashboard.clerk.com)
  - Add application domain
  - Enable email/password authentication
  - Configure appearance (gold/black theme already in code)
- [ ] Set environment variables in Vercel:
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  - `CLERK_SECRET_KEY`

### 2. Database Setup (Supabase)
- [x] Supabase project created
- [ ] Run SQL migrations in order:
  1. `scripts/001_create_mycology_tables.sql`
  2. `scripts/002_seed_initial_data.sql`
  3. `scripts/003_create_departments_and_tasks.sql`
  4. `scripts/003_setup_user_roles.sql`
  5. `scripts/004_update_rls_for_roles.sql`
  6. `scripts/008_ai_usage_function.sql`
  7. `scripts/011_create_ai_tables.sql`
  8. `scripts/012_create_ml_training_tables.sql`
- [ ] Verify RLS policies are active
- [ ] Set environment variables in Vercel (already configured)

### 3. Stripe Setup
- [ ] Create Stripe products with metadata:
  \`\`\`
  Product: Crowe Logic Starter
  Metadata:
    - lots_core: "true"
    - inventory_basic: "true"
    - seats_2: "true"
    - ai_assistant_basic: "true"
    - ai_models_tier1: "true"
    - ai_requests_1000: "true"
    - knowledge_base_view: "true"
    - sops_basic: "true"
    - reports_basic: "true"
    - support_email: "true"
  \`\`\`
- [ ] Configure webhook endpoint: `https://your-domain.com/api/webhooks/stripe`
- [ ] Set `STRIPE_WEBHOOK_SECRET` in Vercel
- [ ] Test webhook with Stripe CLI

### 4. AI Integrations
- [x] xAI (Grok) - `XAI_API_KEY` configured
- [x] Groq - `GROQ_API_KEY` configured
- [x] DeepInfra - `DEEPINFRA_API_KEY` configured
- [x] fal - `FAL_KEY` configured

### 5. File Storage
- [x] Vercel Blob - `BLOB_READ_WRITE_TOKEN` configured

### 6. Feature Gating
- [ ] Configure features in Clerk dashboard under "Organizations"
- [ ] Add entitlements to organization metadata
- [ ] Test feature gates on each page

## Deployment Steps

### Step 1: Push to GitHub
\`\`\`bash
git add .
git commit -m "Production ready deployment"
git push origin main
\`\`\`

### Step 2: Deploy to Vercel
1. Connect GitHub repository to Vercel
2. Configure environment variables (see below)
3. Deploy

### Step 3: Post-Deployment
1. Run database migrations in Supabase SQL Editor
2. Test authentication flow
3. Create test organization in Clerk
4. Add test entitlements
5. Verify all features work
6. Test Stripe checkout flow
7. Verify webhook receives events

## Environment Variables

### Required for Production
\`\`\`
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...

# Supabase (already configured)
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AI Providers (already configured)
XAI_API_KEY=xai-...
GROQ_API_KEY=gsk_...
DEEPINFRA_API_KEY=...
FAL_KEY=...

# Vercel Blob (already configured)
BLOB_READ_WRITE_TOKEN=vercel_blob_...

# App URL
NEXT_PUBLIC_APP_URL=https://your-domain.com
\`\`\`

## Testing Checklist

### Authentication
- [ ] Sign up new user
- [ ] Sign in existing user
- [ ] Sign out
- [ ] Password reset
- [ ] Organization creation
- [ ] Organization switching

### Feature Gating
- [ ] Starter plan features accessible
- [ ] Premium features blocked
- [ ] Upgrade prompts shown
- [ ] Seat limits enforced

### AI Features
- [ ] Chat with assistant works
- [ ] Model selection works
- [ ] Knowledge base search works
- [ ] Document upload works
- [ ] Contamination detection works
- [ ] Yield prediction works
- [ ] SOP generation works

### Database
- [ ] Create batch
- [ ] Update inventory
- [ ] Add strain
- [ ] Create SOP
- [ ] View departments
- [ ] Track environment

### Payments
- [ ] Checkout flow works
- [ ] Webhook receives events
- [ ] Entitlements provisioned
- [ ] Features unlocked

## Troubleshooting

### Authentication Issues
- Verify Clerk keys are correct
- Check Clerk dashboard for errors
- Ensure domain is added to Clerk

### Database Issues
- Check RLS policies
- Verify service role key
- Check Supabase logs

### Stripe Issues
- Verify webhook secret
- Check Stripe dashboard logs
- Test with Stripe CLI

### AI Issues
- Verify API keys
- Check rate limits
- Review error logs

## Support
For issues, contact: support@crowelogic.com
