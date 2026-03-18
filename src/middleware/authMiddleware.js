import jwt from 'jsonwebtoken';

/**
 * Middleware para proteger rutas privadas
 * Verifica que el token JWT enviado en el header sea válido
 */
export const protect = async (req, res, next) => {
  let token;

  // 1. Verificar si el token viene en los headers (formato: Bearer <token>)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // 2. Extraer el token del string "Bearer XXXXXX"
      token = req.headers.authorization.split(' ')[1];

      // 3. Verificar el token usando la clave secreta del .env
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      /**
       * 4. Inyectar los datos del usuario decodificado en el objeto req.
       * Esto permite que los controladores (como newsController) 
       * sepan qué redactor está haciendo la petición mediante req.user.id
       */
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role
      };

      // 5. Todo OK, pasamos al siguiente middleware o al controlador
      return next();

    } catch (error) {
      console.error("Error en la verificación del token:", error.message);
      return res.status(401).json({ 
        message: 'Sesión no válida o expirada. Por favor, inicia sesión de nuevo.' 
      });
    }
  }

  // 6. Si no hay token en absoluto
  if (!token) {
    return res.status(401).json({ 
      message: 'No autorizado. Se requiere un token de acceso.' 
    });
  }
};