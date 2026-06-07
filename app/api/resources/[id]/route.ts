import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Resource } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const { id } = await params
    const resource = await Resource.findById(id)
    if (!resource) return fail("Resource not found.", 404)
    return ok({ resource })
  } catch (error) {
    return handleError(error)
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    requireAuth(req, ["admin"])
    const { id } = await params
    const body = await req.json()
    const resource = await Resource.findByIdAndUpdate(id, body, { new: true })
    if (!resource) return fail("Resource not found.", 404)
    return ok({ resource })
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    requireAuth(req, ["admin"])
    const { id } = await params
    const resource = await Resource.findByIdAndDelete(id)
    if (!resource) return fail("Resource not found.", 404)
    return ok({ message: "Resource deleted." })
  } catch (error) {
    return handleError(error)
  }
}
