import User from '../model/userModel'
import bcrypt from 'bcrypt'
import { v2 as cloudinary } from 'cloudinary'
import {  Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { AuthRequest } from '../@types/AuthRequest'

class CustomError extends Error {
    field?: string

    constructor(message: string, field?: string) {
        super(message)
        this.field = field
    }
}

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_KEY,
    api_secret: process.env.CLOUD_SECRET
})

const maxAge = 3 * 24 * 60 * 60;
const createToken = (id: string,isAdmin: boolean, role: string, ) => {
    return jwt.sign({ id, role, isAdmin }, process.env.JWT_SECRET!, {
        expiresIn: maxAge
    })
}

export const signup = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const { profileImage, firstName, lastName, email, password, role } = req.body


    try {

        const user = await User.create({
            profileImage: profileImage || "https://via.placeholder.com/150",
            firstName,
            lastName,
            email,
            password,
            role
        })
        const token = createToken(user._id.toString(), user.isAdmin, user.role)
        const userObject = user.toObject()
        const {password:_, ...userData } = userObject 
        res.status(201).json({user: userData, token})
    } catch (error) {
        next(error)
    }
}

const loginUser = async (email: string, password: string)=>{
    const user = await User.findOne({email})
    if (!user) {
        throw new CustomError('Incorrect email', 'email')
    }

    const auth = await bcrypt.compare(password, user.password)
    if (!auth) {
        throw new CustomError('Incorrect password', 'password')
    }
    return user
}

export const login = async (req: AuthRequest, res: Response, next: NextFunction)=>{
    const { email, password } = req.body

    try { 
        const user = await loginUser(email, password)
        const token = createToken(user._id.toString(), user.isAdmin, user.role)
        const userObject = user.toObject()
        const { password:_, ...userData} = userObject
        res.status(200).json({user: userData, token})
    } catch (error) {
        next(error)
    }
}