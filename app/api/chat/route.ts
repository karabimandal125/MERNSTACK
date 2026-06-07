import type { NextRequest } from "next/server"
import { generateText } from "ai"
import { connectToDatabase } from "@/lib/mongodb"
import { ChatHistory } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, fail, handleError } from "@/lib/api-helpers"

const SYSTEM_PROMPT = `You are BrightSteps AI, a warm, knowledgeable parenting assistant.
You help parents with child development, nutrition, health, sleep, behavior and education questions.
Give practical, evidence-informed, supportive advice in a friendly tone.
Keep answers concise and easy to scan. Use short paragraphs or bullet points.
Always remind parents to consult a pediatrician for medical emergencies or serious concerns.`

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const history = await ChatHistory.find({ user: auth.userId }).sort({ createdAt: 1 }).limit(100)
    return ok({ history })
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const { message } = await req.json()
    if (!message) return fail("Message is required.")

    // store user message
    await ChatHistory.create({ user: auth.userId, role: "user", content: message })

    // recent context
    const recent = await ChatHistory.find({ user: auth.userId }).sort({ createdAt: -1 }).limit(10)
    const contextMessages = recent
      .reverse()
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }))

    const { text } = await generateText({
      model: "google/gemini-2.5-flash",
      system: SYSTEM_PROMPT,
      messages: contextMessages,
    })

    await ChatHistory.create({ user: auth.userId, role: "assistant", content: text })

    return ok({ reply: text })
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    await ChatHistory.deleteMany({ user: auth.userId })
    return ok({ message: "Chat history cleared." })
  } catch (error) {
    return handleError(error)
  }
}
