import 'dotenv/config';
import app from './src/app.js';
import dbConnect from './src/config/mongo.js';

const PORT = process.env.PORT || 5000;

// Iniciamos la base de datos y luego el servidor
dbConnect().then(() => {
  app.listen(PORT, () => {
    console.log(`\x1b[36m%s\x1b[0m`, `🚀 Servidor de Noticias en: http://localhost:${PORT}`);
  });
});