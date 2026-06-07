import { NextResponse } from "next/server"
import { AuthError } from "./auth"

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status })
}

export function handleError(error: unknown) {
  if (error instanceof AuthError) {
    return fail(error.message, error.status)
  }
  const message = error instanceof Error ? error.message : "Something went wrong"
  console.error("[v0] API error:", message)
  return fail(message, 500)
}
