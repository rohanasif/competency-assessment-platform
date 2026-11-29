import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { OTP, User } from "@/lib/models"

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 })
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    const user = await User.findOne({ email: normalizedEmail })
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    if (user.isVerified) {
      return NextResponse.json({ message: "User is already verified" }, { status: 400 })
    }

    await OTP.deleteMany({ email: normalizedEmail })

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    await OTP.create({
      email: normalizedEmail,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    })

    console.log(`Resending OTP ${otp} to ${normalizedEmail}`)

    return NextResponse.json({
      message: "OTP sent successfully",
    })
  } catch (error) {
    console.error("Resend OTP error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
