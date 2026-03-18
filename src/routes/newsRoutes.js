import express from 'express';
import { 
  createNews, 
  getUserNews, 
  getAllNews,
  getNewsBySlug, 
  deleteNews
} from '../controllers/newsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { triggerDailyAI } from '../controllers/automationController.js';
import ExternalNews from '../models/ExternalNews.js';

const router = express.Router();

// --- 1. RUTAS ESTÁTICAS (Prioridad Máxima) ---

router.get('/', getAllNews);
router.get('/user', protect, getUserNews);

// Moviendo /force-ia aquí arriba para que Express no lo confunda con un slug
router.get('/force-ia', async (req, res) => {
    try {
        console.log("⚡ [Manual] Forzando sincronización de IA...");
        // Borramos el tracker para que la IA crea que han pasado 24h
        await ExternalNews.deleteOne({ type: 'ai_sync_tracker' });
        // Disparamos el proceso
        await triggerDailyAI();
        res.send("🚀 El Albatros: Redacción automática forzada con éxito. Revisa la consola del servidor.");
    } catch (error) {
        res.status(500).send("Error al forzar IA: " + error.message);
    }
});

// --- 2. RUTAS DE ACCIÓN ---

router.post('/', protect, createNews);
router.delete('/:id', protect, deleteNews);

// --- 3. RUTAS DINÁMICAS (Atrapa-todo al final) ---

router.get('/:slug', getNewsBySlug); 

export default router;