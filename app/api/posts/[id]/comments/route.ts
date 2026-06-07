import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Comment } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const { content } = await req.json()
    if (!content) return fail("Comment cannot be empty.")
    const comment = await Comment.create({ post: id, author: auth.userId, content })
    const populated = await comment.populate("author", "name avatar role")
    return ok({ comment: populated }, 201)
  } catch (error) {
    return handleError(error)
  }
}
