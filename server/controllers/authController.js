const jwt = require('jsonwebtoken'); // Lo usaremos para el Login
const { User } = require('../models'); // 👈 Importamos el modelo User desde el Hub de modelos

// Nota: la lógica de hasheo de contraseña está ahora en los Hooks del modelo User.js

/**
 * Registra un nuevo usuario (Cliente, Agente o Admin).
 */
const registerUser = async (req, res) => {
    // 1. Extraer datos
    const { username, email, password, role } = req.body;

    // VALIDACIÓN BÁSICA
    if (!username || !email || !password) {
        return res.status(400).json({ msg: 'Por favor, introduce todos los campos requeridos.' });
    }

    try {
        // 2. Verificar si el usuario ya existe por email
        let userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ msg: 'El email ya está registrado.' });
        }
        
        // 3. Verificar si el nombre de usuario ya existe
        userExists = await User.findOne({ where: { username } });
        if (userExists) {
            return res.status(400).json({ msg: 'El nombre de usuario ya está en uso.' });
        }

        // 4. Crear el nuevo usuario en la DB
        // Sequelize ejecutará el HOOK beforeCreate en el modelo para hashear la contraseña
        const newUser = await User.create({
            username,
            email,
            password: password, // Pasamos la contraseña en texto plano para que el Hook la hashee
            // Aseguramos que el rol sea uno válido o por defecto 'Client'
            role: ['Admin', 'Agent', 'Client'].includes(role) ? role : 'Client',
        });

        // 5. Respuesta exitosa
        res.status(201).json({
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            role: newUser.role,
            msg: 'Usuario registrado exitosamente.',
        });

    } catch (error) {
        console.error("ERROR DE REGISTRO:", error.message);
        res.status(500).json({ msg: 'Error en el servidor al intentar registrar el usuario.', details: error.message });
    }
};

/**
 * Función para generar el Token JWT
 */
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// VAMOS A AÑADIR LA LÓGICA DE LOGIN AHORA MISMO
/**
 * Inicia sesión del usuario
 */
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Buscar usuario por email
        const user = await User.findOne({ where: { email } });

        // 2. Verificar si el usuario existe y si la contraseña coincide
        if (user && (await user.comparePassword(password))) {
            // 3. Inicio de sesión exitoso: Generar token y responder
            res.json({
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user.id), // Enviar el token al frontend
            });
        } else {
            // 4. Credenciales inválidas
            res.status(401).json({ msg: 'Credenciales inválidas (Email o Contraseña incorrectos).' });
        }

    } catch (error) {
        console.error("ERROR DE LOGIN:", error.message);
        res.status(500).json({ msg: 'Error en el servidor al intentar iniciar sesión.' });
    }
};


module.exports = {
    registerUser,
    loginUser,
    generateToken
};