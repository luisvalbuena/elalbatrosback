import mongoose from 'mongoose';
import News from '../models/News.js';
import ExternalNews from '../models/ExternalNews.js';
import axios from 'axios';
import { draftNewsWithAI } from '../services/aiService.js';

const esperar = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 🔒 CERROJO EN MEMORIA: Esto es instantáneo y global para el servidor
let isProcessingAI = false;

export const triggerDailyAI = async (req, res) => {
  const TEST_LIMIT = 24 * 60 * 60 * 1000;
  const now = new Date();

  // 1. BLOQUEO INSTANTÁNEO (Si ya hay un proceso, aborta en el acto)
  if (isProcessingAI) {
    console.log("🚫 [IA] Bloqueo de memoria: Ya hay una instancia trabajando.");
    const fastNews = await News.find({ isPortada: true }).sort({ createdAt: -1 }).limit(4);
    if (res?.status) return res.status(200).json({ news: fastNews });
    return;
  }

  try {
    // 2. BUSCAR TRACKER EN DB
    let tracker = await ExternalNews.findOne({ type: 'ai_sync_tracker' });

    if (tracker) {
      const diff = now - new Date(tracker.updatedAt);
      if (diff < TEST_LIMIT) {
        console.log(`ℹ️ [IA] Límite activo. Faltan ${Math.round((TEST_LIMIT - diff)/1000)}s.`);
        const existingNews = await News.find({ isPortada: true }).sort({ createdAt: -1 }).limit(4);
        if (res?.status) return res.status(200).json({ news: existingNews });
        return;
      }
    }

    // 3. ACTIVAR SEMÁFOROS (Memoria + DB)
    isProcessingAI = true; // Cerramos el paso a cualquier otra petición
    
    if (!tracker) {
      tracker = new ExternalNews({ type: 'ai_sync_tracker', updatedAt: now });
    } else {
      tracker.updatedAt = now;
    }
    await tracker.save();

    console.log("🚀 [IA] Iniciando proceso único de redacción...");

    // ... (Tu lógica de Bot Redactor y GNews igual que antes) ...
    const Redactor = mongoose.model('Redactor'); 
    let botRedactor = await Redactor.findOne({ email: 'agencias@elalbatros.es' });
    if (!botRedactor) {
      botRedactor = new Redactor({ name: 'Agencias (IA)', email: 'agencias@elalbatros.es', password: '...' });
      await botRedactor.save();
    }

    const response = await axios.get(`https://gnews.io/api/v4/top-headlines?category=general&lang=es&country=es&max=4&apikey=${process.env.GNEWS_API_KEY}`);
    const cables = response.data.articles;

    if (!cables?.length) {
      isProcessingAI = false; // Liberamos si no hay cables
      if (res?.status) res.status(404).json({ message: "Sin cables" });
      return;
    }

    // Limpieza de portada
    await News.updateMany({ isPortada: true }, { isPortada: false });

    let newsCreated = [];
    let portadaCount = 0;

    for (const cable of cables) {
      if (portadaCount >= 4) break;

      // Verificación de duplicados
      const exists = await News.findOne({ title: cable.title });
      if (exists) {
        exists.isPortada = true;
        await exists.save();
        newsCreated.push(exists);
        portadaCount++;
        continue;
      }

      if (portadaCount > 0) await esperar(4000);

      const aiContent = await draftNewsWithAI(cable);
      if (aiContent) {
        try {
          const newNews = new News({
            ...aiContent,
            mainImage: cable.image || 'https://via.placeholder.com/800x400',
            author: botRedactor._id,
            category: 'Internacional',
            isPortada: true 
          });
          await newNews.save();
          newsCreated.push(newNews);
          portadaCount++;
          console.log(`📝 [IA] (${portadaCount}/4) Publicada.`);
        } catch (dbError) {
          if (dbError.code === 11000) continue;
        }
      }
    }

    console.log(`✅ [IA] Ciclo terminado con éxito.`);
    if (res?.status) res.status(200).json({ news: newsCreated });

  } catch (error) {
    console.error("❌ [IA Error]:", error.message);
    if (res?.status) res.status(500).json({ error: error.message });
  } finally {
    // 4. LIBERAR CERROJO
    // Importante: Pase lo que pase, al final liberamos el proceso para la siguiente vez
    isProcessingAI = false; 
    console.log("🔓 [IA] Semáforo de memoria liberado.");
  }
};