import bcrypt from 'bcryptjs'
import mongoose, { InferSchemaType } from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student', required: true },
  skills: { type: [String], default: [] },
  careerInterests: { type: [String], default: [] },
  resetTokenHash: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false },
}, { timestamps: true })

userSchema.methods.comparePassword = function(password: string) {
  return bcrypt.compare(password, this.passwordHash)
}

export type UserDocument = InferSchemaType<typeof userSchema> & mongoose.Document & {
  comparePassword(password: string): Promise<boolean>
}

export const User = mongoose.model<UserDocument>('User', userSchema)
