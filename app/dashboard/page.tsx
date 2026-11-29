"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { getAccessToken } from "@/lib/client-auth"

function decodeRole(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1] || ""))
    return payload.role || null
  } catch {
    return null
  }
}

export default function DashboardRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      router.replace("/auth/login")
      return
    }

    const role = decodeRole(token)
    if (role === "admin") router.replace("/admin/dashboard")
    else if (role === "supervisor") router.replace("/supervisor/dashboard")
    else router.replace("/student/dashboard")
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center text-gray-600">Redirecting to your dashboard...</div>
  )
}
