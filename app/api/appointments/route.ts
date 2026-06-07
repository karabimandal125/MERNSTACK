import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Appointment, Notification } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    // doctors see appointments booked with them; parents see their own
    const query = auth.role === "doctor" ? { doctor: auth.userId } : { parent: auth.userId }
    const appointments = await Appointment.find(query)
      .populate("doctor", "name specialization avatar")
      .populate("parent", "name avatar")
      .populate("child", "name")
      .sort({ date: -1 })
    return ok({ appointments })
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { doctor, child, date, reason, type } = await req.json()
    if (!doctor || !date) return fail("Doctor and date are required.")
    const appointment = await Appointment.create({
      parent: auth.userId,
      doctor,
      child,
      date,
      reason,
      type: type || "video",
    })
    // notify the doctor
    await Notification.create({
      user: doctor,
      title: "New Appointment Request",
      message: `${auth.name} requested an appointment on ${new Date(date).toLocaleString()}.`,
      type: "appointment",
      link: "/dashboard/appointments",
    })
    await Notification.create({
      user: auth.userId,
      title: "Appointment Booked",
      message: `Your appointment is scheduled for ${new Date(date).toLocaleString()}.`,
      type: "appointment",
      link: "/dashboard/consultation",
    })
    const populated = await appointment.populate("doctor", "name specialization avatar")
    return ok({ appointment: populated }, 201)
  } catch (error) {
    return handleError(error)
  }
}
