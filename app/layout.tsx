import type React from "react"
import type { Metadata } from "next"

import "./globals.css"
import { Suspense } from "react"
import { ClerkProvider } from "@clerk/nextjs"

import { Inter, Geist_Mono as V0_Font_Geist_Mono } from 'next/font/google'

// Initialize fonts
const _geistMono = V0_Font_Geist_Mono({ subsets: ['latin'], weight: ["100","200","300","400","500","600","700","800","900"] })

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const clerkPubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
const hasClerkKey = clerkPubKey && clerkPubKey.startsWith("pk_")

const appearance = {
  variables: {
    colorPrimary: "hsl(174 62% 47%)",
    colorBackground: "#FFFFFF",
    colorText: "#171717",
    colorTextSecondary: "#737373",
    colorDanger: "#EF4444",
    colorSuccess: "#10B981",
    colorWarning: "#F59E0B",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-sans)",
  },
  elements: {
    card: "shadow-xl border border-gray-200 rounded-xl",
    headerTitle: "text-gray-900 font-semibold text-xl",
    headerSubtitle: "text-gray-600 text-sm",
    socialButtonsBlockButton:
      "bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-medium transition-colors",
    formButtonPrimary: "bg-primary hover:bg-primary/90 text-white font-medium shadow-sm transition-all hover:shadow-md",
    footerActionLink: "text-primary hover:text-primary/80 font-medium transition-colors",
    formFieldInput: "border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-lg transition-all",
    formFieldLabel: "text-gray-700 font-medium text-sm",
    identityPreviewText: "text-gray-700",
    identityPreviewEditButton: "text-primary hover:text-primary/80",
    dividerLine: "bg-gray-200",
    dividerText: "text-gray-500 text-sm",
    formHeaderTitle: "text-gray-900 font-semibold",
    formHeaderSubtitle: "text-gray-600",
    alertText: "text-sm",
    badge: "bg-primary/10 text-primary font-medium",
  },
}

export const metadata: Metadata = {
  title: "Crowe Logic MMS",
  description: "Mycology Management System - AI-Powered Operations Platform",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const content = (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-white text-gray-900">
        <Suspense
          fallback={
            <div className="flex items-center justify-center min-h-screen">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          {children}
        </Suspense>
      </body>
    </html>
  )

  if (hasClerkKey) {
    return (
      <ClerkProvider publishableKey={clerkPubKey} appearance={appearance}>
        {content}
      </ClerkProvider>
    )
  }

  return content
}
