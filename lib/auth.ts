import { type NextRequest } from "next/server"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export type AuthPayload = {
  userId: string
  email: string
  role: "admin" | "student" | "supervisor"
}

export function getAuthPayload(request: NextRequest): AuthPayload | null {
  const authHeader = request.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) {
    return null
  }

  try {
    return jwt.verify(authHeader.split(" ")[1], JWT_SECRET) as AuthPayload
  } catch {
    return null
  }
}

export function requireAuth(request: NextRequest, roles?: Array<AuthPayload["role"]>) {
  const payload = getAuthPayload(request)
  if (!payload) {
    return { error: "Authorization token required", status: 401 as const, payload: null }
  }
  if (roles && !roles.includes(payload.role)) {
    return { error: "Forbidden", status: 403 as const, payload: null }
  }
  return { error: null, status: 200 as const, payload }
}
