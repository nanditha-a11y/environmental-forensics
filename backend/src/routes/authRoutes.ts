import { Router } from 'express';
import { register, login, updateProfile, changePassword } from '../controllers/authController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.put('/profile', authenticateJWT, updateProfile);
router.put('/password', authenticateJWT, changePassword);

export default router;