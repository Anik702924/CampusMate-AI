import { Router } from 'express'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { User } from '../models/User'
import { requireAuth, type AuthRequest } from '../middleware/auth'

const router = Router()

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  }
}

function signToken(user: { _id: unknown; role: string }) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is required')
  return jwt.sign({ id: String(user._id), role: user.role }, secret, { expiresIn: '7d' })
}

function requireJwtSecret(res: import('express').Response) {
  if (process.env.JWT_SECRET) return true
  res.status(503).json({
    success: false,
    error: 'Authentication is not configured. Set JWT_SECRET in server/.env.',
  })
  return false
}

router.post('/register', async (req, res) => {
  if (!requireJwtSecret(res)) return
  const data = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().transform(v => v.toLowerCase()),
    password: z.string().min(8).max(128),
  }).parse(req.body)
  const exists = await User.findOne({ email: data.email })
  if (exists) return res.status(409).json({ success: false, error: 'An account with this email already exists' })
  const passwordHash = await bcrypt.hash(data.password, 12)
  const user = await User.create({ name: data.name, email: data.email, passwordHash })
  res.cookie('token', signToken(user), cookieOptions())
  res.status(201).json({ success: true, data: { id: user._id, name: user.name, email: user.email, role: user.role } })
})

router.post('/login', async (req, res) => {
  if (!requireJwtSecret(res)) return
  const data = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body)
  const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash')
  if (!user || !(await user.comparePassword(data.password))) return res.status(401).json({ success: false, error: 'Invalid email or password' })
  res.cookie('token', signToken(user), cookieOptions())
  res.json({ success: true, data: { id: user._id, name: user.name, email: user.email, role: user.role } })
})

router.post('/logout', (_req, res) => {
  res.clearCookie('token', cookieOptions())
  res.json({ success: true })
})

router.post('/forgot-password', async (req, res) => {
  const { email } = z.object({ email: z.string().email() }).parse(req.body)
  const user = await User.findOne({ email: email.toLowerCase() }).select('+resetTokenHash +resetTokenExpires')
  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex')
    user.resetTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000)
    await user.save()
  }
  res.json({ success: true, message: 'If an account exists for this email, reset instructions were sent.' })
})

router.post('/reset-password', async (req, res) => {
  const data = z.object({ token: z.string().min(32), password: z.string().min(8).max(128) }).parse(req.body)
  const hash = crypto.createHash('sha256').update(data.token).digest('hex')
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } }).select('+passwordHash +resetTokenHash +resetTokenExpires')
  if (!user) return res.status(400).json({ success: false, error: 'Reset token is invalid or expired' })
  user.passwordHash = await bcrypt.hash(data.password, 12)
  user.resetTokenHash = undefined
  user.resetTokenExpires = undefined
  await user.save()
  res.json({ success: true, message: 'Password reset successfully' })
})

router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  const user = await User.findById(req.user?.id)
  if (!user) return res.status(404).json({ success: false, error: 'User not found' })
  res.json({ success: true, data: { id: user._id, name: user.name, email: user.email, role: user.role, skills: user.skills, careerInterests: user.careerInterests } })
})

router.patch('/me', requireAuth, async (req: AuthRequest, res) => {
  const data = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    email: z.string().trim().email().transform(value => value.toLowerCase()).optional(),
    skills: z.array(z.string().trim().min(1)).max(100).optional(),
    careerInterests: z.array(z.string().trim().min(1)).max(100).optional(),
  }).parse(req.body)
  const user = await User.findByIdAndUpdate(req.user?.id, data, { new: true, runValidators: true })
  if (!user) return res.status(404).json({ success: false, error: 'User not found' })
  res.json({ success: true, data: { id: user._id, name: user.name, email: user.email, role: user.role, skills: user.skills, careerInterests: user.careerInterests } })
})

router.post('/change-password', requireAuth, async (req: AuthRequest, res) => {
  const data = z.object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z.string().min(8).max(128),
  }).refine(value => value.currentPassword !== value.newPassword, {
    path: ['newPassword'],
    message: 'New password must be different from the current password',
  }).parse(req.body)
  const user = await User.findById(req.user?.id).select('+passwordHash')
  if (!user) return res.status(404).json({ success: false, error: 'User not found' })
  if (!(await user.comparePassword(data.currentPassword))) {
    return res.status(400).json({ success: false, error: 'Current password is incorrect' })
  }
  user.passwordHash = await bcrypt.hash(data.newPassword, 12)
  await user.save()
  res.json({ success: true, message: 'Password updated successfully' })
})

export default router
