# Crowe Logic MMS - Mycology Management System

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app)

## Overview

Crowe Logic MMS is a comprehensive AI-powered mycology management platform designed for professional mushroom cultivation operations. Built with Next.js 15, Clerk authentication, Supabase database, and advanced AI capabilities, it provides end-to-end management for cultivation, inventory, quality control, and compliance.

## Key Features

### Core Management
- **Cultivation Tracking** - Batch management, growth stages, environmental monitoring
- **Strain Library** - Genetic catalog, performance metrics, CL codes
- **Inventory Management** - Stock tracking, suppliers, reorder alerts
- **Environment Monitoring** - Temperature, humidity, CO2, light levels
- **Quality Control** - Inspections, contamination detection, compliance
- **Harvest Management** - Yield tracking, quality grading, analytics
- **SOP Documentation** - Standard procedures, compliance tracking
- **Department Management** - Task assignments, team coordination
- **Food Safety Plans** - HACCP, monitoring, regulatory compliance

### AI Capabilities
- **AI Assistant** - 85+ models with streaming responses (OpenAI, Anthropic, xAI, Groq)
- **Knowledge Base RAG** - Document search with context-aware responses
- **Computer Vision** - Contamination detection and analysis
- **Yield Prediction** - ML-powered harvest forecasting
- **Batch Analysis** - Optimization recommendations
- **SOP Generation** - Automated documentation creation
- **Image Generation** - Visual content creation with fal
- **Code Analysis** - Development tools and interpretation
- **ML Training** - Kaggle dataset integration for custom models

## Tech Stack

### Frontend
- **Next.js 15.2.4** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality component library
- **Lucide Icons** - Beautiful icon system

### Backend
- **Clerk** - Authentication and organization management
- **Supabase** - PostgreSQL database with RLS
- **Vercel** - Serverless deployment platform
- **AI SDK** - Unified AI provider interface

### Integrations
- **Stripe** - Subscription billing and payments
- **Vercel Blob** - File storage
- **xAI Grok** - Advanced AI models
- **Groq** - Fast inference
- **DeepInfra** - AI model hosting
- **fal** - Image generation
- **Upstash** - Redis and search

## Design System

