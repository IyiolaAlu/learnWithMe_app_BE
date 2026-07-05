import express  from "express";
import { createOrder, verifyPayment } from "../controller/paymentController";
import { requireAuth } from "../middleware/validation";

const paymentRouter = express.Router()

paymentRouter.post('/create-order', requireAuth, createOrder)
paymentRouter.post('/verify', requireAuth, verifyPayment)

export default paymentRouter