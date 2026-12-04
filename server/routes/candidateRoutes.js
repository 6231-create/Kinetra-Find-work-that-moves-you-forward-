import express from 'express';
import {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  getCandidateById,
  getMyBookmarks,
  toggleBookmark,
} from '../controllers/candidateController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadResume } from '../middleware/upload.js';

const router = express.Router();

router.get('/profile', protect, authorize('candidate'), getMyProfile);
router.put('/profile', protect, authorize('candidate'), updateMyProfile);
router.post(
  '/resume',
  protect,
  authorize('candidate'),
  uploadResume.single('resume'),
  uploadMyResume
);
router.get('/bookmarks', protect, authorize('candidate'), getMyBookmarks);
router.post('/bookmarks/:jobId', protect, authorize('candidate'), toggleBookmark);
router.get('/:userId', protect, authorize('employer', 'admin'), getCandidateById);

export default router;
