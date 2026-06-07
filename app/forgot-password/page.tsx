"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { api } from "@/lib/api-client"
import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState<string | null>(null)

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Enter a valid email address")
      return
    }
    setLoading(true)
    try {
      const { data } = await api.post("/auth/forgot-password", { email })
      // In production an email would be sent. For this demo we surface the reset token.
      setToken(data.resetToken)
      toast.success("Reset link generated")
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Forgot password?" subtitle="Enter your email and we'll help you reset it">
      {token ? (
        <div className="flex flex-col gap-4 text-center">
          <p className="text-sm text-muted-foreground text-pretty">
            For this demo, use the secure link below to reset your password.
          </p>
          <Link href={`/reset-password?token=${token}`}>
            <Button className="w-full">Reset my password</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Send reset link
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  )
}
