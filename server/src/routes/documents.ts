import { Router } from 'express'
import multer from 'multer'
import { PDFParse } from 'pdf-parse'
import fs from 'fs/promises'
import path from 'path'
import { z } from 'zod'
import { requireAuth, type AuthRequest } from '../middleware/auth'
import { DocumentRecord } from '../models/Academic'
import { completeJson } from '../services/ai'

const router = Router()
router.use(requireAuth)

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, file.mimetype === 'application/pdf'),
})

router.post('/upload', upload.single('file'), async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'A PDF file is required' })
  const parser = new PDFParse({ data: req.file.buffer })
  const parsed = await parser.getText()
  await parser.destroy()
  const uploadDir = path.resolve(process.cwd(), 'uploads')
  await fs.mkdir(uploadDir, { recursive: true })
  const filename = `${cryptoRandom()}-${req.file.originalname.replace(/[^a-z0-9_.-]/gi, '_')}`
  const storagePath = path.join(uploadDir, filename)
  await fs.writeFile(storagePath, req.file.buffer)
  const document = await DocumentRecord.create({
    user: req.user?.id, name: req.file.originalname, mimeType: req.file.mimetype,
    size: req.file.size, storagePath, extractedText: parsed.text.slice(0, 500000),
  })
  res.status(201).json({ success: true, data: { id: document._id, name: document.name, pages: parsed.total, characters: parsed.text.length } })
})

function cryptoRandom() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

router.get('/', async (req: AuthRequest, res) => {
  const documents = await DocumentRecord.find({ user: req.user?.id }).sort({ createdAt: -1 })
  res.json({ success: true, data: documents })
})

router.post('/:id/summarize', async (req: AuthRequest, res) => {
  const document = await DocumentRecord.findOne({ _id: req.params.id, user: req.user?.id }).select('+extractedText')
  if (!document) return res.status(404).json({ success: false, error: 'Document not found' })
  const mode = z.object({ mode: z.enum(['short','detailed','topics','revision','questions']).default('detailed') }).parse(req.body)
  const ai = await completeJson(`Analyze this document text and return JSON with { "summary": "", "keyTopics": [], "revisionNotes": "", "questions": [] }.\nMode: ${mode.mode}\nDocument:\n${document.extractedText?.slice(0, 120000)}`)
  if (!ai) return res.status(503).json({ success: false, error: 'AI_API_KEY is not configured on the server' })
  res.json({ success: true, data: ai })
})

router.post('/:id/ask', async (req: AuthRequest, res) => {
  const data = z.object({ question: z.string().trim().min(1).max(5000) }).parse(req.body)
  const document = await DocumentRecord.findOne({ _id: req.params.id, user: req.user?.id }).select('+extractedText')
  if (!document) return res.status(404).json({ success: false, error: 'Document not found' })
  const ai = await completeJson(`Answer only from the document excerpt. If insufficient, say the document does not contain enough information. Return JSON with { "answer": "" }.\nQuestion: ${data.question}\nDocument:\n${document.extractedText?.slice(0, 120000)}`)
  if (!ai) return res.status(503).json({ success: false, error: 'AI_API_KEY is not configured on the server' })
  res.json({ success: true, data: ai })
})

router.delete('/:id', async (req: AuthRequest, res) => {
  const document = await DocumentRecord.findOneAndDelete({ _id: req.params.id, user: req.user?.id })
  if (!document) return res.status(404).json({ success: false, error: 'Document not found' })
  await fs.unlink(document.storagePath).catch(() => undefined)
  res.json({ success: true })
})

export default router
