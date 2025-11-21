const jwt = require('jsonwebtoken');
const { User } = require('../models'); // Importamos el modelo User desde el Hub de modelos

/**
 * Middleware para proteger rutas: verifica el JWT en el encabezado Authorization.
 */
const protect = async (req, res, next) => {
    let token;

    // 1. Verificar si existe el token en el encabezado Authorization
    // El formato es generalmente: 'Bearer [TOKEN_AQUI]'
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Obtener el token (quitar 'Bearer ' del inicio)
            token = req.headers.authorization.split(' ')[1];

            // 2. Decodificar el token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 3. Buscar el usuario en la DB usando el ID decodificado (excluyendo la contraseña)
            // Guardamos el objeto de usuario en req.user para usarlo en las rutas subsiguientes
            const user = await User.findByPk(decoded.id, {
                attributes: { exclude: ['password'] } // No traemos el hash de la contraseña
            });

            if (!user) {
                return res.status(401).json({ msg: 'Token inválido, usuario no encontrado.' });
            }

            req.user = user; // Usuario autenticado disponible en la petición
            next(); // Continuar con la siguiente función (el controlador de ruta o el checkRole)

        } catch (error) {
            console.error(error);
            // Si el token es inválido o ha expirado
            res.status(401).json({ msg: 'No autorizado, token fallido o expirado.' });
        }
    }

    if (!token) {
        res.status(401).json({ msg: 'No autorizado, no hay token.' });
    }
};

/**
 * Middleware para verificar si el usuario autenticado tiene alguno de los roles permitidos.
 * Uso: checkRole(['Admin', 'Agent'])
 */
const checkRole = (roles) => (req, res, next) => {
    // req.user viene del middleware 'protect'
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ 
            msg: `Acceso denegado. Se requiere uno de los siguientes roles: ${roles.join(', ')}. Su rol actual es: ${req.user ? req.user.role : 'ninguno'}` 
        });
    }
    next();
};

module.exports = { protect, checkRole };