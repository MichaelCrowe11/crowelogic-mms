import { NextResponse } from "next/server"
import { headers } from "next/headers"
import Stripe from "stripe"
import { clerkClient } from "@clerk/nextjs/server"
import type { Entitlements } from "@/lib/clerk-features"

// Initialize Stripe only if key is available (optional for build)
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-12-18.acacia",
    })
  : null

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ""

// Starter plan entitlements
const STARTER_ENTITLEMENTS: Entitlements = {
  features: {
    lots_core: true,
    inventory_basic: true,
    seats_2: true,
    locations_1: true,
    rooms_1: true,
    sterilizers_1: true,
    block_schedule_basic: true,
    analytics_basic: true,
    ai_assistant_lite: true,
    support_email: true,
  },
  limits: {
    seats: 2,
    locations: 1,
    rooms: 1,
    sterilizers: 1,
    aiCredits: 2000,
  },
  permissions: [
    "org:lots:create",
    "org:lots:read",
    "org:lots:update",
    "org:inventory:read",
    "org:inventory:update",
    "org:locations:read",
    "org:rooms:read",
    "org:sterilizers:read",
    "org:schedule:read",
    "org:analytics:read",
    "org:ai:use",
  ],
}

export async function POST(req: Request) {
  // Check if Stripe is configured
  if (!stripe || !webhookSecret) {
    console.error("[v0] Stripe not configured")
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })
  }

  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error("[v0] Webhook signature verification failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  console.log("[v0] Stripe webhook event:", event.type)

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const orgId = session.metadata?.orgId

        if (!orgId) {
          console.error("[v0] No orgId in session metadata")
          return NextResponse.json({ error: "Missing orgId" }, { status: 400 })
        }

        console.log("[v0] Setting entitlements for org:", orgId)

        // Update organization with entitlements
        await clerkClient.organizations.updateOrganization(orgId, {
          publicMetadata: {
            entitlements: STARTER_ENTITLEMENTS,
            stripeCustomerId: session.customer as string,
            subscriptionId: session.subscription as string,
          },
        })

        console.log("[v0] Successfully set entitlements for org:", orgId)
        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Find org by customer ID and remove entitlements
        const orgs = await clerkClient.organizations.getOrganizationList()
        const org = orgs.data.find((o) => (o.publicMetadata as any)?.stripeCustomerId === customerId)

        if (org) {
          await clerkClient.organizations.updateOrganization(org.id, {
            publicMetadata: {
              entitlements: { features: {} },
            },
          })
          console.log("[v0] Removed entitlements for org:", org.id)
        }
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error("[v0] Webhook handler error:", err)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }
}