### Color Palette
- **Primary**: Teal (#2dd4bf) - Modern, trustworthy, growth-oriented
- **Background**: Clean whites and light grays
- **Text**: Charcoal (#171717) with gray variants
- **Accents**: Semantic colors for status and alerts

### Typography
- **Sans**: Inter - Clean, readable, professional
- **Mono**: SF Mono - Code and technical content

### Aesthetic
OpenAI/ChatGPT/Apple-inspired design with:
- Clean, minimal interfaces
- Subtle shadows and borders
- Smooth transitions
- Generous white space
- Accessible contrast ratios

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- Clerk account
- Stripe account (for payments)

### Installation

1. **Clone the repository**
\`\`\`bash
git clone <repository-url>
cd crowe-logic-mycology
npm install
\`\`\`

2. **Set up environment variables**
Create a `.env.local` file:
\`\`\`env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_... (optional)

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AI Providers
XAI_API_KEY=xai-...
GROQ_API_KEY=gsk_...
DEEPINFRA_API_KEY=...
FAL_KEY=...

# Storage
BLOB_READ_WRITE_TOKEN=vercel_blob_...
\`\`\`

3. **Set up database**
Run SQL scripts in Supabase in order:
\`\`\`bash
scripts/001_create_mycology_tables.sql
scripts/003_create_departments_and_tasks.sql
scripts/008_ai_usage_function.sql
scripts/011_create_ai_tables.sql
scripts/012_create_ml_training_tables.sql
scripts/013_create_clerk_tables.sql
\`\`\`

4. **Configure Clerk**
- Create application at dashboard.clerk.com
- Update name to "Crowe Logic, Inc"
- Upload logo
- Configure teal theme
- Enable organizations

5. **Run development server**
\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000)

## Deployment

### Vercel Deployment

1. **Push to GitHub**
\`\`\`bash
git add .
git commit -m "Initial deployment"
git push origin main
\`\`\`

2. **Deploy to Vercel**
- Connect repository in Vercel dashboard
- Add all environment variables
- Deploy

3. **Configure webhooks**
- Stripe: `https://your-domain.vercel.app/api/webhooks/stripe`
- Clerk: `https://your-domain.vercel.app/api/webhooks/clerk` (optional)

### Post-Deployment
- Test authentication flow
- Verify database connections
- Test AI features
- Configure Stripe products
- Set up monitoring

## Project Structure

\`\`\`
crowe-logic-mycology/
├── app/
│   ├── api/              # API routes
│   │   ├── ai/          # AI endpoints
│   │   ├── chat/        # Chat API
│   │   └── webhooks/    # Webhook handlers
│   ├── dashboard/       # Dashboard pages
│   │   ├── cultivation/ # Batch management
│   │   ├── inventory/   # Stock management
│   │   ├── strains/     # Strain library
│   │   ├── assistant/   # AI chat
│   │   └── ...
│   ├── sign-in/         # Clerk sign-in
│   ├── sign-up/         # Clerk sign-up
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Landing page
│   └── globals.css      # Global styles
├── components/
│   ├── ui/              # shadcn components
│   └── ...              # Custom components
├── lib/
│   ├── supabase/        # Database clients
│   ├── clerk-features.ts # Feature gating
│   └── ...
├── scripts/             # SQL migrations
└── public/              # Static assets
\`\`\`

## Features by Plan

### Starter Plan ($49/month)
- 2 user seats
- Core lot tracking
- Basic inventory
- 100 AI queries/month
- Standard support

### Professional Plan ($149/month)
- 10 user seats
- Unlimited lots
- Advanced inventory
- 1,000 AI queries/month
- Advanced analytics
- Priority support

### Enterprise Plan (Custom)
- Unlimited seats
- Custom features
- Unlimited AI queries
- Dedicated support
- Custom integrations

## API Documentation

### Authentication
All API routes are protected by Clerk authentication. Include session token in requests.

### Key Endpoints
- `POST /api/chat` - AI assistant chat with streaming
- `POST /api/ai/contamination-detection` - Analyze images for contamination
- `POST /api/ai/yield-prediction` - Predict harvest yields
- `POST /api/ai/generate-image` - Generate images with fal
- `POST /api/ai/analyze-code` - Analyze and explain code

## Database Schema

### Core Tables
- `strains` - Mushroom strain catalog
- `cultivation_batches` - Batch tracking
- `inventory_items` - Stock management
- `grow_rooms` - Facility management
- `environment_readings` - Monitoring data
- `quality_inspections` - QC records
- `harvests` - Yield tracking
- `sops` - Standard procedures

### AI Tables
- `ai_usage` - Usage tracking
- `knowledge_base_documents` - RAG documents
- `ml_training_data` - Training datasets
- `ml_models` - Model versions

### Clerk Tables
- `clerk_users` - User sync
- `clerk_organizations` - Org sync
- `clerk_memberships` - Role tracking

## Security

- **Authentication**: Clerk session management
- **Authorization**: Role-based access control
- **Database**: Row Level Security (RLS) policies
- **API**: Protected routes with middleware
- **Webhooks**: Signature verification
- **Environment**: Encrypted variables

## Performance

- Server-side rendering for data pages
- Client-side caching with SWR
- Streaming AI responses
- Image optimization
- Code splitting
- Edge function deployment

## Known Issues

### v0 Preview Environment
The application cannot run in v0 preview due to Clerk import errors with blob URLs. This is a v0 environment limitation only and resolves automatically when deployed to Vercel.

**Workaround**: Deploy to Vercel for full functionality.

## Contributing

This is a proprietary application for Crowe Logic, Inc. Internal contributions follow standard Git workflow with pull requests and code review.

## Support

For technical support or questions:
- Email: support@crowelogic.com
- Documentation: See `/docs` folder
- Issues: Internal issue tracker

## License

Proprietary - Crowe Logic, Inc. All rights reserved.

## Acknowledgments

- Built with [v0.app](https://v0.app)
- Powered by [Vercel](https://vercel.com)
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)

---

**Version**: 1.0.0  
**Last Updated**: 2025  
**Status**: Production Ready ✅
