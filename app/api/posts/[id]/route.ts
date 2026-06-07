import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { CommunityPost, Comment } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const { id } = await params
    const post = await CommunityPost.findById(id).populate("author", "name avatar role")
    if (!post) return fail("Post not found.", 404)
    const comments = await Comment.find({ post: id }).populate("author", "name avatar role").sort({ createdAt: 1 })
    return ok({ post, comments })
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
    const post = await CommunityPost.findById(id)
    if (!post) return fail("Post not found.", 404)
    if (post.author.toString() !== auth.userId && auth.role !== "admin") {
      return fail("You can only edit your own posts.", 403)
    }
    post.title = body.title ?? post.title
    post.content = body.content ?? post.content
    post.category = body.category ?? post.category
    await post.save()
    return ok({ post })
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { id } = await params
    const post = await CommunityPost.findById(id)
    if (!post) return fail("Post not found.", 404)
    if (post.author.toString() !== auth.userId && auth.role !== "admin") {
      return fail("You can only delete your own posts.", 403)
    }
    await post.deleteOne()
    await Comment.deleteMany({ post: id })
    return ok({ message: "Post deleted." })
  } catch (error) {
    return handleError(error)
  }
}
