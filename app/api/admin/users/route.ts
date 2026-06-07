import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    requireAuth(req, ["admin"])
    const { searchParams } = new URL(req.url)
    const role = searchParams.get("role")
    const search = searchParams.get("search")
    const query: Record<string, unknown> = {}
    if (role && role !== "all") query.role = role
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ]
    }
    const users = await User.find(query).select("-password -resetToken -resetTokenExpiry").sort({ createdAt: -1 })
    return ok({ users })
  } catch (error) {
    return handleError(error)
  }
}
