import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    requireAuth(req, ["admin"])
    const { id } = await params
    const body = await req.json()
    delete body.password
    const user = await User.findByIdAndUpdate(id, body, { new: true }).select("-password -resetToken")
    if (!user) return fail("User not found.", 404)
    return ok({ user })
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req, ["admin"])
    const { id } = await params
    if (id === auth.userId) return fail("You cannot delete your own admin account.", 400)
    const user = await User.findByIdAndDelete(id)
    if (!user) return fail("User not found.", 404)
    return ok({ message: "User deleted." })
  } catch (error) {
    return handleError(error)
  }
}
