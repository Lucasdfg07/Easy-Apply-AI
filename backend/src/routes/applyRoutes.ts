import { Router, Request, Response } from 'express';
import { applyService } from '../services/applyService';
import { authMiddleware } from '../middleware/authMiddleware';
// import { supabase } from '../db/supabase';

const router = Router();

// POST /apply/manual
router.post('/manual', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { jobId, jobTitle, company } = req.body;

    if (!jobId || !jobTitle || !company) {
      return res.status(400).json({ error: 'jobId, jobTitle, and company required' });
    }

    // Apply
    const result = await applyService.manualApply({
      userId,
      jobId,
      jobTitle,
      company,
    });

    res.json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Apply failed';
    res.status(400).json({ error: message });
  }
});

// GET /apply/applications
router.get('/applications', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const applications = await applyService.getApplications(userId);

    res.json({
      success: true,
      data: applications,
      count: applications.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch applications';
    res.status(500).json({ error: message });
  }
});

// GET /apply/stats
router.get('/stats', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const stats = await applyService.getApplicationStats(userId);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// PUT /apply/applications/:id/status
router.put('/applications/:id/status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'status required' });
    }

    await applyService.updateApplicationStatus(userId, req.params.id, status);

    res.json({
      success: true,
      message: 'Status updated',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Update failed';
    res.status(400).json({ error: message });
  }
});

export default router;
