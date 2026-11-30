import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { requireAuth, type AuthRequest } from '../middleware/auth'
import { completeJson } from '../services/ai'
import { Conversation, Message, Quiz, StudyPlan, StudyTask } from '../models/Academic'

const router = Router()
router.use(requireAuth)
router.use(rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false }))

router.get('/conversations', async (req: AuthRequest, res) => {
  const items = await Conversation.find({ user: req.user?.id }).sort({ updatedAt: -1 }).limit(100)
  res.json({ success: true, data: items })
})

router.post('/chat', async (req: AuthRequest, res) => {
  const data = z.object({ conversationId: z.string().optional(), subject: z.string().max(100).default('Other'), message: z.string().trim().min(1).max(10000) }).parse(req.body)
  let conversation = data.conversationId ? await Conversation.findOne({ _id: data.conversationId, user: req.user?.id }) : null
  if (!conversation) conversation = await Conversation.create({ user: req.user?.id, subject: data.subject })
  await Message.create({ conversation: conversation._id, user: req.user?.id, role: 'user', content: data.message })
  const history = await Message.find({ conversation: conversation._id }).sort({ createdAt: -1 }).limit(12)
  const prompt = `Subject: ${data.subject}\nConversation so far:\n${history.reverse().map((m: any) => `${m.role}: ${m.content}`).join('\n')}\nReturn JSON with { "reply": "..." }`
  const ai = await completeJson(prompt)
  if (!ai) return res.status(503).json({ success: false, error: 'AI_API_KEY is not configured on the server' })
  await Message.create({ conversation: conversation._id, user: req.user?.id, role: 'assistant', content: ai.reply })
  res.json({ success: true, data: { conversationId: conversation._id, reply: ai.reply } })
})

router.post('/career-plan', async (req: AuthRequest, res) => {
  const data = z.object({
    skills: z.array(z.string().trim().min(1).max(80)).min(1).max(30),
    interests: z.array(z.string().trim().min(1).max(80)).min(1).max(30),
  }).parse(req.body)
  const ai = await completeJson(
    `Create a personalized, realistic early-career development plan using only the profile below. ` +
    `Return JSON with this shape: {"overview":"...","roles":[{"title":"...","matchReason":"..."}],` +
    `"skillsToDevelop":[{"skill":"...","reason":"..."}],` +
    `"roadmap":[{"phase":"...","duration":"...","actions":["..."]}]}. ` +
    `Recommend 3-5 roles, 3-8 skills to develop, and 3-5 roadmap phases with 2-5 actionable items each. ` +
    `Profile: ${JSON.stringify(data)}`,
    'You are a practical career coach. Give specific, supportive, realistic advice and return valid JSON only.',
  )
  if (!ai) return res.status(503).json({ success: false, error: 'AI_API_KEY is not configured on the server' })

  const parsed = z.object({
    overview: z.string().trim().min(1).max(1500),
    roles: z.array(z.object({
      title: z.string().trim().min(1).max(120),
      matchReason: z.string().trim().min(1).max(500),
    })).min(1).max(5),
    skillsToDevelop: z.array(z.object({
      skill: z.string().trim().min(1).max(120),
      reason: z.string().trim().min(1).max(500),
    })).min(1).max(8),
    roadmap: z.array(z.object({
      phase: z.string().trim().min(1).max(120),
      duration: z.string().trim().min(1).max(80),
      actions: z.array(z.string().trim().min(1).max(300)).min(1).max(5),
    })).min(1).max(5),
  }).safeParse(ai)
  if (!parsed.success) throw Object.assign(new Error('AI returned an invalid career plan. Please try again.'), { status: 422 })
  res.json({ success: true, data: parsed.data })
})

router.delete('/conversations/:id', async (req: AuthRequest, res) => {
  await Conversation.deleteOne({ _id: req.params.id, user: req.user?.id })
  await Message.deleteMany({ conversation: req.params.id, user: req.user?.id })
  res.json({ success: true })
})

router.post('/quiz', async (req: AuthRequest, res) => {
  const data = z.object({ subject: z.string().min(1).max(100), topic: z.string().min(1).max(200), difficulty: z.enum(['Easy','Medium','Hard']), count: z.number().int().min(1).max(50) }).parse(req.body)
  const ai = await completeJson(`Generate exactly ${data.count} multiple-choice questions as JSON: { "questions":[{"question":"","options":["","","",""],"correctIndex":0,"explanation":""}] }. Subject ${data.subject}, topic ${data.topic}, difficulty ${data.difficulty}.`, 'You create accurate academic quizzes. Never include markdown.')
  if (!ai) return res.status(503).json({ success: false, error: 'AI_API_KEY is not configured on the server' })
  const parsed = z.object({
    questions: z.array(z.object({
      question: z.string().trim().min(1).max(1000),
      options: z.array(z.string().trim().min(1).max(500)).length(4),
      correctIndex: z.number().int().min(0).max(3),
      explanation: z.string().max(2000).default(''),
    })).length(data.count),
  }).safeParse(ai)
  if (!parsed.success) throw Object.assign(new Error('AI returned invalid quiz data. Please generate the quiz again.'), { status: 422 })
  const quiz = await Quiz.create({ ...data, user: req.user?.id, questions: parsed.data.questions })
  const safe = await Quiz.findById(quiz._id).select('-questions.correctIndex')
  res.status(201).json({ success: true, data: safe })
})

