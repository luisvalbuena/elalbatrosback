import News from '../models/News.js';
// Importamos el gatillo de automatización
import { triggerDailyAI } from './automationController.js'; 

// 1. Crear una noticia (Manual por el redactor)
export const createNews = async (req, res) => {
  try {
    const { 
      title, subtitle, mainImage, 
      paragraph1, secondaryImage, 
      paragraph2, paragraph3 
    } = req.body;

    const news = new News({
      title,
      subtitle,
      mainImage,
      paragraph1,
      secondaryImage,
      paragraph2,
      paragraph3,
      author: req.user.id 
    });

    const savedNews = await news.save();
    res.status(201).json(savedNews);
  } catch (error) {
    console.error("Error al crear noticia:", error);
    res.status(500).json({ message: "Error al guardar la noticia" });
  }
};

// 2. Obtener noticias del redactor logueado (Para el Dashboard / Mis Noticias)
export const getUserNews = async (req, res) => {
  try {
    // Intentamos obtener el ID de ambas formas por si el middleware varía
    const userId = req.user.id || req.user._id; 
    
    console.log("🔍 Buscando noticias para el redactor ID:", userId);

    const news = await News.find({ author: userId }).sort({ createdAt: -1 });
    
    console.log(`📊 Noticias encontradas: ${news.length}`);
    res.json(news);
  } catch (error) {
    console.error("Error en getUserNews:", error);
    res.status(500).json({ message: "Error al obtener tus noticias" });
  }
};

// 3. Obtener TODAS las noticias (Para la Home pública)
export const getAllNews = async (req, res) => {
  try {
    // 🤖 GATILLO DE IA: Disparo silencioso en segundo plano.
    // Al no poner 'await', la carga de la portada no se retrasa ni un milisegundo.
    triggerDailyAI().catch(err => console.error("Fallo silencioso en IA:", err));

    const news = await News.find()
      .populate('author', 'name') // Esto trae el nombre del redactor (incluido el Bot)
      .sort({ createdAt: -1 });
      
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las noticias" });
  }
};

// 4. Obtener noticia por Slug (Lectura de la noticia individual)
export const getNewsBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const news = await News.findOne({ slug }).populate('author', 'name');
    
    if (!news) return res.status(404).json({ message: "Noticia no encontrada" });
    
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// 5. Eliminar noticia
export const deleteNews = async (req, res) => {
  try {
    const news = await News.findById(req.params.id);

    if (!news) return res.status(404).json({ message: "Noticia no encontrada" });

    // Verificamos que el que borra sea el redactor dueño de la pieza
    if (news.author.toString() !== req.user.id) {
      return res.status(401).json({ message: "No tienes permiso para borrar este artículo" });
    }

    await news.deleteOne();
    res.json({ message: "Noticia eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar" });
  }
};