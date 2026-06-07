import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Notification } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const notif = await Notification.findOneAndDelete({ _id: id, user: auth.userId })
    if (!notif) return fail("Notification not found.", 404)
    return ok({ message: "Deleted." })
  } catch (error) {
    return handleError(error)
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const notif = await Notification.findOneAndUpdate(
      { _id: id, user: auth.userId },
      { read: true },
      { new: true },
    )
    if (!notif) return fail("Notification not found.", 404)
    return ok({ notification: notif })
  } catch (error) {
    return handleError(error)
  }
}
