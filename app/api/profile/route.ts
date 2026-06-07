import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { requireAuth, hashPassword, comparePassword } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

// Update profile
export async function PUT(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const body = await req.json()
    // prevent updating sensitive fields directly
    delete body.password
    delete body.email
    delete body.role
    delete body.resetToken
    const user = await User.findByIdAndUpdate(auth.userId, body, { new: true }).select(
      "-password -resetToken -resetTokenExpiry",
    )
    return ok({ user })
  } catch (error) {
    return handleError(error)
  }
}

// Change password
export async function PATCH(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { currentPassword, newPassword } = await req.json()
    if (!currentPassword || !newPassword) return fail("Both current and new passwords are required.")
    if (newPassword.length < 6) return fail("New password must be at least 6 characters.")
    const user = await User.findById(auth.userId)
    if (!user) return fail("User not found.", 404)
    const valid = await comparePassword(currentPassword, user.password)
    if (!valid) return fail("Current password is incorrect.", 400)
    user.password = await hashPassword(newPassword)
    await user.save()
    return ok({ message: "Password changed successfully." })
  } catch (error) {
    return handleError(error)
  }
}

// Delete account
export async function DELETE(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    await User.findByIdAndDelete(auth.userId)
    return ok({ message: "Account deleted." })
  } catch (error) {
    return handleError(error)
  }
}
