const { Property, User } = require('../models'); // Importamos Property y User

/**
 * @desc Obtener todas las propiedades
 * @route GET /api/properties
 * @access Public
 */
const getProperties = async (req, res) => {
    try {
        const properties = await Property.findAll({
            // Incluir la información del agente que la publicó
            include: [{
                model: User,
                as: 'agent',
                attributes: ['id', 'username', 'email', 'role'] // Campos del agente a incluir
            }],
            // Opcional: ordenar por fecha de creación descendente
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(properties);
    } catch (error) {
        console.error("Error al obtener propiedades:", error);
        res.status(500).json({ msg: 'Error al obtener la lista de propiedades.', details: error.message });
    }
};

/**
 * @desc Obtener una propiedad por ID
 * @route GET /api/properties/:id
 * @access Public
 */
const getPropertyById = async (req, res) => {
    try {
        const property = await Property.findByPk(req.params.id, {
            include: [{
                model: User,
                as: 'agent',
                attributes: ['id', 'username', 'email', 'role']
            }]
        });

        if (!property) {
            return res.status(404).json({ msg: 'Propiedad no encontrada.' });
        }
        res.status(200).json(property);
    } catch (error) {
        console.error("Error al obtener propiedad por ID:", error);
        res.status(500).json({ msg: 'Error al obtener la propiedad.', details: error.message });
    }
};

/**
 * @desc Crear una nueva propiedad
 * @route POST /api/properties
 * @access Private/Agent, Admin
 */
const createProperty = async (req, res) => {
    // req.user viene del middleware 'protect' y contiene la información del agente autenticado
    const { title, description, address, city, price, type, bedrooms, bathrooms, size } = req.body;

    if (!title || !address || !city || !price || !type) {
        return res.status(400).json({ msg: 'Faltan campos obligatorios para crear la propiedad.' });
    }
    
    try {
        // Creamos la propiedad, asignando el ID del agente autenticado
        const newProperty = await Property.create({
            title, 
            description, 
            address, 
            city, 
            price, 
            type, 
            bedrooms, 
            bathrooms, 
            size,
            agentId: req.user.id, // Asignamos el ID del usuario autenticado
        });

        res.status(201).json({ 
            msg: 'Propiedad creada exitosamente.',
            property: newProperty
        });
    } catch (error) {
        console.error("Error al crear propiedad:", error);
        res.status(500).json({ msg: 'Error al crear la propiedad.', details: error.message });
    }
};

/**
 * @desc Actualizar una propiedad por ID
 * @route PUT /api/properties/:id
 * @access Private/Agent, Admin
 */
const updateProperty = async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    try {
        const property = await Property.findByPk(id);

        if (!property) {
            return res.status(404).json({ msg: 'Propiedad no encontrada para actualizar.' });
        }

        // CONTROL DE AUTORIZACIÓN: Solo el agente que creó la propiedad (o un Admin) puede actualizarla
        if (property.agentId !== req.user.id && req.user.role !== 'Admin') {
            return res.status(403).json({ msg: 'No está autorizado para actualizar esta propiedad.' });
        }

        await property.update(updateData);
        res.status(200).json({ msg: 'Propiedad actualizada exitosamente.', property });

    } catch (error) {
        console.error("Error al actualizar propiedad:", error);
        res.status(500).json({ msg: 'Error al actualizar la propiedad.', details: error.message });
    }
};

/**
 * @desc Eliminar una propiedad por ID
 * @route DELETE /api/properties/:id
 * @access Private/Agent, Admin
 */
const deleteProperty = async (req, res) => {
    const { id } = req.params;

    try {
        const property = await Property.findByPk(id);

        if (!property) {
            return res.status(404).json({ msg: 'Propiedad no encontrada para eliminar.' });
        }
        
        // CONTROL DE AUTORIZACIÓN: Solo el agente que creó la propiedad (o un Admin) puede eliminarla
        if (property.agentId !== req.user.id && req.user.role !== 'Admin') {
            return res.status(403).json({ msg: 'No está autorizado para eliminar esta propiedad.' });
        }

        await property.destroy();
        res.status(200).json({ msg: 'Propiedad eliminada exitosamente.' });

    } catch (error) {
        console.error("Error al eliminar propiedad:", error);
        res.status(500).json({ msg: 'Error al eliminar la propiedad.', details: error.message });
    }
};

module.exports = {
    getProperties,
    getPropertyById,
    createProperty,
    updateProperty,
    deleteProperty,
};