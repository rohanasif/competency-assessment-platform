"use client"

export { downloadCertificate } from "@/lib/certificate"

export function getAccessToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("accessToken")
}

export function clearAuth() {
  localStorage.removeItem("accessToken")
  localStorage.removeItem("refreshToken")
}

export function logoutAndRedirect() {
  clearAuth()
  window.location.href = "/auth/login"
}

export async function authFetch(input: string, init: RequestInit = {}) {
  const token = getAccessToken()
  const headers = new Headers(init.headers || {})
  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json")
  }

  const response = await fetch(input, { ...init, headers })
  if (response.status === 401) {
    clearAuth()
    window.location.href = "/auth/login"
  }
  return response
}
