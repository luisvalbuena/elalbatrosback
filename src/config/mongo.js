import mongoose from 'mongoose';

const dbConnect = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`\x1b[32m%s\x1b[0m`, `✅ MongoDB Conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\x1b[31m%s\x1b[0m`, `❌ Error de conexión: ${error.message}`);
    process.exit(1);
  }
};

export default dbConnect;