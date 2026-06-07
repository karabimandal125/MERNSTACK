import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { CommunityPost } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const { searchParams } = new URL(req.url)
    const category = searchParams.get("category")
    const search = searchParams.get("search")
    const query: Record<string, unknown> = {}
    if (category && category !== "all") query.category = category
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ]
    }
    const posts = await CommunityPost.find(query)
      .populate("author", "name avatar role")
      .sort({ createdAt: -1 })
    return ok({ posts })
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { title, content, category } = await req.json()
    if (!title || !content) return fail("Title and content are required.")
    const post = await CommunityPost.create({ title, content, category, author: auth.userId })
    const populated = await post.populate("author", "name avatar role")
    return ok({ post: populated }, 201)
  } catch (error) {
    return handleError(error)
  }
}
