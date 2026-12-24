import { Router } from 'express';
import { getMe, googleLogin, logout } from '../controllers/auth.controller.js';
import { requireAuth, requireCsrf } from '../middlewares/auth.js';

const router = Router();

router.post('/google', googleLogin);
router.get('/me', getMe);
router.post('/logout', requireAuth, requireCsrf, logout);

export default router;
