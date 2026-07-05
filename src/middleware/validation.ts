import { Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { AuthRequest } from "../@types/AuthRequest"

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(" ")[1]

    if (!token) { 
        res.status(401).json({ message: 'Login or signup to make this request' })
        return
    }

    jwt.verify(token, process.env.JWT_SECRET!, (err, decodedToken) => {
        if (err) {
            res.status(401).json({ message: 'Login or signup to make this request' })
            return
        }
        req.user = decodedToken as {id: string, isAdmin: boolean, role: string}
        next()
    })
}

