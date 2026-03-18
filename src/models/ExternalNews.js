import mongoose from 'mongoose';

const externalNewsSchema = new mongoose.Schema({
  type: { 
    type: String, 
    default: 'lasthour', 
    unique: true 
  },
  articles: { 
    type: Array, 
    required: true 
  }
}, { 
  timestamps: true // Esto nos permite saber CUÁNDO se actualizó por última vez
});

export default mongoose.model('ExternalNews', externalNewsSchema);