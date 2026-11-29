import bcrypt from "bcryptjs"
import { User, UserProgress } from "@/lib/models"

const DEMO_USERS = [
  {
    email: "admin@testschool.com",
    password: "admin123",
    firstName: "Admin",
    lastName: "User",
    role: "admin" as const,
  },
  {
    email: "student@testschool.com",
    password: "student123",
    firstName: "Student",
    lastName: "User",
    role: "student" as const,
  },
  {
    email: "supervisor@testschool.com",
    password: "supervisor123",
    firstName: "Supervisor",
    lastName: "User",
    role: "supervisor" as const,
  },
]

/** Upsert README demo accounts with correct password hashes. */
export async function ensureDemoUsers() {
  for (const demo of DEMO_USERS) {
    const hashedPassword = await bcrypt.hash(demo.password, 10)
    const user = await User.findOneAndUpdate(
      { email: demo.email },
      {
        firstName: demo.firstName,
        lastName: demo.lastName,
        role: demo.role,
        isVerified: true,
        password: hashedPassword,
        email: demo.email,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )

    // Ensure progress docs exist for demo accounts without wiping earned history.
    const existingProgress = await UserProgress.findOne({ userId: user._id })
    if (!existingProgress) {
      await UserProgress.create({
        userId: user._id,
        currentLevel: "Not Started",
        currentStep: 1,
        completedSteps: [],
        failedAtStep1: false,
        certificates: [],
      })
    }
  }
}
