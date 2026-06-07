import type { NextRequest } from "next/server"
import type { Model } from "mongoose"
import { connectToDatabase } from "@/lib/mongodb"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

interface FactoryOptions {
  model: Model<any>
  required?: string[]
  // optional hook to transform body before create/update
  transform?: (body: any) => any
}

/**
 * Creates GET (list) and POST (create) handlers for a parent-scoped resource.
 * All documents are automatically filtered by the authenticated parent.
 */
export function createCollectionHandlers({ model, required = [], transform }: FactoryOptions) {
  async function GET(req: NextRequest) {
    try {
      await connectToDatabase()
      const auth = requireAuth(req)
      const { searchParams } = new URL(req.url)
      const query: Record<string, unknown> = { parent: auth.userId }
      const childId = searchParams.get("child")
      if (childId) query.child = childId
      const items = await model.find(query).sort({ date: -1, createdAt: -1 })
      return ok({ items })
    } catch (error) {
      return handleError(error)
    }
  }

  async function POST(req: NextRequest) {
    try {
      await connectToDatabase()
      const auth = requireAuth(req)
      let body = await req.json()
      for (const field of required) {
        if (body[field] === undefined || body[field] === null || body[field] === "") {
          return fail(`Field "${field}" is required.`)
        }
      }
      if (transform) body = transform(body)
      const item = await model.create({ ...body, parent: auth.userId })
      return ok({ item }, 201)
    } catch (error) {
      return handleError(error)
    }
  }

  return { GET, POST }
}

/**
 * Creates GET/PUT/DELETE handlers for a single parent-scoped document.
 */
export function createItemHandlers({ model, transform }: FactoryOptions) {
  async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      await connectToDatabase()
      const auth = requireAuth(req)
      const { id } = await ctx.params
      const item = await model.findOne({ _id: id, parent: auth.userId })
      if (!item) return fail("Record not found.", 404)
      return ok({ item })
    } catch (error) {
      return handleError(error)
    }
  }

  async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      await connectToDatabase()
      const auth = requireAuth(req)
      const { id } = await ctx.params
      let body = await req.json()
      if (transform) body = transform(body)
      const item = await model.findOneAndUpdate({ _id: id, parent: auth.userId }, body, { new: true })
      if (!item) return fail("Record not found.", 404)
      return ok({ item })
    } catch (error) {
      return handleError(error)
    }
  }

  async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      await connectToDatabase()
      const auth = requireAuth(req)
      const { id } = await ctx.params
      const item = await model.findOneAndDelete({ _id: id, parent: auth.userId })
      if (!item) return fail("Record not found.", 404)
      return ok({ message: "Deleted." })
    } catch (error) {
      return handleError(error)
    }
  }

  return { GET, PUT, DELETE }
}
