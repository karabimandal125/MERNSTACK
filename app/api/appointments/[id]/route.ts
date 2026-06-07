import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Appointment } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const body = await req.json()
    const appt = await Appointment.findById(id)
    if (!appt) return fail("Appointment not found.", 404)
    if (appt.parent.toString() !== auth.userId && appt.doctor.toString() !== auth.userId && auth.role !== "admin") {
      return fail("Not authorized.", 403)
    }
    Object.assign(appt, body)
    await appt.save()
    return ok({ appointment: appt })
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const appt = await Appointment.findById(id)
    if (!appt) return fail("Appointment not found.", 404)
    if (appt.parent.toString() !== auth.userId && auth.role !== "admin") {
      return fail("Not authorized.", 403)
    }
    await appt.deleteOne()
    return ok({ message: "Appointment cancelled." })
  } catch (error) {
    return handleError(error)
  }
}
