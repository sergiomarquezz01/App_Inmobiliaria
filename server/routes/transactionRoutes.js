const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { protect, checkRole } = require('../middleware/auth'); 

// Todas las rutas de transacciones deben estar protegidas, solo para Agentes y Admins
const protectedRoute = [protect, checkRole(['Admin', 'Agent'])];

// @route   GET /api/transactions
// @desc    Obtener listado de transacciones
// @access  Private/Admin, Agent
router.get('/', protectedRoute, transactionController.getTransactions);

// @route   POST /api/transactions
// @desc    Crear una nueva transacción
// @access  Private/Admin, Agent
router.post('/', protectedRoute, transactionController.createTransaction);


module.exports = router;