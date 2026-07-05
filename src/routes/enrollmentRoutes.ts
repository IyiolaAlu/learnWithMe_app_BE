import express  from "express"; 
import { completeCourse, enrollStudent, getEnrollmentStatus, getMyEnrollments, updateProgress } from "../controller/enrollmentController";
import { requireAuth } from "../middleware/validation";

const enrollRouter = express.Router()

enrollRouter.get('/', requireAuth, getMyEnrollments)
enrollRouter.get('/status/:id', requireAuth, getEnrollmentStatus)

enrollRouter.post('/', requireAuth, enrollStudent)

enrollRouter.put('/progress/:id', requireAuth, updateProgress)
enrollRouter.put('/complete/:id', requireAuth, completeCourse)

export default enrollRouter