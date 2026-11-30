import { Router } from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import { Assignment, Note, Quiz, QuizAttempt, StudyPlan, StudyTask } from '../models/Academic'
import { requireAuth, type AuthRequest } from '../middleware/auth'

const router = Router()
router.use(requireAuth)

async function paginate(model: any, req: AuthRequest) {
  const page = Math.max(Number(req.query.page) || 1, 1)
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100)
  const where = { user: req.user?.id }
  const [items, total] = await Promise.all([model.find(where).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), model.countDocuments(where)])
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

router.get('/assignments', async (req: AuthRequest, res) => res.json({ success: true, data: await paginate(Assignment, req) }))
router.post('/assignments', async (req: AuthRequest, res) => {
  const data = z.object({ title: z.string().min(1).max(200), subject: z.string().min(1).max(100), description: z.string().max(5000).optional(), deadline: z.coerce.date(), priority: z.enum(['low','medium','high']).optional() }).parse(req.body)
  const item = await Assignment.create({ ...data, user: req.user?.id })
  res.status(201).json({ success: true, data: item })
})
router.patch('/assignments/:id', async (req: AuthRequest, res) => {
  const data = z.object({ title: z.string().min(1).max(200).optional(), subject: z.string().min(1).max(100).optional(), description: z.string().max(5000).optional(), deadline: z.coerce.date().optional(), priority: z.enum(['low','medium','high']).optional(), completed: z.boolean().optional() }).parse(req.body)
  const item = await Assignment.findOneAndUpdate({ _id: req.params.id, user: req.user?.id }, data, { new: true, runValidators: true })
  if (!item) return res.status(404).json({ success: false, error: 'Assignment not found' })
  res.json({ success: true, data: item })
})
router.delete('/assignments/:id', async (req: AuthRequest, res) => {
  const item = await Assignment.findOneAndDelete({ _id: req.params.id, user: req.user?.id })
  if (!item) return res.status(404).json({ success: false, error: 'Assignment not found' })
  res.json({ success: true })
})

router.get('/calendar', async (req: AuthRequest, res) => {
  const month = z.string().regex(/^\d{4}-\d{2}$/).parse(req.query.month)
  const [yearText, monthText] = month.split('-')
  const year = Number(yearText)
  const monthIndex = Number(monthText) - 1
  if (monthIndex < 0 || monthIndex > 11) {
    return res.status(400).json({ success: false, error: 'Month must be between 01 and 12' })
  }
  const start = new Date(Date.UTC(year, monthIndex, 1))
  const end = new Date(Date.UTC(year, monthIndex + 1, 1))
  const user = req.user?.id
  const [assignments, tasks] = await Promise.all([
    Assignment.find({ user, deadline: { $gte: start, $lt: end } }).sort({ deadline: 1 }).lean(),
    StudyTask.find({ user, date: { $gte: start, $lt: end } }).sort({ date: 1 }).lean(),
  ])
  const events = [
    ...assignments.map(item => ({
      id: String(item._id),
      type: 'assignment' as const,
      title: item.title,
      subject: item.subject,
      date: item.deadline.toISOString().slice(0, 10),
      completed: item.completed,
      priority: item.priority,
    })),
    ...tasks.map(item => ({
      id: String(item._id),
      type: 'study-task' as const,
      title: item.title,
      subject: item.subject ?? '',
      date: item.date.toISOString().slice(0, 10),
      completed: item.completed,
      priority: item.priority,
      durationMinutes: item.durationMinutes,
    })),
  ].sort((a, b) => a.date.localeCompare(b.date))
  res.json({ success: true, data: { events } })
})

router.get('/notes', async (req: AuthRequest, res) => res.json({ success: true, data: await paginate(Note, req) }))
router.post('/notes', async (req: AuthRequest, res) => {
  const data = z.object({ title: z.string().min(1).max(200), content: z.string().max(50000).optional(), subject: z.string().max(100).optional(), tags: z.array(z.string().max(50)).max(30).optional(), pinned: z.boolean().optional() }).parse(req.body)
  const item = await Note.create({ ...data, user: req.user?.id })
  res.status(201).json({ success: true, data: item })
})
router.patch('/notes/:id', async (req: AuthRequest, res) => {
  const data = z.object({ title: z.string().min(1).max(200).optional(), content: z.string().max(50000).optional(), subject: z.string().max(100).optional(), tags: z.array(z.string().max(50)).max(30).optional(), pinned: z.boolean().optional() }).parse(req.body)
  const item = await Note.findOneAndUpdate({ _id: req.params.id, user: req.user?.id }, data, { new: true, runValidators: true })
  if (!item) return res.status(404).json({ success: false, error: 'Note not found' })
  res.json({ success: true, data: item })
})
router.delete('/notes/:id', async (req: AuthRequest, res) => {
  const item = await Note.findOneAndDelete({ _id: req.params.id, user: req.user?.id })
  if (!item) return res.status(404).json({ success: false, error: 'Note not found' })
  res.json({ success: true })
})

router.get('/study-plans', async (req: AuthRequest, res) => res.json({ success: true, data: await paginate(StudyPlan, req) }))
router.get('/study-plans/:id/tasks', async (req: AuthRequest, res) => {
  const plan = await StudyPlan.findOne({ _id: req.params.id, user: req.user?.id })
  if (!plan) return res.status(404).json({ success: false, error: 'Study plan not found' })
  const tasks = await StudyTask.find({ user: req.user?.id, plan: plan._id }).sort({ date: 1 })
  res.json({ success: true, data: { plan, tasks } })
})
router.post('/study-plans', async (req: AuthRequest, res) => {
  const data = z.object({ title: z.string().min(1).max(200), subjects: z.array(z.string()).min(1), examDate: z.coerce.date().optional(), dailyHours: z.number().min(.25).max(24) }).parse(req.body)
  const plan = await StudyPlan.create({ ...data, user: req.user?.id })
  res.status(201).json({ success: true, data: plan })
})

