"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertCircle, Award, BookOpen, CheckCircle, Clock, Play, TrendingUp, XCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { authFetch, downloadCertificate, logoutAndRedirect } from "@/lib/client-auth"

interface UserProgress {
  currentLevel: string
  currentStep: number
  completedSteps: number[]
  failedAtStep1: boolean
  certificates: string[]
  lastAssessmentDate?: string
}

interface AssessmentHistory {
  id: string
  step: number
  score: number
  level: string
  completedAt: string
  status: "passed" | "failed"
}

export default function StudentDashboard() {
  const [userProgress, setUserProgress] = useState<UserProgress>({
    currentLevel: "Not Started",
    currentStep: 1,
    completedSteps: [],
    failedAtStep1: false,
    certificates: [],
  })
  const [assessmentHistory, setAssessmentHistory] = useState<AssessmentHistory[]>([])
  const [userName, setUserName] = useState("Student")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("accessToken")
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split(".")[1] || ""))
            if (payload.email) setUserName(String(payload.email).split("@")[0])
          } catch {
            // ignore decode errors
          }
        }

        const [progressRes, historyRes] = await Promise.all([
          authFetch("/api/users/me/progress"),
          authFetch("/api/users/me/assessments"),
        ])

        const progressData = await progressRes.json()
        const historyData = await historyRes.json()

        if (!progressRes.ok) throw new Error(progressData.message || "Failed to load progress")
        if (!historyRes.ok) throw new Error(historyData.message || "Failed to load history")

        setUserProgress(progressData)
        setAssessmentHistory(historyData.assessments || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard")
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const isBlockedAtStep1 = userProgress.failedAtStep1 && !userProgress.completedSteps.includes(1)

  const getStepStatus = (step: number) => {
    if (userProgress.completedSteps.includes(step)) return "completed"
    if (step === 1 && isBlockedAtStep1) return "failed"
    if (step === userProgress.currentStep && !isBlockedAtStep1) return "available"
    return "locked"
  }

  const getStepDescription = (step: number) => {
    switch (step) {
      case 1:
        return "Basic digital literacy (A1 & A2 levels)"
      case 2:
        return "Intermediate competencies (B1 & B2 levels)"
      case 3:
        return "Advanced expertise (C1 & C2 levels)"
      default:
        return ""
    }
  }

  const getLevelColor = (level: string) => {
    if (level.startsWith("A")) return "bg-green-100 text-green-800"
    if (level.startsWith("B")) return "bg-blue-100 text-blue-800"
    if (level.startsWith("C")) return "bg-purple-100 text-purple-800"
    return "bg-gray-100 text-gray-800"
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">Test_School</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {userName}</span>
              <Button variant="outline" size="sm" onClick={logoutAndRedirect}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Track your digital competency assessment progress</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Level</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userProgress.currentLevel}</div>
              <p className="text-xs text-muted-foreground">{userProgress.certificates.length} certificate(s) earned</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round((userProgress.completedSteps.length / 3) * 100)}%</div>
              <Progress value={(userProgress.completedSteps.length / 3) * 100} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Next Step</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {(() => {
                const allComplete = userProgress.completedSteps.length >= 3
                const title = allComplete ? "Complete" : isBlockedAtStep1 ? "Blocked" : `Step ${userProgress.currentStep}`
                const subtitle = allComplete
                  ? "All assessment steps finished"
                  : isBlockedAtStep1
                    ? "Failed at Step 1 — no retake"
                    : "Ready to take"
                return (
                  <>
                    <div className="text-2xl font-bold">{title}</div>
                    <p className="text-xs text-muted-foreground">{subtitle}</p>
                  </>
                )
              })()}
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Assessment Steps</h2>
            <div className="space-y-4">
              {[1, 2, 3].map((step) => {
                const status = getStepStatus(step)
                return (
                  <Card
                    key={step}
                    className={`${
                      status === "completed"
                        ? "border-green-200 bg-green-50"
                        : status === "failed"
                          ? "border-red-200 bg-red-50"
                          : status === "available"
                            ? "border-blue-200 bg-blue-50"
                            : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">Step {step}</CardTitle>
                        <div className="flex items-center space-x-2">
                          {status === "completed" && <CheckCircle className="h-5 w-5 text-green-600" />}
                          {status === "failed" && <XCircle className="h-5 w-5 text-red-600" />}
                          {status === "available" && <Play className="h-5 w-5 text-blue-600" />}
                          {status === "locked" && <AlertCircle className="h-5 w-5 text-gray-400" />}
                          <Badge
                            variant={
                              status === "completed"
                                ? "default"
                                : status === "failed"
                                  ? "destructive"
                                  : status === "available"
                                    ? "secondary"
                                    : "outline"
                            }
                          >
                            {status === "completed"
                              ? "Completed"
                              : status === "failed"
                                ? "Failed"
                                : status === "available"
                                  ? "Available"
                                  : "Locked"}
                          </Badge>
                        </div>
                      </div>
                      <CardDescription>{getStepDescription(step)}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {status === "available" && (
                        <Link href={`/student/assessment/${step}`}>
                          <Button className="w-full">Start Assessment</Button>
                        </Link>
                      )}
                      {status === "completed" && (
                        <div className="text-sm text-gray-600">
                          Completed
                          {userProgress.lastAssessmentDate
                            ? ` on ${new Date(userProgress.lastAssessmentDate).toLocaleDateString()}`
                            : ""}
                        </div>
                      )}
                      {status === "failed" && (
                        <Alert variant="destructive">
                          <AlertDescription>Assessment failed. No retake allowed for Step 1.</AlertDescription>
                        </Alert>
                      )}
                      {status === "locked" && (
                        <div className="text-sm text-gray-500">Complete previous steps to unlock</div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Certificates</h2>
            <div className="space-y-4">
              {userProgress.certificates.length > 0 ? (
                userProgress.certificates.map((cert) => (
                  <Card key={cert}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">Level {cert} Certificate</CardTitle>
                        <Badge className={getLevelColor(cert)}>{cert}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                          {userProgress.lastAssessmentDate
                            ? `Earned on ${new Date(userProgress.lastAssessmentDate).toLocaleDateString()}`
                            : "Earned certificate"}
                        </span>
                        <Button variant="outline" size="sm" onClick={() => downloadCertificate(cert, userName)}>
                          Download PDF
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-gray-500">
                      <Award className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>No certificates earned yet</p>
                      <p className="text-sm">Complete assessments to earn certificates</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mb-4 mt-8">Recent Activity</h2>
            <div className="space-y-4">
              {assessmentHistory.length > 0 ? (
                assessmentHistory.map((assessment) => (
                  <Card key={assessment.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Step {assessment.step} Assessment</p>
                          <p className="text-sm text-gray-600">
                            Score: {assessment.score}% - Level {assessment.level}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(assessment.completedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={assessment.status === "passed" ? "default" : "destructive"}>
                          {assessment.status === "passed" ? "Passed" : "Failed"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-gray-500">
                      <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>No assessment history</p>
                      <p className="text-sm">Your completed assessments will appear here</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
