import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Child } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const children = await Child.find({ parent: auth.userId }).sort({ createdAt: -1 })
    return ok({ children })
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req, ["parent", "admin"])
    const body = await req.json()
    const { name, dob, gender } = body
    if (!name || !dob || !gender) {
      return fail("Name, date of birth and gender are required.")
    }
    const child = await Child.create({ ...body, parent: auth.userId })
    return ok({ child }, 201)
  } catch (error) {
    return handleError(error)
  }
}
