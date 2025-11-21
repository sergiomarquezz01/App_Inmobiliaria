const { sequelize } = require('../config/db');

// Importar todos los modelos
const User = require('./User')(sequelize); 
const Property = require('./Property')(sequelize); 
const Transaction = require('./Transaction')(sequelize); 
// const Visit = require('./Visit')(sequelize); 

// --- Definir Asociaciones (Relaciones) ---

// 1. Relaciones de Usuario (Agente)
User.hasMany(Property, {
    foreignKey: 'agentId', 
    as: 'properties',      
});
Property.belongsTo(User, {
    foreignKey: 'agentId',
    as: 'agent',           
});

// 2. Relaciones de Transacción
// Un Usuario (Agente) puede tener muchas Transacciones (ventas)
User.hasMany(Transaction, {
    foreignKey: 'agentId',
    as: 'sales',
});
Transaction.belongsTo(User, {
    foreignKey: 'agentId',
    as: 'agent',
});

// Una Propiedad puede estar en muchas Transacciones (si la borramos, se borra la transacción)
Property.hasMany(Transaction, {
    foreignKey: 'propertyId',
    as: 'transactions',
    onDelete: 'CASCADE', // Si se elimina la propiedad, se eliminan las transacciones asociadas
});
Transaction.belongsTo(Property, {
    foreignKey: 'propertyId',
    as: 'property',
});


const db = {
    sequelize,
    User,
    Property,
    Transaction, // Exportamos el nuevo modelo Transaction
};

// Exportar el Hub que contiene la instancia de sequelize y todos los modelos
module.exports = db;