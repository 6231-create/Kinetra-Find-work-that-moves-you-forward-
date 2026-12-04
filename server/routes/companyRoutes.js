import express from 'express';
import {
  getCompanies,
  getMyCompany,
  updateMyCompany,
  uploadCompanyLogo,
  getCompanyById,
} from '../controllers/companyController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadLogo } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getCompanies);
router.get('/me', protect, authorize('employer'), getMyCompany);
router.put('/me', protect, authorize('employer'), updateMyCompany);
router.post('/logo', protect, authorize('employer'), uploadLogo.single('logo'), uploadCompanyLogo);
router.get('/:id', getCompanyById);

export default router;
