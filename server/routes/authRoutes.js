const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// @route   POST /api/auth/register
// @desc    Registrar nuevo usuario (Cliente, Agente, Admin)
// @access  Public
router.post('/register', authController.registerUser);

// @route   POST /api/auth/login
// @desc    Iniciar sesión y obtener token JWT
// @access  Public
// ESTA LÍNEA ES LA QUE FALTABA O ESTABA ERRÓNEA
router.post('/login', authController.loginUser);

module.exports = router;