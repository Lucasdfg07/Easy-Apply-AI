import { Router, Request, Response } from 'express';
import multer from 'multer';
import { resumeService } from '../services/resumeService';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Multer config
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// POST /resumes/upload
router.post('/upload', authMiddleware, upload.single('file'), async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const uploadedFile = {
      filename: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      buffer: file.buffer,
    };

    const resume = await resumeService.uploadFile(userId, uploadedFile);

    res.status(201).json({
      success: true,
      message: 'Resume uploaded successfully',
      data: resume,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed';
    res.status(400).json({ error: message });
  }
});

// GET /resumes
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const resumes = await resumeService.getResumes(userId);

    res.json({
      success: true,
      data: resumes,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch resumes';
    res.status(500).json({ error: message });
  }
});

// GET /resumes/:id
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    const resume = await resumeService.getResume(userId, id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({
      success: true,
      data: resume,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch resume';
    res.status(500).json({ error: message });
  }
});

// GET /resumes/:id/preview
router.get('/:id/preview', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    const preview = await resumeService.getResumePreview(userId, id);

    res.json({
      success: true,
      data: preview,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get preview';
    res.status(500).json({ error: message });
  }
});

// DELETE /resumes/:id
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    await resumeService.deleteResume(userId, id);

    res.json({
      success: true,
      message: 'Resume deleted successfully',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete resume';
    res.status(500).json({ error: message });
  }
});

export default router;
