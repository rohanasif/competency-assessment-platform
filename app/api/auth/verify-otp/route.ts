import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { OTP, User } from "@/lib/models"

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const { email, otp } = await request.json()

    if (!email || !otp) {
      return NextResponse.json({ message: "Email and OTP are required" }, { status: 400 })
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    const otpRecord = await OTP.findOne({ email: normalizedEmail, otp: String(otp) })

    if (!otpRecord) {
      return NextResponse.json({ message: "Invalid or expired OTP" }, { status: 400 })
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await OTP.deleteOne({ _id: otpRecord._id })
      return NextResponse.json({ message: "OTP has expired" }, { status: 400 })
    }

    const user = await User.findOne({ email: normalizedEmail })
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    user.isVerified = true
    await user.save()
    await OTP.deleteMany({ email: normalizedEmail })

    return NextResponse.json({
      message: "Email verified successfully",
    })
  } catch (error) {
    console.error("OTP verification error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
