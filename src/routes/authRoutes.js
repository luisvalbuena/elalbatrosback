import express from 'express';
import { login } from '../controllers/authController.js';

const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Login de redactores para la web de noticias
 * @access  Public
 */
router.post('/login', login);

export default router;