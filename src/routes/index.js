import express from 'express';
import authRoutes from './authRoutes.js';
import newsRoutes from './newsRoutes.js';
import externalRoutes from './externalRoutes.js'; // <--- Importamos el nuevo router

const router = express.Router();

/**
 * Mapeo de sub-rutas de El Albatros
 */
router.use('/auth', authRoutes);     // Gestiona Login y redactores
router.use('/news', newsRoutes);     // Gestiona CRUD de noticias internas
router.use('/external', externalRoutes); // <--- Nueva ruta para el teletipo (GNews)

export default router;