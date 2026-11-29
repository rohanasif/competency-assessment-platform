import { type NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { connectDB } from "@/lib/mongodb"
import { UserProgress } from "@/lib/models"

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuth(request)
    if (!auth.payload) {
      return NextResponse.json({ message: auth.error }, { status: auth.status })
    }

    await connectDB()

    let progress = await UserProgress.findOne({ userId: auth.payload.userId })
    if (!progress) {
      progress = await UserProgress.create({
        userId: auth.payload.userId,
        currentLevel: "Not Started",
        currentStep: 1,
        completedSteps: [],
        failedAtStep1: false,
        certificates: [],
      })
    }

    // Heal stale block flag if Step 1 was later completed/passed.
    if (progress.failedAtStep1 && progress.completedSteps?.includes(1)) {
      progress.failedAtStep1 = false
      await progress.save()
    }

    return NextResponse.json({
      currentLevel: progress.currentLevel,
      currentStep: progress.currentStep,
      completedSteps: progress.completedSteps,
      failedAtStep1: progress.failedAtStep1,
      certificates: progress.certificates,
      lastAssessmentDate: progress.lastAssessmentDate?.toISOString(),
    })
  } catch (error) {
    console.error("Progress fetch error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
