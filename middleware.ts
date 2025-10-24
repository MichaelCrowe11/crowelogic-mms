import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhooks/stripe(.*)",
  "/api/webhooks/clerk(.*)",
  "/_next(.*)",
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
])

const isApiRoute = createRouteMatcher(["/api(.*)"])
const isWebhookRoute = createRouteMatcher(["/api/webhooks(.*)"])

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims, orgId } = await auth()

  // Security headers for all routes
  const headers = {
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "X-XSS-Protection": "1; mode=block",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  }

  // Add CSP header for non-API routes
  if (!isApiRoute(req)) {
    headers["Content-Security-Policy"] = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com https://*.clerk.accounts.dev https://clerk.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://*.clerk.com https://*.clerk.accounts.dev https://*.supabase.co",
      "font-src 'self' data:",
      "connect-src 'self' https://*.clerk.com https://*.clerk.accounts.dev https://*.supabase.co wss://*.supabase.co https://api.stripe.com",
      "frame-src 'self' https://challenges.cloudflare.com https://*.clerk.accounts.dev https://clerk.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests"
    ].join("; ")
  }

  // CORS for API routes (production-ready)
  if (isApiRoute(req) && !isWebhookRoute(req)) {
    const origin = req.headers.get("origin")
    const allowedOrigins = [
      process.env.NEXT_PUBLIC_APP_URL,
      "https://crowelogic.com",
      "https://www.crowelogic.com",
      "https://app.crowelogic.com"
    ].filter(Boolean)

    if (origin && allowedOrigins.includes(origin)) {
      headers["Access-Control-Allow-Origin"] = origin
      headers["Access-Control-Allow-Credentials"] = "true"
      headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,DELETE,OPTIONS"
      headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization,X-Model-ID"
      headers["Access-Control-Max-Age"] = "86400"
    }

    // Handle preflight requests
    if (req.method === "OPTIONS") {
      return new NextResponse(null, { status: 200, headers })
    }
  }

  // Rate limiting headers for API routes
  if (isApiRoute(req) && userId) {
    headers["X-RateLimit-Limit"] = "100"
    headers["X-RateLimit-Remaining"] = "99"
    headers["X-RateLimit-Reset"] = new Date(Date.now() + 60000).toISOString()
  }

  // Protect all non-public routes
  if (!isPublicRoute(req)) {
    try {
      await auth.protect()

      // Additional org-level protection for dashboard routes
      if (req.nextUrl.pathname.startsWith("/dashboard") && !orgId) {
        return NextResponse.redirect(new URL("/create-organization", req.url))
      }

      // Check for required features on specific routes
      if (sessionClaims?.org_features) {
        const features = sessionClaims.org_features as string[]

        // Example: Check AI assistant access
        if (req.nextUrl.pathname.startsWith("/dashboard/assistant") && !features.includes("ai_assistant_lite") && !features.includes("ai_assistant_pro")) {
          return NextResponse.redirect(new URL("/upgrade?feature=ai_assistant", req.url))
        }

        // Check analytics access
        if (req.nextUrl.pathname.startsWith("/dashboard/analytics") && !features.includes("analytics_basic") && !features.includes("analytics_advanced")) {
          return NextResponse.redirect(new URL("/upgrade?feature=analytics", req.url))
        }
      }
    } catch (error) {
      console.error("[Clerk] Auth protection failed:", error)
      return NextResponse.redirect(new URL("/sign-in", req.url))
    }
  }

  // Add security headers to response
  const response = NextResponse.next()
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  // Cache control for static assets
  if (req.nextUrl.pathname.match(/\.(jpg|jpeg|png|gif|ico|svg|woff|woff2|ttf|eot)$/)) {
    response.headers.set("Cache-Control", "public, max-age=31536000, immutable")
  }

  return response
}, {
  // Clerk middleware options
  debug: process.env.NODE_ENV === "development",
  clockSkewInMs: 5000, // Allow 5 second clock skew
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files unless in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
}