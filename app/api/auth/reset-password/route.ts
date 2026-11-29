import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { connectDB } from "@/lib/mongodb"
import { PasswordReset, User } from "@/lib/models"

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const { email, otp, password } = await request.json()

    if (!email || !otp || !password) {
      return NextResponse.json({ message: "Email, OTP, and password are required" }, { status: 400 })
    }

    if (String(password).length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters long" }, { status: 400 })
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    const reset = await PasswordReset.findOne({ email: normalizedEmail, otp: String(otp) })
    if (!reset) {
      return NextResponse.json({ message: "Invalid or expired reset code" }, { status: 400 })
    }

    if (new Date() > new Date(reset.expiresAt)) {
      await PasswordReset.deleteOne({ _id: reset._id })
      return NextResponse.json({ message: "Reset code has expired" }, { status: 400 })
    }

    const user = await User.findOne({ email: normalizedEmail })
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    user.password = await bcrypt.hash(password, 10)
    await user.save()
    await PasswordReset.deleteMany({ email: normalizedEmail })

    return NextResponse.json({ message: "Password reset successfully" })
  } catch (error) {
    console.error("Reset password error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
