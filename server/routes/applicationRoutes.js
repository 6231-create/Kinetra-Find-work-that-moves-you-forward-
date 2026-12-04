import express from 'express';
import {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getEmployerApplications,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadResume } from '../middleware/upload.js';

const router = express.Router();

router.post(
  '/jobs/:jobId',
  protect,
  authorize('candidate'),
  uploadResume.single('resume'),
  applyToJob
);
router.get('/my', protect, authorize('candidate'), getMyApplications);
router.patch('/:id/withdraw', protect, authorize('candidate'), withdrawApplication);

router.get('/employer', protect, authorize('employer'), getEmployerApplications);
router.patch('/:id/status', protect, authorize('employer'), updateApplicationStatus);

export default router;
