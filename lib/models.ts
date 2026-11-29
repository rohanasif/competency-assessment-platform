import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose"

const UserSchema = new Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "student", "supervisor"], default: "student" },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true },
)

const OTPSchema = new Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  otp: { type: String, required: true },
  expiresAt: { type: Date, required: true },
})

const AssessmentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  step: { type: Number, required: true },
  answers: { type: Schema.Types.Mixed, default: {} },
  score: { type: Number, required: true },
  level: { type: String, required: true },
  status: { type: String, enum: ["passed", "failed"], required: true },
  timeSpent: { type: Number, default: 0 },
  completedAt: { type: Date, default: Date.now },
})

const UserProgressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    currentLevel: { type: String, default: "Not Started" },
    currentStep: { type: Number, default: 1 },
    completedSteps: { type: [Number], default: [] },
    failedAtStep1: { type: Boolean, default: false },
    certificates: { type: [String], default: [] },
    lastAssessmentDate: { type: Date },
  },
  { timestamps: true },
)

const PasswordResetSchema = new Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  otp: { type: String, required: true },
  expiresAt: { type: Date, required: true },
})

const PlatformSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    assessmentMinutesPerQuestion: { type: Number, default: 1 },
    questionsPerAssessment: { type: Number, default: 44 },
    allowStep1Retake: { type: Boolean, default: false },
    supportEmail: { type: String, default: "support@testschool.com" },
  },
  { timestamps: true },
)

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: mongoose.Types.ObjectId }
export type OTPDoc = InferSchemaType<typeof OTPSchema> & { _id: mongoose.Types.ObjectId }
export type AssessmentDoc = InferSchemaType<typeof AssessmentSchema> & { _id: mongoose.Types.ObjectId }
export type UserProgressDoc = InferSchemaType<typeof UserProgressSchema> & { _id: mongoose.Types.ObjectId }
export type PasswordResetDoc = InferSchemaType<typeof PasswordResetSchema> & { _id: mongoose.Types.ObjectId }
export type PlatformSettingsDoc = InferSchemaType<typeof PlatformSettingsSchema> & {
  _id: mongoose.Types.ObjectId
}

export const User: Model<UserDoc> = mongoose.models.User || mongoose.model<UserDoc>("User", UserSchema)
export const OTP: Model<OTPDoc> = mongoose.models.OTP || mongoose.model<OTPDoc>("OTP", OTPSchema)
export const Assessment: Model<AssessmentDoc> =
  mongoose.models.Assessment || mongoose.model<AssessmentDoc>("Assessment", AssessmentSchema)
export const UserProgress: Model<UserProgressDoc> =
  mongoose.models.UserProgress || mongoose.model<UserProgressDoc>("UserProgress", UserProgressSchema)
export const PasswordReset: Model<PasswordResetDoc> =
  mongoose.models.PasswordReset || mongoose.model<PasswordResetDoc>("PasswordReset", PasswordResetSchema)
export const PlatformSettings: Model<PlatformSettingsDoc> =
  mongoose.models.PlatformSettings ||
  mongoose.model<PlatformSettingsDoc>("PlatformSettings", PlatformSettingsSchema)
