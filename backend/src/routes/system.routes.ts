import { Router } from 'express';
import { getSystems, inspectSystem } from '../controllers/system.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', getSystems);
router.post('/:id/inspect', requireRole(['AHAP', 'ADMIN']), inspectSystem);

export default router;