router.patch('/study-tasks/:id', async (req: AuthRequest, res) => {
  const data = z.object({ completed: z.boolean() }).parse(req.body)
  const task = await StudyTask.findOneAndUpdate(
    { _id: req.params.id, user: req.user?.id },
    data,
    { new: true, runValidators: true },
  )
  if (!task) return res.status(404).json({ success: false, error: 'Study task not found' })
  res.json({ success: true, data: task })
})

router.post('/quizzes/:id/attempt', async (req: AuthRequest, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user?.id }).select('+questions.correctIndex')
  if (!quiz) return res.status(404).json({ success: false, error: 'Quiz not found' })
  const { answers } = z.object({ answers: z.array(z.number().int().nonnegative()) }).parse(req.body)
  if (answers.length !== quiz.questions.length || answers.some((answer, index) => answer >= quiz.questions[index].options.length)) {
    return res.status(400).json({ success: false, error: 'Submit one valid answer for every question' })
  }
  let score = 0
  quiz.questions.forEach((q: any, i: number) => { if (answers[i] === q.correctIndex) score++ })
  const attempt = await QuizAttempt.create({ user: req.user?.id, quiz: quiz._id, answers, score, total: quiz.questions.length })
  const review = quiz.questions.map((question: any, index: number) => ({
    correctIndex: question.correctIndex,
    explanation: question.explanation,
    selectedIndex: answers[index],
  }))
  res.status(201).json({ success: true, data: { attempt, score, total: quiz.questions.length, review } })
})

router.get('/quiz-history', async (req: AuthRequest, res) => {
  const attempts = await QuizAttempt.find({ user: req.user?.id })
    .populate({ path: 'quiz', select: 'subject topic difficulty' })
    .sort({ createdAt: -1 })
    .limit(100)
  res.json({ success: true, data: attempts })
})

router.get('/progress', async (req: AuthRequest, res) => {
  const user = new mongoose.Types.ObjectId(req.user!.id)
  const now = new Date()
  const weekStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  weekStart.setUTCDate(weekStart.getUTCDate() - ((weekStart.getUTCDay() + 6) % 7))
  const nextWeekStart = new Date(weekStart)
  nextWeekStart.setUTCDate(nextWeekStart.getUTCDate() + 7)
  const today = now.toISOString().slice(0, 10)
  const yesterdayDate = new Date(`${today}T00:00:00.000Z`)
  yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1)
  const yesterday = yesterdayDate.toISOString().slice(0, 10)

  const [assignments, completedAssignments, quizStats, [taskStats]] = await Promise.all([
    Assignment.countDocuments({ user }),
    Assignment.countDocuments({ user, completed: true }),
    QuizAttempt.aggregate([
      { $match: { user } },
      {
        $group: {
          _id: null,
          attempts: { $sum: 1 },
          averagePercent: {
            $avg: {
              $cond: [
                { $gt: ['$total', 0] },
                { $multiply: [{ $divide: ['$score', '$total'] }, 100] },
                null,
              ],
            },
          },
        },
      },
    ]),
    StudyTask.aggregate([
      { $match: { user } },
      {
        $facet: {
          subjects: [{
            $group: {
              _id: { $ifNull: ['$subject', 'Other'] },
              total: { $sum: 1 },
              completed: { $sum: { $cond: ['$completed', 1, 0] } },
            },
          }],
          completedDates: [
            { $match: { completed: true } },
            {
              $group: {
                _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'UTC' } },
                minutes: { $sum: '$durationMinutes' },
              },
            },
          ],
          weeklyMinutes: [
            { $match: { completed: true, date: { $gte: weekStart, $lt: nextWeekStart } } },
            { $group: { _id: null, minutes: { $sum: '$durationMinutes' } } },
          ],
        },
      },
    ]),
  ])

  const completedDates = new Set((taskStats?.completedDates ?? []).map((item: { _id: string }) => item._id))
  let streakDays = 0
  const streakEnd = completedDates.has(today) ? today : yesterday
  if (completedDates.has(streakEnd)) {
    const cursor = new Date(`${streakEnd}T00:00:00.000Z`)
    while (completedDates.has(cursor.toISOString().slice(0, 10))) {
      streakDays++
      cursor.setUTCDate(cursor.getUTCDate() - 1)
    }
  }

  const subjects = (taskStats?.subjects ?? []).map((item: { _id: string; total: number; completed: number }) => ({
    subject: item._id,
    totalTasks: item.total,
    completedTasks: item.completed,
    completionPercent: Math.round((item.completed / item.total) * 100),
  }))
  const totalTasks = subjects.reduce((total: number, item: { totalTasks: number }) => total + item.totalTasks, 0)
  const completedTasks = subjects.reduce((total: number, item: { completedTasks: number }) => total + item.completedTasks, 0)
  const quizAttempts = quizStats[0]?.attempts ?? 0
  const weeklyStudyHours = Math.round(((taskStats?.weeklyMinutes?.[0]?.minutes ?? 0) / 60) * 10) / 10

  res.json({
    success: true,
    data: {
      weeklyStudyHours,
      completedAssignments,
      totalAssignments: assignments,
      quizAveragePercent: quizStats[0]?.averagePercent == null ? null : Math.round(quizStats[0].averagePercent),
      quizAttempts,
      studyStreakDays: streakDays,
      completedStudyTasks: completedTasks,
      totalStudyTasks: totalTasks,
      subjects,
      assignments,
      quizzes: quizAttempts,
      tasks: totalTasks,
      completedTasks,
    },
  })
})

export default router
