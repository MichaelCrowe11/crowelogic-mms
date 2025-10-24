# Crowe Logic, Inc - Production Clerk Authentication Setup

## Overview
This guide will help you configure Clerk authentication for **Crowe Logic, Inc** in production with feature gating, organization management, and Stripe integration.

---

## 1. Clerk Dashboard Setup

### Create Your Application
1. Go to [clerk.com](https://clerk.com) and sign in
2. Create a new application named **"Crowe Logic MMS"**
3. Select **Email** and **Password** as authentication methods
4. Enable **Organizations** feature

### Configure Application Settings

#### Branding
- **Application Name**: Crowe Logic MMS
- **Support Email**: support@crowelogic.com
- **Logo**: Upload Crowe Logic logo
- **Theme**: 
  - Primary Color: `#D4AF37` (Gold)
  - Background: `#0B0B0B` (Near Black)
  - Text: `#EDEDED` (Light Gray)

#### Paths
- **Sign In URL**: `/sign-in`
- **Sign Up URL**: `/sign-up`
- **After Sign In**: `/dashboard`
- **After Sign Up**: `/dashboard`

#### Organizations
- Enable **Organization Creation**
- Enable **Organization Switching**
- Set **Default Role**: `org:member`
- Enable **Personal Workspaces**: No (force organization usage)

---

## 2. Environment Variables

Add these to your Vercel project:

\`\`\`bash
# Clerk Keys (from Clerk Dashboard > API Keys)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...

# Clerk URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Webhook Secret (from Clerk Dashboard > Webhooks)
CLERK_WEBHOOK_SECRET=whsec_...
\`\`\`

---

## 3. Configure Roles & Permissions

### In Clerk Dashboard > Organizations > Roles

#### Admin Role
**Permissions:**
- `org:lots:create`
- `org:lots:read`
- `org:lots:update`
- `org:lots:delete`
- `org:inventory:read`
- `org:inventory:update`
- `org:inventory:delete`
- `org:members:invite`
- `org:members:remove`
- `org:locations:read`
- `org:locations:update`
- `org:rooms:read`
- `org:rooms:update`
- `org:sterilizers:read`
- `org:sterilizers:update`
- `org:schedule:read`
- `org:schedule:update`
- `org:analytics:read`
- `org:ai:use`

#### Member Role
**Permissions:**
- `org:lots:read`
- `org:lots:update`
- `org:inventory:read`
- `org:inventory:update`
- `org:locations:read`
- `org:rooms:read`
- `org:sterilizers:read`
- `org:schedule:read`
- `org:analytics:read`
- `org:ai:use`

---

## 4. Stripe Integration

### Create Products in Stripe

#### Starter Plan
- **Name**: Crowe Logic MMS - Starter
- **Price**: $99/month
- **Metadata** (important!):
  \`\`\`json
  {
    "plan": "starter",
    "features": "lots_core,inventory_basic,seats_2,locations_1,rooms_1,sterilizers_1,block_schedule_basic,analytics_basic,ai_assistant_lite,support_email"
  }
  \`\`\`

#### Professional Plan
- **Name**: Crowe Logic MMS - Professional
- **Price**: $299/month
- **Metadata**:
  \`\`\`json
  {
    "plan": "professional",
    "features": "lots_advanced,inventory_advanced,seats_10,locations_5,rooms_10,sterilizers_5,block_schedule_advanced,analytics_advanced,ai_assistant_pro,support_priority"
  }
  \`\`\`

### Configure Stripe Webhook

1. Go to Stripe Dashboard > Developers > Webhooks
2. Add endpoint: `https://your-domain.vercel.app/api/webhooks/stripe`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.deleted`
   - `customer.subscription.updated`
4. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

---

## 5. Feature Gating Configuration

### How It Works

1. **User subscribes** via Stripe checkout
2. **Stripe webhook** fires `checkout.session.completed`
3. **Webhook handler** updates Clerk organization with entitlements:
   \`\`\`typescript
   {
     features: {
       lots_core: true,
       inventory_basic: true,
       seats_2: true,
       // ... more features
     },
     limits: {
       seats: 2,
       locations: 1,
       rooms: 1,
       aiCredits: 2000
     }
   }
   \`\`\`
4. **Application** checks features using `hasFeature()` or `<FeatureGate>`

### Usage in Code

\`\`\`typescript
// Server-side
import { hasFeature } from '@/lib/clerk-features'

const canCreateLots = await hasFeature('lots_core')

// Client-side
import { useFeature } from '@/lib/hooks/use-features'

const { hasFeature } = useFeature()
const canCreateLots = hasFeature('lots_core')

// Component gating
<FeatureGate feature="lots_core" fallback={<UpgradePrompt />}>
  <CreateLotButton />
</FeatureGate>
\`\`\`

---

## 6. Testing Production Setup

### Test Checklist

- [ ] Sign up creates new user and organization
- [ ] Sign in redirects to dashboard
- [ ] Organization switching works
- [ ] Member invitation works
- [ ] Stripe checkout creates subscription
- [ ] Webhook provisions features correctly
- [ ] Feature gates block/allow correctly
- [ ] AI assistant respects credit limits
- [ ] Seat limits enforced on member invites

### Test Stripe Webhook Locally

\`\`\`bash
# Install Stripe CLI
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Trigger test event
stripe trigger checkout.session.completed
\`\`\`

---

## 7. Production Deployment

### Pre-Deployment Checklist

- [ ] All environment variables set in Vercel
- [ ] Clerk application in production mode
- [ ] Stripe products created with correct metadata
- [ ] Stripe webhook endpoint configured
- [ ] Database migrations run in Supabase
- [ ] Custom domain configured in Clerk
- [ ] SSL certificate active

### Deploy Steps

1. **Push to GitHub**
   \`\`\`bash
   git add .
   git commit -m "Production Clerk setup for Crowe Logic, Inc"
   git push origin main
   \`\`\`

2. **Deploy to Vercel**
   - Vercel will auto-deploy from GitHub
   - Verify build succeeds

3. **Configure Custom Domain in Clerk**
   - Go to Clerk Dashboard > Domains
   - Add your production domain
   - Update DNS records as instructed

4. **Test Production**
   - Create test organization
   - Complete Stripe checkout
   - Verify features provisioned
   - Test all protected routes

---

## 8. Post-Deployment

### Monitor

- **Clerk Dashboard**: User signups, active sessions
- **Stripe Dashboard**: Subscriptions, revenue
- **Vercel Analytics**: Page views, errors
- **Supabase**: Database queries, RLS policies

### Support

- **Email**: support@crowelogic.com
- **Documentation**: Link to your docs
- **Status Page**: status.crowelogic.com

---

## Troubleshooting

### Users can't sign in
- Check Clerk environment variables
- Verify middleware is protecting routes
- Check browser console for errors

### Features not provisioning
- Verify Stripe webhook is receiving events
- Check webhook logs in Stripe Dashboard
- Ensure metadata format is correct
- Check Clerk organization publicMetadata

### AI credits not working
- Verify `ai_usage` table exists in Supabase
- Check RLS policies allow inserts
- Verify user_id format matches Clerk IDs

---

## Security Notes

- Never commit `.env` files
- Rotate API keys regularly
- Use Clerk's built-in rate limiting
- Enable Clerk's bot detection
- Monitor for suspicious activity
- Keep dependencies updated

---

**Crowe Logic, Inc** - Professional Mycology Management System
