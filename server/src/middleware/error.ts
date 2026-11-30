import type { ErrorRequestHandler, RequestHandler } from 'express'
import mongoose from 'mongoose'
import { ZodError } from 'zod'

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.originalUrl} not found` })
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: 'Request validation failed',
      details: err.issues.map(issue => ({ field: issue.path.join('.'), message: issue.message })),
    })
  }

  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ success: false, error: 'Request contains invalid data' })
  }

  if (err?.code === 11000) {
    return res.status(409).json({ success: false, error: 'A record with that value already exists' })
  }

  const status = typeof err.status === 'number' ? err.status : 500
  if (status >= 500) console.error('Request failed:', err)
  const message = status === 500 ? 'Internal server error' : err.message
  res.status(status).json({ success: false, error: message })
}
