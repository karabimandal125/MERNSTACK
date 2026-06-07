import type { NextRequest } from "next/server"
import crypto from "crypto"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const { email } = await req.json()
    if (!email) return fail("Email is required.")

    const user = await User.findOne({ email: email.toLowerCase() })
    // For security we always return success, but only generate a token if user exists.
    if (!user) {
      return ok({ message: "If an account exists, a reset token has been generated.", token: null })
    }

    const resetToken = crypto.randomBytes(20).toString("hex")
    user.resetToken = resetToken
    user.resetTokenExpiry = new Date(Date.now() + 1000 * 60 * 30) // 30 min
    await user.save()

    // In a production app this token would be emailed. Here we return it so the
    // reset flow is fully functional within the demo environment.
    return ok({
      message: "Reset token generated. Use it on the reset password page.",
      token: resetToken,
    })
  } catch (error) {
    return handleError(error)
  }
}
