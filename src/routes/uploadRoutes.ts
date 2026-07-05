import express, { Response, NextFunction } from 'express';
import { upload } from '../middleware/upload';
import { v2 as cloudinary } from 'cloudinary';
import { AuthRequest } from '../@types/AuthRequest';

const uploadRouter = express.Router();

uploadRouter.post('/upload', upload.single('image'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return
    }

    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
      { folder: 'courses' }
    );

    res.json({ url: result.secure_url });
  } catch (error) {
    next(error)
  }
});

export default uploadRouter;