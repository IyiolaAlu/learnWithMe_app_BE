import express from "express";
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from "mongoose";
import { errHandler } from "./middleware/errorHandler";


dotenv.config()
const app = express()
app.use(express.json())
app.use(cors())

const port = process.env.PORT


mongoose.connect(process.env.MONGODB_URL!).then(() => {
    console.log('Database connected successfully');

}).catch((err) => {
    console.log('Error connecting to database', err);

})

import router from './routes/userRoute'
import courseRouter from './routes/courseRoutes'
import enrollRouter from "./routes/enrollmentRoutes";
import paymentRouter from "./routes/paymentRoutes";
import uploadRouter from "./routes/uploadRoutes";


app.use('/api/users', router)
app.use('/api/courses', courseRouter)
app.use('/api/enroll', enrollRouter)
app.use('/api/payment', paymentRouter)
app.use('/api/upload', uploadRouter);




app.use(errHandler)


app.listen(port, (err) => {
    if (err) {
        console.log('Error connecting to server', err);

    } else {
        console.log(`Server connected successfully on port ${port}`);

    }
})