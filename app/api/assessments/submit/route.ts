import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import { Assessment, UserProgress } from "@/lib/models"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Authorization token required" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]

    let decoded: { userId: string; email?: string; role?: string }
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email?: string; role?: string }
    } catch {
      return NextResponse.json({ message: "Invalid or expired token" }, { status: 401 })
    }

    const { step, answers, score, timeSpent } = await request.json()

    if (!step || !answers || score === undefined) {
      return NextResponse.json({ message: "Step, answers, and score are required" }, { status: 400 })
    }

    let level = ""
    let status: "passed" | "failed" = "failed"
    let canProceed = false
    let certificateEarned = false

    if (step === 1) {
      if (score < 25) {
        status = "failed"
        level = "Failed"
      } else if (score >= 25 && score < 50) {
        status = "passed"
        level = "A1"
        certificateEarned = true
      } else if (score >= 50 && score < 75) {
        status = "passed"
        level = "A2"
        certificateEarned = true
      } else {
        status = "passed"
        level = "A2"
        certificateEarned = true
        canProceed = true
      }
    } else if (step === 2) {
      if (score < 25) {
        status = "passed"
        level = "A2"
      } else if (score >= 25 && score < 50) {
        status = "passed"
        level = "B1"
        certificateEarned = true
      } else if (score >= 50 && score < 75) {
        status = "passed"
        level = "B2"
        certificateEarned = true
      } else {
        status = "passed"
        level = "B2"
        certificateEarned = true
        canProceed = true
      }
    } else if (step === 3) {
      if (score < 25) {
        status = "passed"
        level = "B2"
      } else if (score >= 25 && score < 50) {
        status = "passed"
        level = "C1"
        certificateEarned = true
      } else {
        status = "passed"
        level = "C2"
        certificateEarned = true
      }
    }

    const assessment = await Assessment.create({
      userId: decoded.userId,
      step,
      answers,
      score,
      level,
      status,
      timeSpent: timeSpent || 0,
      completedAt: new Date(),
    })

    let userProgress = await UserProgress.findOne({ userId: decoded.userId })
    if (!userProgress) {
      userProgress = new UserProgress({
        userId: decoded.userId,
        currentLevel: level,
        currentStep: step === 1 && status === "failed" ? 1 : canProceed ? step + 1 : step,
        completedSteps: [],
        failedAtStep1: step === 1 && status === "failed",
        certificates: [],
        lastAssessmentDate: new Date(),
      })
    }

    if (status === "passed") {
      if (!userProgress.completedSteps.includes(step)) {
        userProgress.completedSteps.push(step)
      }
      userProgress.currentLevel = level
      if (step === 1) {
        userProgress.failedAtStep1 = false
      }
      if (canProceed) {
        userProgress.currentStep = Math.max(userProgress.currentStep || 1, step + 1)
      } else if (userProgress.currentStep < step) {
        userProgress.currentStep = step
      }
      if (certificateEarned && !userProgress.certificates.includes(level)) {
        userProgress.certificates.push(level)
      }
    } else if (step === 1) {
      userProgress.failedAtStep1 = true
    }

    userProgress.lastAssessmentDate = new Date()
    await userProgress.save()

    return NextResponse.json({
      message: "Assessment submitted successfully",
      assessment: {
        id: assessment._id.toString(),
        step,
        score,
        level,
        status,
        canProceed,
        certificateEarned,
      },
    })
  } catch (error) {
    console.error("Assessment submission error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
