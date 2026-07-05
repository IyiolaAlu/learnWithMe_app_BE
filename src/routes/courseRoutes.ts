import express  from "express";
import { deleteCourse, getCourse, getMyCourses, getSingleCourse, postCourse, publishCourse, updateCourse } from "../controller/courseController";
import { requireAuth } from "../middleware/validation";

const courseRouter = express.Router()

courseRouter.get('/', getCourse)
courseRouter.get('/mycourses', requireAuth, getMyCourses)

courseRouter.get('/:id', requireAuth, getSingleCourse)

courseRouter.post('/', requireAuth, postCourse)
courseRouter.put('/:id', requireAuth, updateCourse)
courseRouter.delete('/:id', requireAuth, deleteCourse)
courseRouter.put('/publish/:id', requireAuth, publishCourse)


export default courseRouter