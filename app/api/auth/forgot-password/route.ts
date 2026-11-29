import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { PasswordReset, User } from "@/lib/models"

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 })
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    const user = await User.findOne({ email: normalizedEmail })

    // Always return success to avoid email enumeration
    if (!user) {
      return NextResponse.json({
        message: "If an account exists for that email, a reset code has been sent.",
      })
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    await PasswordReset.deleteMany({ email: normalizedEmail })
    await PasswordReset.create({
      email: normalizedEmail,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    })

    console.log(`Password reset OTP ${otp} for ${normalizedEmail}`)

    return NextResponse.json({
      message: "If an account exists for that email, a reset code has been sent.",
    })
  } catch (error) {
    console.error("Forgot password error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
