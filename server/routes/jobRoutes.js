import express from 'express';
import { body } from 'express-validator';
import {
  getJobs,
  getJobById,
  getEmployerJobs,
  createJob,
  updateJob,
  deleteJob,
  reportJob,
  getPlatformStats,
} from '../controllers/jobController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getJobs);
router.get('/stats', getPlatformStats);
router.get('/employer/my-jobs', protect, authorize('employer'), getEmployerJobs);
router.get('/:id', optionalAuth, getJobById);

router.post(
  '/',
  protect,
  authorize('employer'),
  [
    body('title').trim().notEmpty().withMessage('Job title is required.'),
    body('description').trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters.'),
    body('type').isIn(['Full-Time', 'Part-Time', 'Internship', 'Contract']).withMessage('Invalid job type.'),
    body('workMode').isIn(['On-Site', 'Remote', 'Hybrid']).withMessage('Invalid work mode.'),
    body('location').trim().notEmpty().withMessage('Location is required.'),
    body('deadline').notEmpty().withMessage('Application deadline is required.'),
  ],
  createJob
);

router.put('/:id', protect, authorize('employer', 'admin'), updateJob);
router.delete('/:id', protect, authorize('employer', 'admin'), deleteJob);
router.post('/:id/report', protect, reportJob);

export default router;
