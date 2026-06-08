import { Router } from 'express';
import { getProfiles, createProfile } from '../controllers/profile.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', getProfiles);
router.post('/', requireRole(['ADMIN', 'ORDO']), createProfile);

export default router;
