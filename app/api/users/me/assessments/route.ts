import { type NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { connectDB } from "@/lib/mongodb"
import { Assessment } from "@/lib/models"

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuth(request)
    if (!auth.payload) {
      return NextResponse.json({ message: auth.error }, { status: auth.status })
    }

    await connectDB()

    const assessments = await Assessment.find({ userId: auth.payload.userId })
      .sort({ completedAt: -1 })
      .limit(20)

    return NextResponse.json({
      assessments: assessments.map((a) => ({
        id: a._id.toString(),
        step: a.step,
        score: a.score,
        level: a.level,
        status: a.status,
        completedAt: a.completedAt?.toISOString?.() || new Date(a.completedAt).toISOString(),
      })),
    })
  } catch (error) {
    console.error("Assessments fetch error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
