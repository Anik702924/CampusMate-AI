import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { User } from '../models/User'

export interface AuthRequest extends Request {
  user?: { id: string; role: 'student' | 'admin' }
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.token
  if (!token) return res.status(401).json({ success: false, error: 'Authentication required' })
  try {
    const secret = process.env.JWT_SECRET
    if (!secret) throw new Error('JWT_SECRET is required')
    const payload = jwt.verify(token, secret) as { id: string; role: 'student' | 'admin' }
    req.user = payload
    next()
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired session' })
  }
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  const authenticatedUser = req.user
  if (!authenticatedUser) return res.status(403).json({ success: false, error: 'Administrator access required' })
  const user = await User.findById(authenticatedUser.id).select('role')
  if (user?.role !== 'admin') return res.status(403).json({ success: false, error: 'Administrator access required' })
  authenticatedUser.role = user.role
  next()
}
