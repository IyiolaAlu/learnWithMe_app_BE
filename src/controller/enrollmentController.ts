import { Response, NextFunction } from 'express'
import { AuthRequest } from '../@types/AuthRequest'
import Enrollment from '../model/enrollmentModel'

export const enrollStudent = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const courseId = req.body.course
    const studentId = req.user?.id

    try {
        const existing = await Enrollment.findOne({ course: courseId, student: studentId })
        if (existing) {
            res.status(400).json({ message: 'Already Enrolled' })
            return
        }
        const enrollment = await Enrollment.create({ course: courseId, student: studentId })
        res.status(201).json(enrollment)
    } catch (error) {
        next(error)
    }
}

export const getMyEnrollments = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const enrollment = await Enrollment.find({ student: req.user?.id }).populate('course', 'title description price thumbnail instructor')
        if (!enrollment) {
            res.status(400).json({ message: 'No enrolled course' })
            return
        }
        res.status(200).json(enrollment)
    } catch (error) {
        next(error)
    }
}

export const updateProgress = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const { courseId } = req.params;
    const { progress } = req.body
    try {
        const enrollment = await Enrollment.findOneAndUpdate({ student: req.user?.id, course: courseId }, { progress }, { new: true })
        if (!enrollment) {
            res.status(400).json({ message: 'Enrollment not found' })
            return
        }
        res.status(200).json(enrollment)
    } catch (error) {
        next(error)
    }
}

export const completeCourse = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const courseId = req.params.id

    try {
        const enrollment = await Enrollment.findOneAndUpdate({ student: req.user?.id, course: courseId }, { completed: true }, { new: true })
        if (!enrollment) {
            res.status(400).json({ message: 'Enrollment not found' })
            return
        }
        res.status(200).json(enrollment)
    } catch (error) {
        next(error)
    }
}

export const getEnrollmentStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const { courseId } = req.params;

    try {
        const enrollment = await Enrollment.findOne({
            student: req.user?.id,
            course: courseId
        });

       if (!enrollment) {
            // ✅ Return 200 with enrolled: false, not 404
            res.status(200).json({
                enrolled: false,
                progress: 0,
                completed: false
            });
            return
        }


        res.status(200).json({
            enrolled: true,
            completed: enrollment.completed,
            progress: enrollment.progress
        });
    } catch (error) {
        next(error)
    }
};