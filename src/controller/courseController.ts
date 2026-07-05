import { Response, NextFunction } from 'express'
import Course from '../model/courseModel'
import { AuthRequest } from '../@types/AuthRequest'
import { v2 as cloudinary } from 'cloudinary'
import Enrollment from '../model/enrollmentModel'

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_KEY,
    api_secret: process.env.CLOUD_SECRET
})

export const getCourse = async (_req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const course = await Course.find({ published: true }).populate('instructor', 'firstName lastName email')
        if (!course) {
            res.status(404).json({ message: 'No course found' })
            return
        }
        res.status(200).json(course)
    } catch (error) {
        next(error)
    }
}

export const getSingleCourse = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const id = req.params.id
    const courseId = req.params.id
    try {
        const course = await Course.findOne({
            _id: id, $or: [
                { published: true },
                { instructor: req.user?.id }
            ]
        }).populate('instructor', 'firstName lastName email');
        if (!course) {
            res.status(404).json({ message: 'No course found' })
            return
        }
        const enrollment = await Enrollment.findOne({ course: courseId, student: req.user?.id })
        // console.log('courseId:', courseId)
        // console.log('student id from token:', req.user?.id)
        // console.log('enrollment result:', enrollment)
        if (!enrollment) {
            const courseObject = course.toObject()
            const { sections: _, ...courseData } = courseObject
            res.status(200).json({ course: courseData, enrolled: false })
            return
        }
        res.status(200).json({ course: course, enrolled: true })
    } catch (error) {
        next(error)
    }
}

export const postCourse = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const { title, description, price, thumbnail, sections } = req.body

    try {

        if (!req.user) {
            res.status(401).json({ message: 'Login to make this request' })
            return
        }
        const instructor = req.user?.id
        const course = await Course.create({ title, description, price, thumbnail: thumbnail || "https://via.placeholder.com/600x400", instructor, sections })
        res.status(200).json(course)
    } catch (error) {
        console.dir(error, { depth: null });
        next(error);
    }
}

export const updateCourse = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const { title, description, price, thumbnail, sections } = req.body
    try {

        if (!req.user) {
            res.status(401).json({ message: 'Login to make this request' })
            return
        }
        const updateData: any = { title, description, price, sections }
        if (thumbnail) updateData.thumbnail = thumbnail
        const id = req.params.id
        const course = await Course.findOneAndUpdate({ _id: id, instructor: req.user.id }, updateData, { new: true })
        res.status(200).json(course)
    } catch (error) {
        next(error)
    }
}

export const deleteCourse = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id
        if (!req.user) {
            res.status(401).json({ message: 'Login to make this request' })
            return
        }
        const course = await Course.findOneAndDelete({ _id: id, instructor: req.user?.id })
        if (!course) {
            res.status(404).json({ message: 'No course found' })
            return
        }
        res.status(200).json({ message: 'Course deleted successfully' })
    } catch (error) {
        next(error)
    }
}

export const publishCourse = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id;
        const course = await Course.findOneAndUpdate(
            { _id: id, instructor: req.user?.id },
            { published: true },
            { new: true }
        );
        if (!course) {
            res.status(404).json({ message: 'Course not found' });
            return;
        }
        res.status(200).json({ message: 'Course published successfully', course });
    } catch (error) {
        next(error);
    }
};

export const getMyCourses = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const courses = await Course.find({
            instructor: req.user?.id
        }).populate('instructor', 'firstName lastName email');;
        if (!courses) {
            res.status(404).json({ message: 'Courses not found' })
        }
        res.status(200).json(courses);
    } catch (error) {
        next(error);
    }
};