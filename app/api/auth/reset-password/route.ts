import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { hashPassword } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const { token, password } = await req.json()

    if (!token || !password) return fail("Token and new password are required.")
    if (password.length < 6) return fail("Password must be at least 6 characters.")

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() },
    })

    if (!user) {
      return fail("Invalid or expired reset token.", 400)
    }

    user.password = await hashPassword(password)
    user.resetToken = ""
    user.resetTokenExpiry = undefined
    await user.save()

    return ok({ message: "Password reset successfully. You can now log in." })
  } catch (error) {
    return handleError(error)
  }
}
