import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

// Importamos el centralizador de rutas
import apiRouter from './routes/index.js';

const app = express();

/**
 * Middlewares de Seguridad y Logs
 */
app.use(helmet()); 
app.use(cors()); // Permite peticiones desde tu frontend de noticias
app.use(express.json()); 
app.use(morgan('dev')); 

/**
 * Definición de Rutas Centralizada
 * Todas las rutas colgarán de /api (ej: /api/auth, /api/news)
 */
app.use('/api', apiRouter);

/**
 * Health Check y Rutas no encontradas
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'Operational', 
    service: 'El Albatros News API',
    version: '1.0.0' 
  });
});

app.use((req, res) => {
  res.status(404).json({ message: "La ruta solicitada no existe" });
});

export default app;