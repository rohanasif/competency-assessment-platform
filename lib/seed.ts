import bcrypt from "bcryptjs"
import { User } from "@/lib/models"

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
    const existing = await User.findOne({ email: demo.email })
    const hashedPassword = await bcrypt.hash(demo.password, 10)

    if (!existing) {
      await User.create({
        ...demo,
        password: hashedPassword,
        isVerified: true,
      })
      continue
    }

    // Keep demo accounts usable after migrating off the broken mock hash.
    existing.firstName = demo.firstName
    existing.lastName = demo.lastName
    existing.role = demo.role
    existing.isVerified = true
    existing.password = hashedPassword
    await existing.save()
  }
}
