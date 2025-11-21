const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const { protect, checkRole } = require('../middleware/auth'); 

// @route   GET /api/properties
// @desc    Obtener listado de propiedades
// @access  Public
router.get('/', propertyController.getProperties);

// @route   GET /api/properties/:id
// @desc    Obtener una propiedad específica
// @access  Public
router.get('/:id', propertyController.getPropertyById);

// @route   POST /api/properties
// @desc    Crear una nueva propiedad
// @access  Private (solo Agentes y Administradores)
router.post(
    '/', 
    protect, 
    checkRole(['Admin', 'Agent']), 
    propertyController.createProperty
);

// @route   PUT /api/properties/:id
// @desc    Actualizar una propiedad
// @access  Private (solo Agentes y Administradores)
router.put(
    '/:id', 
    protect, 
    checkRole(['Admin', 'Agent']), 
    propertyController.updateProperty
);

// @route   DELETE /api/properties/:id
// @desc    Eliminar una propiedad
// @access  Private (solo Agentes y Administradores)
router.delete(
    '/:id', 
    protect, 
    checkRole(['Admin', 'Agent']), 
    propertyController.deleteProperty
);


module.exports = router;