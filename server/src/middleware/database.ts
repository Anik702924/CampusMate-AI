import mongoose from 'mongoose'
import type { RequestHandler } from 'express'

export const requireDatabase: RequestHandler = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      error: 'Database is unavailable. Configure MONGODB_URI in server/.env and ensure MongoDB is running.',
    })
  }
  next()
}
