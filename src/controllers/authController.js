import Redactor from '../models/Redactor.js';
import jwt from 'jsonwebtoken';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Buscar al redactor por email
    const redactor = await Redactor.findOne({ email });
    if (!redactor) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    // 2. Verificar si el redactor está activo
    if (redactor.status === 'inactive') {
      return res.status(403).json({ message: "Tu cuenta de redactor está suspendida" });
    }

    // 3. Comparar la contraseña enviada con el hash de la DB
    const isMatch = await redactor.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    // 4. Generar el Token JWT (debe usar el mismo SECRET que el Admin)
    const token = jwt.sign(
      { id: redactor._id, role: redactor.role },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    // 5. Responder con el token y datos básicos del usuario
    res.status(200).json({
      success: true,
      token,
      user: {
        id: redactor._id,
        name: redactor.name,
        role: redactor.role
      }
    });

  } catch (error) {
    console.error("Error en Login:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};