import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { ok, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const { searchParams } = new URL(req.url)
    const search = searchParams.get("search")
    const specialization = searchParams.get("specialization")
    const query: Record<string, unknown> = { role: "doctor" }
    if (specialization && specialization !== "all") query.specialization = specialization
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { specialization: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ]
    }
    const doctors = await User.find(query).select("-password -resetToken -resetTokenExpiry").sort({ rating: -1 })
    return ok({ doctors })
  } catch (error) {
    return handleError(error)
  }
}
