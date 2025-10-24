import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="flex justify-center">
          <Image src="/images/crowe-logic-logo.png" alt="Crowe Logic" width={80} height={80} className="rounded-full" />
        </div>

        <div className="space-y-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Check your email</h1>
          <p className="text-muted-foreground">
            We've sent you a confirmation link. Please check your email to verify your account.
          </p>
        </div>

        <Button asChild variant="outline" className="w-full h-11 bg-transparent">
          <Link href="/sign-in">Back to sign in</Link>
        </Button>
      </div>
    </div>
  )
}
