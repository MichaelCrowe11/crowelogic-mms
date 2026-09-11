# crowelogic-mms

A Next.js dashboard for running a mushroom cultivation operation: batches, strains, inventory, environment readings, quality checks, harvests, SOPs and food-safety plans, on Clerk and Supabase.

## Status

archived

Two commits, both on 2025-10-24 (per `git log`): a merge of two v0.app projects ("crowelogicmms-1q" and "v0-email-marketing-landing-page") and a lockfile update. Nothing since. The code is kept for reference. Files that the code imports were never committed, so it does not build (below).

Southwest Mushrooms, the farm this was written for, closed in February 2025. This app was written eight months after that and was never run against a live farm.

## Install and first run

Not maintained. No supported install path.

Tried on 2026-09-10 with Node v26.5.0 and pnpm 10.28.2:

```
pnpm install --frozen-lockfile --ignore-scripts
# Done in 5.2s using pnpm v10.28.2   (557 MB node_modules)

pnpm build
# Module not found: Can't resolve '@/lib/stripe'        (app/actions/stripe.ts)
# Module not found: Can't resolve '@/lib/products'      (3 files)
# Module not found: Can't resolve '@/components/ui/avatar'  (3 files)
# Build failed because of webpack errors
```

`lib/stripe.ts`, `lib/products.ts` and `components/ui/avatar.tsx` do not exist in the repository. Running it would also need Clerk, Supabase, Stripe and fal keys (13 environment variables are read; see `VERCEL_ENV_SETUP.md`). None are provided.

## What runs today

Nothing is maintained.

What the repository holds (counts from `find` on 2026-09-10): 120 `.tsx`, 27 `.ts`, 23 `.md`, 8 `.sql`, 3 `.ps1`, 2 `.py` files. 2.2 MB.

- `app/` : 55 pages. A dashboard with sections for cultivation, strains, inventory, environment, quality, harvests, SOPs, departments, food safety, documents, a facility designer, an account page and three pages of model tools. Also a public chat page, a shop with product pages, a forum, docs pages, and Clerk sign-in and sign-up.
- `app/api/` : 13 routes. A chat route and eight model routes (batch analysis, code analysis, contamination detection, image generation, SOP generation, Kaggle dataset sync, model training, yield prediction) that call OpenAI, Anthropic, xAI, Groq and fal through Vercel's SDK. Two setup routes and two webhooks (Clerk, Stripe).
- `scripts/` : six numbered SQL migrations plus `COMPLETE_SETUP.sql` and `MASTER_SETUP.sql` for Supabase, creating 27 tables (`cultivation_batches`, `strains`, `grow_rooms`, `environmental_readings`, `inventory_items`, `quality_checks`, `harvest_logs`, `sops`, `food_safety_plans`, `departments`, `tasks`, `documents`, `knowledge_base`, `subscriptions`, Clerk and organization tables, usage and model tables). `kaggle_loader.py` and `test_kaggle.py` pull datasets from Kaggle.
- `components/` : shadcn UI, chat and facility-designer components. `lib/` : Supabase clients, Clerk helpers, usage limits.
- `middleware.ts` : Clerk route protection.
- 23 Markdown files: deployment, database and Clerk setup notes from October 2025, plus three PowerShell setup scripts.

One pull request was open on 2026-09-10 (a Dependabot bump of `tar`). It is left as it was.

## Limits

- Record-keeping software for a grow room. It is not a cultivation-safety, food-safety or compliance authority. The `food_safety_plans` table and the "HACCP" wording in the old notes are form fields, not a reviewed plan. Nothing here was checked by a regulator or a food-safety professional.
- The contamination-detection route sends a photo to a vendor model and returns text. It is not a lab test and must not decide whether a crop is safe to sell or eat.
- Yield prediction and batch analysis are vendor model prompts over user data, not trained on any farm's records.
- Not medical or supplement advice.
- `CLERK_WEBHOOK_SETUP.md` (line 33) contains a Clerk webhook signing secret committed in 2025. Treat it as exposed and rotate it in the Clerk dashboard before reusing any of this.
- The shop and Stripe checkout code import files that were never committed. Prices in the old notes are not current and are not repeated here.

## License and contact

No license file. `package.json` declares no license.

Contact: michael@crowelogic.com
