const { Transaction, User, Property } = require('../models');

/**
 * @desc Obtener todas las transacciones (protegido)
 * @route GET /api/transactions
 * @access Private/Admin, Agent
 */
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.findAll({
            // Incluir detalles del agente y la propiedad
            include: [
                { model: User, as: 'agent', attributes: ['id', 'username', 'email'] },
                { model: Property, as: 'property', attributes: ['id', 'title', 'address', 'price'] }
            ],
            order: [['transactionDate', 'DESC']]
        });
        res.status(200).json(transactions);
    } catch (error) {
        console.error("Error al obtener transacciones:", error);
        res.status(500).json({ msg: 'Error al obtener la lista de transacciones.', details: error.message });
    }
};

/**
 * @desc Crear una nueva transacción (venta de propiedad)
 * @route POST /api/transactions
 * @access Private/Admin, Agent
 */
const createTransaction = async (req, res) => {
    const { propertyId, finalPrice, commission, status } = req.body;

    if (!propertyId || !finalPrice) {
        return res.status(400).json({ msg: 'Faltan campos obligatorios: propertyId y finalPrice.' });
    }
    
    try {
        // Opcional: Verificar que la propiedad exista antes de crear la transacción
        const property = await Property.findByPk(propertyId);
        if (!property) {
            return res.status(404).json({ msg: 'La propiedad especificada no existe.' });
        }

        // Crear la transacción
        const newTransaction = await Transaction.create({
            propertyId, 
            finalPrice, 
            commission: commission || 0,
            status: status || 'Completada',
            agentId: req.user.id, // ID del agente autenticado
        });

        // Actualizar el estado de la propiedad a 'Vendido' tras la transacción (opcional pero recomendado)
        await property.update({ status: 'Vendido' });

        res.status(201).json({ 
            msg: 'Transacción registrada exitosamente. Propiedad marcada como Vendida.',
            transaction: newTransaction
        });

    } catch (error) {
        console.error("Error al crear transacción:", error);
        res.status(500).json({ msg: 'Error al crear la transacción.', details: error.message });
    }
};

module.exports = {
    getTransactions,
    createTransaction,
    // Aquí puedes añadir getById, update y delete si es necesario para la gestión
};