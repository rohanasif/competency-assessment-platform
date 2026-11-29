"use client"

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

export function downloadCertificate(level: string, fullName = "Student") {
  const issued = new Date().toLocaleDateString()
  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Certificate ${level}</title>
<style>
  body{font-family:Georgia,serif;background:#f8fafc;margin:0;padding:40px;color:#0f172a}
  .card{max-width:720px;margin:0 auto;background:white;border:8px solid #1d4ed8;padding:48px;text-align:center}
  h1{font-size:36px;margin:0 0 8px;color:#1e3a8a}
  h2{font-size:28px;margin:24px 0 8px}
  p{font-size:18px;line-height:1.5;color:#334155}
  .level{display:inline-block;margin-top:16px;padding:8px 18px;border-radius:999px;background:#dbeafe;color:#1d4ed8;font-weight:700}
</style></head><body>
  <div class="card">
    <h1>Test_School</h1>
    <p>Digital Competency Assessment Platform</p>
    <h2>Certificate of Achievement</h2>
    <p>This certifies that</p>
    <h2>${fullName}</h2>
    <p>has successfully achieved competency level</p>
    <div class="level">${level}</div>
    <p style="margin-top:32px">Issued on ${issued}</p>
  </div>
</body></html>`

  const blob = new Blob([html], { type: "text/html" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `Test_School_Certificate_${level}.html`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
