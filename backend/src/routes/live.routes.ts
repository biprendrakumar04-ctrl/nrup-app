import { Router } from 'express';
import { getActiveSession, startSession, endSession } from '../controllers/live.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/session', getActiveSession);
router.post('/session', requireRole(['ADMIN', 'ORDO']), startSession);
router.post('/session/:id/end', requireRole(['ADMIN', 'ORDO']), endSession);

export default router;
