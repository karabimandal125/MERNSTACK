import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Notification } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const notifications = await Notification.find({ user: auth.userId }).sort({ createdAt: -1 }).limit(50)
    const unread = await Notification.countDocuments({ user: auth.userId, read: false })
    return ok({ notifications, unread })
  } catch (error) {
    return handleError(error)
  }
}

// Mark all as read
export async function PUT(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    await Notification.updateMany({ user: auth.userId, read: false }, { read: true })
    return ok({ message: "All notifications marked as read." })
  } catch (error) {
    return handleError(error)
  }
}
