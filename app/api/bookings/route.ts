import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Booking, User, Notification } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const query = auth.role === "babysitter" ? { babysitter: auth.userId } : { parent: auth.userId }
    const bookings = await Booking.find(query)
      .populate("babysitter", "name avatar charges experience")
      .populate("parent", "name avatar")
      .sort({ date: -1 })
    return ok({ bookings })
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { babysitter, date, hours } = await req.json()
    if (!babysitter || !date) return fail("Babysitter and date are required.")
    const sitter = await User.findById(babysitter)
    if (!sitter) return fail("Babysitter not found.", 404)
    const totalCost = (sitter.charges || 0) * (Number(hours) || 1)
    const booking = await Booking.create({
      parent: auth.userId,
      babysitter,
      date,
      hours: Number(hours) || 1,
      totalCost,
    })
    await Notification.create({
      user: babysitter,
      title: "New Booking Request",
      message: `${auth.name} booked you for ${new Date(date).toLocaleString()}.`,
      type: "booking",
      link: "/dashboard/bookings",
    })
    const populated = await booking.populate("babysitter", "name avatar charges")
    return ok({ booking: populated }, 201)
  } catch (error) {
    return handleError(error)
  }
}
