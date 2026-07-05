import Payment from '../model/paymentModel'
import { Response, NextFunction } from 'express'
import { AuthRequest } from '../@types/AuthRequest'
import Course from '../model/courseModel'
import Enrollment from '../model/enrollmentModel'
import Razorpay from 'razorpay'
import crypto from 'crypto'

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret:process.env.RAZORPAY_KEY_SECRET!
})

export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction)=>{
    const { courseId } = req.body
    
    try {
        if (!req.user) {
            res.status(401).json({ message: 'Login to make this request' })
            return
        }

        const course = await Course.findById(courseId)
        if (!course) {
            res.status(404).json({ message: 'Course not found' })
            return
        }

        const order = await razorpay.orders.create({
            amount: course.price * 100,  
            currency: 'INR',  
            receipt: `rcpt_${Date.now()}`
        })

        // save pending payment to database
        await Payment.create({
            studentId: req.user.id,
            courseId,
            amount: course.price,
            status: 'pending',
            razorpayOrderId: order.id
        })

        // send order details to frontend
        res.status(200).json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency
        })
    } catch (error) {
         console.log('Payment error:', error) 
        next(error)
    }
}

export const verifyPayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, courseId } = req.body

    try {
        if (!req.user) {
            res.status(401).json({ message: 'Login to make this request' })
            return
        }

        // verify signature
        const body = razorpayOrderId + '|' + razorpayPaymentId
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
            .update(body)
            .digest('hex')

        const isValid = expectedSignature === razorpaySignature

        if (!isValid) {
            res.status(400).json({ message: 'Invalid payment signature' })
            return
        }

        // update payment status to success
        await Payment.findOneAndUpdate(
            { razorpayOrderId },
            { status: 'success', razorpayPaymentId },
            { new: true }
        )

        // enroll student in course
        await Enrollment.create({
            student: req.user.id,
            course: courseId
        })

        res.status(200).json({ message: 'Payment successful, enrolled in course' })

    } catch (error) {
        next(error)
    }
}