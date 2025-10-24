// This provides mock data when the real Supabase package fails to load

import { createBrowserClient as createSupabaseBrowserClient } from "@supabase/ssr"

type SupabaseClient = {
  from: (table: string) => any
  auth: any
}

let client: ReturnType<typeof createSupabaseBrowserClient> | null = null

export function createBrowserClient() {
  if (client) return client

  // Try to load real Supabase client
  try {
    // Check if we're in a real environment with Supabase available
    if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.log("[v0] Attempting to use real Supabase client")
      client = createSupabaseBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )
      return client
    }
  } catch (error) {
    console.log("[v0] Supabase package not available, using mock client")
  }

  // Use mock client for v0 environment
  const mockQuery = {
    select: (columns?: string) => mockQuery,
    insert: (data: any) => mockQuery,
    update: (data: any) => mockQuery,
    delete: () => mockQuery,
    eq: (column: string, value: any) => mockQuery,
    neq: (column: string, value: any) => mockQuery,
    gt: (column: string, value: any) => mockQuery,
    lt: (column: string, value: any) => mockQuery,
    gte: (column: string, value: any) => mockQuery,
    lte: (column: string, value: any) => mockQuery,
    like: (column: string, value: any) => mockQuery,
    ilike: (column: string, value: any) => mockQuery,
    is: (column: string, value: any) => mockQuery,
    in: (column: string, values: any[]) => mockQuery,
    contains: (column: string, value: any) => mockQuery,
    order: (column: string, options?: any) => mockQuery,
    limit: (count: number) => mockQuery,
    range: (from: number, to: number) => mockQuery,
    single: () => Promise.resolve({ data: null, error: null }),
    maybeSingle: () => Promise.resolve({ data: null, error: null }),
    then: (resolve: any) => Promise.resolve({ data: [], error: null }).then(resolve),
  }

  client = {
    from: (table: string) => mockQuery,
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      signInWithPassword: (credentials: any) =>
        Promise.resolve({
          data: { user: null, session: null },
          error: { message: "Mock auth - deploy to production for real authentication" },
        }),
      signUp: (credentials: any) =>
        Promise.resolve({
          data: { user: null, session: null },
          error: { message: "Mock auth - deploy to production for real authentication" },
        }),
      signOut: () => Promise.resolve({ error: null }),
      onAuthStateChange: (callback: any) => {
        return { data: { subscription: { unsubscribe: () => {} } } }
      },
    },
  } as SupabaseClient

  console.log("[v0] Using mock Supabase client - deploy to production for real data")

  return client
}

export function createClient() {
  return createBrowserClient()
}
