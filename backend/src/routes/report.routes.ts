import { Router } from 'express';
import { exportPDF, exportExcel, exportCSV } from '../controllers/report.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/pdf', exportPDF);
router.get('/excel', exportExcel);
router.get('/csv', exportCSV);

export default router;
