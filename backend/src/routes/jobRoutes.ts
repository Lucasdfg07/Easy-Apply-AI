import { Router, Request, Response } from 'express';
import { jobSearchService } from '../services/jobSearchService';
import { authMiddleware } from '../middleware/authMiddleware';
// import { supabase } from '../db/supabase';

const router = Router();

// GET /jobs/search
router.get('/search', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { keywords, locations } = req.query;

    if (!keywords || !locations) {
      return res.status(400).json({ error: 'keywords and locations required' });
    }

    const criteria = {
      keywords: (Array.isArray(keywords) ? keywords : [keywords as string]).map(k => String(k)),
      locations: (Array.isArray(locations) ? locations : [locations as string]).map(l => String(l)),
    };

    const jobs = await jobSearchService.searchJobs(criteria);

    res.json({
      success: true,
      data: jobs,
      count: jobs.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Search failed';
    res.status(500).json({ error: message });
  }
});

// GET /jobs/cached
router.get('/cached', authMiddleware, async (req: Request, res: Response) => {
  try {
    // Mock cached jobs - use getCachedJobs from service
    const jobs = await jobSearchService.getCachedJobs((req as any).userId);

    res.json({
      success: true,
      data: jobs || [],
      count: (jobs || []).length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch jobs';
    res.status(500).json({ error: message });
  }
});

// GET /jobs/:id
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const job = await jobSearchService.getJobDetails(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({
      success: true,
      data: job,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

export default router;
