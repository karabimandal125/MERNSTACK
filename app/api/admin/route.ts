import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User, Child, CommunityPost, Appointment, Booking, Resource } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    requireAuth(req, ["admin"])

    const [users, parents, doctors, babysitters, children, posts, appointments, bookings, resources] =
      await Promise.all([
        User.countDocuments({}),
        User.countDocuments({ role: "parent" }),
        User.countDocuments({ role: "doctor" }),
        User.countDocuments({ role: "babysitter" }),
        Child.countDocuments({}),
        CommunityPost.countDocuments({}),
        Appointment.countDocuments({}),
        Booking.countDocuments({}),
        Resource.countDocuments({}),
      ])

    const recentUsers = await User.find({}).select("-password -resetToken").sort({ createdAt: -1 }).limit(8)

    return ok({
      analytics: { users, parents, doctors, babysitters, children, posts, appointments, bookings, resources },
      recentUsers,
    })
  } catch (error) {
    return handleError(error)
  }
}
