import { Router, Request, Response } from 'express';
import { linkedinService } from '../services/linkedinService';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// POST /linkedin/login
router.post('/login', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const userId = (req as any).userId;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Start login process
    const result = await linkedinService.loginWithBrowser(email, password);

    if (!result.success) {
      return res.status(401).json({
        error: result.error,
        type: result.error?.includes('2FA') ? '2FA_REQUIRED' : 'LOGIN_FAILED',
      });
    }

    // Save cookies to database
    await linkedinService.saveCookiesToDatabase(userId, result.cookies!);

    res.json({
      success: true,
      message: 'LinkedIn login successful',
      expiresAt: result.expiresAt,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'LinkedIn login failed';
    res.status(500).json({ error: message });
  }
});

// POST /linkedin/logout
router.post('/logout', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    await linkedinService.clearCookies(userId);

    res.json({
      success: true,
      message: 'LinkedIn session cleared',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Logout failed';
    res.status(500).json({ error: message });
  }
});

// GET /linkedin/session-status
router.get('/session-status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const status = await linkedinService.checkSessionStatus(userId);

    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Status check failed';
    res.status(500).json({ error: message });
  }
});

// POST /linkedin/refresh-cookies
router.post('/refresh-cookies', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const userId = (req as any).userId;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Re-login to get fresh cookies
    const result = await linkedinService.loginWithBrowser(email, password);

    if (!result.success) {
      return res.status(401).json({ error: result.error });
    }

    await linkedinService.saveCookiesToDatabase(userId, result.cookies!);

    res.json({
      success: true,
      message: 'Cookies refreshed',
      expiresAt: result.expiresAt,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Cookie refresh failed';
    res.status(500).json({ error: message });
  }
});

export default router;
