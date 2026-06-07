import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { hashPassword, signToken } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const body = await req.json()
    const { name, email, password, role } = body

    if (!name || !email || !password) {
      return fail("Name, email and password are required.")
    }
    if (password.length < 6) {
      return fail("Password must be at least 6 characters.")
    }

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return fail("An account with this email already exists.")
    }

    const hashed = await hashPassword(password)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashed,
      role: role || "parent",
    })

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    })

    return ok({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
  } catch (error) {
    return handleError(error)
  }
}
