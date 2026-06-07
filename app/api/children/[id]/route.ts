import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Child } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const child = await Child.findOne({ _id: id, parent: auth.userId })
    if (!child) return fail("Child not found.", 404)
    return ok({ child })
  } catch (error) {
    return handleError(error)
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const body = await req.json()
    const child = await Child.findOneAndUpdate({ _id: id, parent: auth.userId }, body, { new: true })
    if (!child) return fail("Child not found.", 404)
    return ok({ child })
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const child = await Child.findOneAndDelete({ _id: id, parent: auth.userId })
    if (!child) return fail("Child not found.", 404)
    return ok({ message: "Child deleted." })
  } catch (error) {
    return handleError(error)
  }
}
