import mongoose from 'mongoose';

const NewsSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, required: true },
  mainImage: { type: String, required: true }, 
  paragraph1: { type: String, required: true },
  secondaryImage: { type: String }, 
  paragraph2: { type: String },
  paragraph3: { type: String },
  slug: { type: String, unique: true }, 
  author: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Redactor', 
    required: true 
  },
  category: { type: String, default: 'General' },
  status: { type: String, enum: ['draft', 'published'], default: 'published' },
  // 💡 CAMBIO CLAVE: Permitimos que las noticias se marquen para la portada
  isPortada: { type: Boolean, default: false } 
}, { timestamps: true });

/**
 * Middleware para crear un slug básico antes de guardar.
 * Eliminamos 'next' para evitar el TypeError en Mongoose v6+
 */
NewsSchema.pre('save', function() {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^\w ]+/g, '') // Elimina caracteres especiales
      .replace(/ +/g, '-');    // Reemplaza espacios por guiones
  }
});

export default mongoose.model('News', NewsSchema);