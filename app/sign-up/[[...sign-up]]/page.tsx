import { SignUp } from "@clerk/nextjs"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <img src="/crowe-logic-logo.png" alt="Crowe Logic" className="h-12 w-auto" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Get started with Crowe Logic</h1>
          <p className="text-gray-600">Create your account to access the platform</p>
        </div>

        <SignUp
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "shadow-xl border border-gray-200 bg-white rounded-xl",
              headerTitle: "hidden",
              headerSubtitle: "hidden",
              socialButtonsBlockButton: "bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-medium",
              formButtonPrimary: "bg-primary hover:bg-primary/90 text-white font-medium shadow-sm",
              footerActionLink: "text-primary hover:text-primary/80 font-medium",
              formFieldInput: "border-gray-300 focus:border-primary focus:ring-primary",
              identityPreviewText: "text-gray-700",
              identityPreviewEditButton: "text-primary hover:text-primary/80",
            },
          }}
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          afterSignUpUrl="/dashboard"
        />

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>
            By signing up, you agree to our{" "}
            <a href="/terms" className="text-primary hover:text-primary/80 font-medium">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/privacy" className="text-primary hover:text-primary/80 font-medium">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
