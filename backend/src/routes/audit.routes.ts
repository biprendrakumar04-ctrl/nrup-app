import { Router } from 'express';
import { getAudits } from '../controllers/audit.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';

const router = Router();

router.use(authMiddleware);
router.use(requireRole(['ADMIN']));

router.get('/', getAudits);

export default router;
