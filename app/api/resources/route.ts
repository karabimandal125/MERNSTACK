import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Resource } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const { searchParams } = new URL(req.url)
    const category = searchParams.get("category")
    const search = searchParams.get("search")
    const type = searchParams.get("type")
    const query: Record<string, unknown> = {}
    if (category && category !== "all") query.category = category
    if (type && type !== "all") query.type = type
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ]
    }
    const resources = await Resource.find(query).sort({ createdAt: -1 })
    return ok({ resources })
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req, ["admin"])
    const body = await req.json()
    if (!body.title || !body.content) return fail("Title and content are required.")
    const resource = await Resource.create({
      ...body,
      author: auth.userId,
      authorName: auth.name,
      excerpt: body.excerpt || body.content.slice(0, 160),
    })
    return ok({ resource }, 201)
  } catch (error) {
    return handleError(error)
  }
}
