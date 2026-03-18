import ExternalNews from '../models/ExternalNews.js';
import axios from 'axios';

const externalNewsController = {
  /**
   * Obtiene el teletipo de noticias con un "escudo" de 12 horas.
   * Optimiza el uso de la API Key y acelera la respuesta para el redactor.
   */
  getTeletipo: async (req, res) => {
    try {
      // Definimos el intervalo de 12 horas en milisegundos
      const TWELVE_HOURS = 12 * 60 * 60 * 1000;
      const now = new Date();

      // 1. Buscamos el registro único de cables en la base de datos
      let record = await ExternalNews.findOne({ type: 'lasthour' });

      // 2. ¿Datos vigentes? Si el registro existe y tiene menos de 12h, servimos desde DB
      if (record && (now - new Date(record.updatedAt)) < TWELVE_HOURS) {
        console.log("Servidor El Albatros: Despachos servidos desde caché interna (Ciclo 12h).");
        return res.status(200).json(record.articles);
      }

      // 3. Si no hay datos o los cables tienen más de 12h, conectamos con GNews
      console.log("Servidor El Albatros: Sincronizando nuevos cables con agencias internacionales...");
      const API_KEY = process.env.GNEWS_API_KEY; 
      
      if (!API_KEY) {
        throw new Error("Falta la GNEWS_API_KEY en las variables de entorno del servidor.");
      }

      const url = `https://gnews.io/api/v4/top-headlines?category=general&lang=es&country=es&max=10&apikey=${API_KEY}`;
      
      const response = await axios.get(url);
      const newArticles = response.data.articles;

      // 4. Actualizamos el "tablón" en la base de datos
      if (!record) {
        // Creación inicial si es la primera vez
        record = new ExternalNews({ 
          type: 'lasthour', 
          articles: newArticles 
        });
      } else {
        // Actualizamos contenido y forzamos la fecha de actualización
        record.articles = newArticles;
        record.updatedAt = now; // Reiniciamos el cronómetro de 12h
        record.markModified('articles');
      }

      await record.save();
      return res.status(200).json(newArticles);

    } catch (error) {
      console.error("Error en externalNewsController (12h cycle):", error.message);
      
      // Resiliencia: Si la API de GNews falla, intentamos rescatar lo último guardado
      const lastKnownHeadlines = await ExternalNews.findOne({ type: 'lasthour' });
      
      if (lastKnownHeadlines) {
        console.warn("Servidor El Albatros: Usando hemeroteca de emergencia por fallo en API externa.");
        return res.status(200).json(lastKnownHeadlines.articles);
      }
      
      return res.status(500).json({ message: "No se pudo sincronizar el teletipo de última hora." });
    }
  }
};

export default externalNewsController;