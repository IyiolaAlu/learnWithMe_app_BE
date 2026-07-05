import { Request } from 'express'

export interface AuthRequest extends Request {
  user?: { id: string, isAdmin?: boolean, role?: string }
}