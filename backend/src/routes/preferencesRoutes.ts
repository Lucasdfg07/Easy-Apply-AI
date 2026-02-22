import { Router, Request, Response } from 'express';
import { preferencesService } from '../services/preferencesService';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// GET /preferences
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const preferences = await preferencesService.getPreferences(userId);

    if (!preferences) {
      return res.status(404).json({ error: 'Preferences not found' });
    }

    res.json({
      success: true,
      data: preferences,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch preferences';
    res.status(500).json({ error: message });
  }
});

// PUT /preferences
router.put('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const body = req.body;

    const preferences = await preferencesService.updatePreferences(userId, body);

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: preferences,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update preferences';
    res.status(400).json({ error: message });
  }
});

// POST /preferences/validate
router.post('/validate', async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const result = await preferencesService.validatePreferences(body);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Validation failed';
    res.status(400).json({ error: message });
  }
});

export default router;
