import { Router } from 'express';
import { getRecords, createRecord, getStats } from '../controllers/record.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', getRecords);
router.get('/stats', getStats);
router.post('/', requireRole(['ADMIN', 'ORDO']), createRecord);

export default router;
