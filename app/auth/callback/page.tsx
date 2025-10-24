import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; next?: string }>
}) {
  const params = await searchParams
  const code = params.code
  const next = params.next ?? "/dashboard"

  if (code) {
    const supabase = await createClient()
    const { error, data } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/setup/initialize-content`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ userId: data.user.id }),
          },
        )

        if (!response.ok) {
          console.error("[v0] Failed to initialize content for new user")
        }
      } catch (err) {
        console.error("[v0] Error initializing content:", err)
      }

      redirect(next)
    }
  }

  redirect("/auth/login?error=auth_callback_failed")
}
