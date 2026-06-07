import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { ok, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const { searchParams } = new URL(req.url)
    const search = searchParams.get("search")
    const maxCharges = searchParams.get("maxCharges")
    const query: Record<string, unknown> = { role: "babysitter" }
    if (maxCharges) query.charges = { $lte: Number(maxCharges) }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ]
    }
    const babysitters = await User.find(query).select("-password -resetToken -resetTokenExpiry").sort({ rating: -1 })
    return ok({ babysitters })
  } catch (error) {
    return handleError(error)
  }
}
