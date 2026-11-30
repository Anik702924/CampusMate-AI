import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth'
import academicRoutes from './routes/academic'
import aiRoutes from './routes/ai'
import documentRoutes from './routes/documents'
import adminRoutes from './routes/admin'
import { AcademicNotice } from './models/Academic'
import { requireAuth } from './middleware/auth'
import { errorHandler, notFound } from './middleware/error'
import { requireDatabase } from './middleware/database'

export const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }))

app.get('/api/health', (_req, res) => {
  const databaseReady = mongoose.connection.readyState === 1
  res.status(databaseReady ? 200 : 503).json({
    success: databaseReady,
    data: { status: databaseReady ? 'ok' : 'database-unavailable', databaseReady },
  })
})
app.use('/api', requireDatabase)
app.use('/api/auth', authRoutes)
app.use('/api', academicRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/admin', adminRoutes)
app.get('/api/notices', requireAuth, async (_req, res) => {
  const notices = await AcademicNotice.find().sort({ createdAt: -1 }).limit(100)
  res.json({ success: true, data: notices })
})
app.use(notFound)
app.use(errorHandler)
