import { Webhook } from "svix"
import { headers } from "next/headers"
import type { WebhookEvent } from "@clerk/nextjs/server"
import { createServiceClient } from "@/lib/supabase/service"

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

  if (!WEBHOOK_SECRET) {
    console.log("[v0] CLERK_WEBHOOK_SECRET not configured - skipping webhook")
    return new Response("Webhook not configured", { status: 200 })
  }

  const headerPayload = await headers()
  const svix_id = headerPayload.get("svix-id")
  const svix_timestamp = headerPayload.get("svix-timestamp")
  const svix_signature = headerPayload.get("svix-signature")

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Error: Missing svix headers", { status: 400 })
  }

  const payload = await req.json()
  const body = JSON.stringify(payload)

  const wh = new Webhook(WEBHOOK_SECRET)
  let evt: WebhookEvent

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent
  } catch (err) {
    console.error("[v0] Clerk webhook verification failed:", err)
    return new Response("Error: Verification failed", { status: 400 })
  }

  const eventType = evt.type
  console.log("[v0] Clerk webhook event:", eventType)

  const supabase = createServiceClient()

  try {
    switch (eventType) {
      case "user.created": {
        const { id, email_addresses, first_name, last_name } = evt.data

        // Create user profile in Supabase
        await supabase.from("user_profiles").insert({
          user_id: id,
          email: email_addresses[0]?.email_address,
          full_name: `${first_name || ""} ${last_name || ""}`.trim(),
          created_at: new Date().toISOString(),
        })

        console.log("[v0] Created user profile for:", id)
        break
      }

      case "organization.created": {
        const { id, name } = evt.data

        // Initialize organization data
        await supabase.from("organizations").insert({
          org_id: id,
          name: name,
          created_at: new Date().toISOString(),
        })

        console.log("[v0] Created organization:", id)
        break
      }

      case "organizationMembership.created": {
        const { organization, public_user_data } = evt.data

        // Track organization membership
        await supabase.from("organization_members").insert({
          org_id: organization.id,
          user_id: public_user_data.user_id,
          role: evt.data.role,
          joined_at: new Date().toISOString(),
        })

        console.log("[v0] Added member to organization:", organization.id)
        break
      }
    }

    return new Response("Webhook processed", { status: 200 })
  } catch (err) {
    console.error("[v0] Clerk webhook handler error:", err)
    return new Response("Error: Webhook handler failed", { status: 500 })
  }
}
