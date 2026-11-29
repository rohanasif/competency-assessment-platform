import { type NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { connectDB } from "@/lib/mongodb"
import { Assessment, User, UserProgress } from "@/lib/models"

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin", "supervisor"])
    if (!auth.payload) {
      return NextResponse.json({ message: auth.error }, { status: auth.status })
    }

    await connectDB()

    const [users, assessments, progressDocs] = await Promise.all([
      User.find().sort({ createdAt: -1 }),
      Assessment.find().sort({ completedAt: -1 }).limit(100),
      UserProgress.find(),
    ])

    const progressByUser = new Map(progressDocs.map((p) => [p.userId.toString(), p]))
    const assessmentCountByUser = assessments.reduce<Record<string, number>>((acc, a) => {
      const id = a.userId.toString()
      acc[id] = (acc[id] || 0) + 1
      return acc
    }, {})

    const usersPayload = users.map((u) => {
      const progress = progressByUser.get(u._id.toString())
      return {
        id: u._id.toString(),
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        role: u.role,
        isVerified: u.isVerified,
        currentLevel: progress?.currentLevel || "Not Started",
        lastActive: (u as any).updatedAt?.toISOString?.() || new Date().toISOString(),
        status: u.isVerified ? "active" : "inactive",
        assessmentsCompleted: assessmentCountByUser[u._id.toString()] || 0,
      }
    })

    const userMap = new Map(users.map((u) => [u._id.toString(), u]))
    const assessmentsPayload = await Promise.all(
      assessments.map(async (a) => {
        const user = userMap.get(a.userId.toString())
        return {
          id: a._id.toString(),
          userId: a.userId.toString(),
          userName: user ? `${user.firstName} ${user.lastName}` : "Unknown User",
          step: a.step,
          score: a.score,
          level: a.level,
          status: a.status,
          completedAt: a.completedAt?.toISOString?.() || new Date(a.completedAt).toISOString(),
        }
      }),
    )

    const totalCertificates = progressDocs.reduce((sum, p) => sum + (p.certificates?.length || 0), 0)
    const averageScore =
      assessments.length > 0
        ? Math.round((assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length) * 10) / 10
        : 0
    const passed = assessments.filter((a) => a.status === "passed").length
    const completionRate =
      assessments.length > 0 ? Math.round((passed / assessments.length) * 1000) / 10 : 0

    const levelDistribution = ["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => ({
      level,
      count: progressDocs.filter((p) => p.currentLevel === level).length,
    }))

    const stepDistribution = [1, 2, 3].map((step) => ({
      step: `Step ${step}`,
      count: assessments.filter((a) => a.step === step).length,
    }))

    return NextResponse.json({
      stats: {
        totalUsers: users.length,
        totalAssessments: assessments.length,
        totalCertificates,
        averageScore,
        activeUsers: users.filter((u) => u.isVerified).length,
        completionRate,
      },
      users: usersPayload,
      assessments: assessmentsPayload,
      analytics: {
        levelDistribution,
        stepDistribution,
      },
    })
  } catch (error) {
    console.error("Admin overview error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