router.post('/study-plan', async (req: AuthRequest, res) => {
  const data = z.object({
    topics: z.array(z.object({
      subject: z.string().trim().min(1).max(100),
      topic: z.string().trim().min(1).max(200),
      difficulty: z.enum(['Easy', 'Medium', 'Hard']),
      preparationLevel: z.enum(['Not started', 'Beginner', 'Intermediate', 'Advanced']),
    })).min(1).max(50),
    examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    dailyHours: z.number().min(0.25).max(24),
  }).parse(req.body)
  const today = new Date().toISOString().slice(0, 10)
  if (data.examDate <= today) {
    return res.status(400).json({ success: false, error: 'Exam date must be in the future' })
  }

  const dailyLimit = Math.floor(data.dailyHours * 60)
  const ai = await completeJson(
    `Create a study schedule as JSON: {"tasks":[{"title":"specific chapter/topic task","subject":"exact subject from input","date":"YYYY-MM-DD","durationMinutes":45,"priority":"low|medium|high"}]}. ` +
    `Topics: ${JSON.stringify(data.topics)}. Exam date: ${data.examDate}. ` +
    `Schedule tasks from tomorrow through the exam date only. Keep the sum of all task durationMinutes on each date at or below ${dailyLimit}. ` +
    `Use focused sessions of at least 15 minutes. Prioritize difficult and less-prepared topics, spread work across available days, and do not invent subjects.`,
    'You are an academic study planner. Return valid JSON only and strictly obey the daily study-time limit.',
  )
  if (!ai) return res.status(503).json({ success: false, error: 'AI_API_KEY is not configured on the server' })

  const parsed = z.object({
    tasks: z.array(z.object({
      title: z.string().trim().min(1).max(200),
      subject: z.string().trim().min(1).max(100),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      durationMinutes: z.number().int().min(15),
      priority: z.enum(['low', 'medium', 'high']),
    })).min(1).max(500),
  }).safeParse(ai)
  if (!parsed.success) throw Object.assign(new Error('AI returned an invalid study plan. Please try again.'), { status: 422 })

  const allowedSubjects = new Set(data.topics.map(item => item.subject.toLowerCase()))
  const minutesByDate = new Map<string, number>()
  for (const task of parsed.data.tasks) {
    const taskDate = new Date(`${task.date}T00:00:00.000Z`)
    if (Number.isNaN(taskDate.getTime()) || taskDate.toISOString().slice(0, 10) !== task.date) {
      throw Object.assign(new Error('AI returned an invalid task date. Please try again.'), { status: 422 })
    }
    if (!allowedSubjects.has(task.subject.toLowerCase())) {
      throw Object.assign(new Error('AI returned a task for an unselected subject. Please try again.'), { status: 422 })
    }
    if (task.date <= today || task.date > data.examDate) {
      throw Object.assign(new Error('AI returned a task outside the available study dates. Please try again.'), { status: 422 })
    }
    const dailyTotal = (minutesByDate.get(task.date) ?? 0) + task.durationMinutes
    if (dailyTotal > dailyLimit) {
      throw Object.assign(new Error('AI returned a schedule that exceeds your daily study-time limit. Please try again.'), { status: 422 })
    }
    minutesByDate.set(task.date, dailyTotal)
  }

  const subjects = [...new Set(data.topics.map(item => item.subject))]
  const plan = await StudyPlan.create({
    user: req.user?.id,
    title: `${subjects.join(', ')} study plan`,
    subjects,
    examDate: new Date(`${data.examDate}T00:00:00.000Z`),
    dailyHours: data.dailyHours,
  })
  try {
    const tasks = await StudyTask.insertMany(parsed.data.tasks.map(task => ({
      ...task,
      date: new Date(`${task.date}T00:00:00.000Z`),
      user: req.user?.id,
      plan: plan._id,
    })))
    res.status(201).json({ success: true, data: { plan, tasks } })
  } catch (error) {
    await StudyPlan.deleteOne({ _id: plan._id, user: req.user?.id })
    throw error
  }
})

export default router
