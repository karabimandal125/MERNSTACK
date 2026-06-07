import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Booking } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const body = await req.json()
    const booking = await Booking.findById(id)
    if (!booking) return fail("Booking not found.", 404)
    if (
      booking.parent.toString() !== auth.userId &&
      booking.babysitter.toString() !== auth.userId &&
      auth.role !== "admin"
    ) {
      return fail("Not authorized.", 403)
    }
    Object.assign(booking, body)
    await booking.save()
    return ok({ booking })
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const booking = await Booking.findById(id)
    if (!booking) return fail("Booking not found.", 404)
    if (booking.parent.toString() !== auth.userId && auth.role !== "admin") {
      return fail("Not authorized.", 403)
    }
    await booking.deleteOne()
    return ok({ message: "Booking cancelled." })
  } catch (error) {
    return handleError(error)
  }
}
