import { type NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { connectDB } from "@/lib/mongodb"
import { PlatformSettings } from "@/lib/models"

async function getOrCreateSettings() {
  let settings = await PlatformSettings.findOne({ key: "default" })
  if (!settings) {
    settings = await PlatformSettings.create({ key: "default" })
  }
  return settings
}

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin"])
    if (!auth.payload) {
      return NextResponse.json({ message: auth.error }, { status: auth.status })
    }

    await connectDB()
    const settings = await getOrCreateSettings()

    return NextResponse.json({
      assessmentMinutesPerQuestion: settings.assessmentMinutesPerQuestion,
      questionsPerAssessment: settings.questionsPerAssessment,
      allowStep1Retake: settings.allowStep1Retake,
      supportEmail: settings.supportEmail,
    })
  } catch (error) {
    console.error("Settings get error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin"])
    if (!auth.payload) {
      return NextResponse.json({ message: auth.error }, { status: auth.status })
    }

    await connectDB()
    const body = await request.json()
    const settings = await getOrCreateSettings()

    if (body.assessmentMinutesPerQuestion !== undefined) {
      settings.assessmentMinutesPerQuestion = Number(body.assessmentMinutesPerQuestion)
    }
    if (body.questionsPerAssessment !== undefined) {
      settings.questionsPerAssessment = Number(body.questionsPerAssessment)
    }
    if (body.allowStep1Retake !== undefined) {
      settings.allowStep1Retake = Boolean(body.allowStep1Retake)
    }
    if (body.supportEmail !== undefined) {
      settings.supportEmail = String(body.supportEmail)
    }

    await settings.save()

    return NextResponse.json({
      message: "Settings saved",
      settings: {
        assessmentMinutesPerQuestion: settings.assessmentMinutesPerQuestion,
        questionsPerAssessment: settings.questionsPerAssessment,
        allowStep1Retake: settings.allowStep1Retake,
        supportEmail: settings.supportEmail,
      },
    })
  } catch (error) {
    console.error("Settings update error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
