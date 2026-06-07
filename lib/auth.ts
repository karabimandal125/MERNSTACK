import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import type { NextRequest } from "next/server"

const JWT_SECRET = process.env.JWT_SECRET || "brightsteps-dev-secret-change-me"

export type UserRole = "parent" | "doctor" | "babysitter" | "admin"

export interface JwtPayload {
  userId: string
  email: string
  role: UserRole
  name: string
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" })
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Extracts and verifies the user from the Authorization header (Bearer token).
 */
export function getAuthUser(req: NextRequest): JwtPayload | null {
  const authHeader = req.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }
  const token = authHeader.slice(7)
  return verifyToken(token)
}

/**
 * Helper that returns the user or throws an Unauthorized-style object.
 */
export function requireAuth(req: NextRequest, roles?: UserRole[]): JwtPayload {
  const user = getAuthUser(req)
  if (!user) {
    throw new AuthError("Unauthorized. Please log in.", 401)
  }
  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    throw new AuthError("Forbidden. You do not have permission to perform this action.", 403)
  }
  return user
}

export class AuthError extends Error {
  status: number
  constructor(message: string, status = 401) {
    super(message)
    this.status = status
    this.name = "AuthError"
  }
}
