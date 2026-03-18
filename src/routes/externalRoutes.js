import express from 'express';
import externalNewsController from '../controllers/externalNewsController.js';

const router = express.Router();

// Ruta pública para el LiveTicker y la LastHourPage
router.get('/teletipo', externalNewsController.getTeletipo);

export default router;