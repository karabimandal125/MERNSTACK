import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const user = await User.findById(auth.userId).select("-password -resetToken -resetTokenExpiry")
    return ok({ user })
  } catch (error) {
    return handleError(error)
  }
}
