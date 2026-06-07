import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { CommunityPost } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const post = await CommunityPost.findById(id)
    if (!post) return fail("Post not found.", 404)
    const idx = post.likes.findIndex((u: { toString: () => string }) => u.toString() === auth.userId)
    if (idx >= 0) {
      post.likes.splice(idx, 1)
    } else {
      post.likes.push(auth.userId)
    }
    await post.save()
    return ok({ likes: post.likes.length, liked: idx < 0 })
  } catch (error) {
    return handleError(error)
  }
}
