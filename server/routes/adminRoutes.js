import express from 'express';
import {
  getAdminOverview,
  getAllUsers,
  toggleUserStatus,
  getAllCompanies,
  verifyCompany,
  getAllReports,
  resolveReport,
  getAdminJobs,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/companies', getAllCompanies);
router.patch('/companies/:id/verify', verifyCompany);
router.get('/reports', getAllReports);
router.patch('/reports/:id', resolveReport);
router.get('/jobs', getAdminJobs);

export default router;
