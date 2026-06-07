import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/lib/models"
import { comparePassword, signToken } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const { email, password } = await req.json()

    if (!email || !password) {
      return fail("Email and password are required.")
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return fail("Invalid email or password.", 401)
    }

    const valid = await comparePassword(password, user.password)
    if (!valid) {
      return fail("Invalid email or password.", 401)
    }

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
