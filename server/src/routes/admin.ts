import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireAdmin, type AuthRequest } from '../middleware/auth'
import { User } from '../models/User'
import { AcademicNotice, Assignment, QuizAttempt } from '../models/Academic'

const router = Router()
router.use(requireAuth, requireAdmin)

router.get('/users', async (_req, res) => {
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(500)
  res.json({ success: true, data: users })
})

router.patch('/users/:id', async (req, res) => {
  const data = z.object({ role: z.enum(['student','admin']).optional(), name: z.string().trim().min(2).max(100).optional() }).parse(req.body)
  const user = await User.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true })
  if (!user) return res.status(404).json({ success: false, error: 'User not found' })
  res.json({ success: true, data: user })
})

router.get('/usage', async (_req, res) => {
  const [users, assignments, quizAttempts, notices] = await Promise.all([
    User.countDocuments(), Assignment.countDocuments(), QuizAttempt.countDocuments(), AcademicNotice.countDocuments(),
  ])
  res.json({ success: true, data: { users, assignments, quizAttempts, notices } })
})

router.post('/notices', async (req: AuthRequest, res) => {
  const data = z.object({ title: z.string().min(1).max(200), body: z.string().min(1).max(10000) }).parse(req.body)
  const notice = await AcademicNotice.create({ ...data, publishedBy: req.user?.id })
  res.status(201).json({ success: true, data: notice })
})

router.patch('/notices/:id', async (req: AuthRequest, res) => {
  const data = z.object({ title: z.string().min(1).max(200).optional(), body: z.string().min(1).max(10000).optional() }).parse(req.body)
  const notice = await AcademicNotice.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true })
  if (!notice) return res.status(404).json({ success: false, error: 'Notice not found' })
  res.json({ success: true, data: notice })
})

router.delete('/notices/:id', async (_req, res) => {
  const notice = await AcademicNotice.findByIdAndDelete(_req.params.id)
  if (!notice) return res.status(404).json({ success: false, error: 'Notice not found' })
  res.json({ success: true })
})

export default router
