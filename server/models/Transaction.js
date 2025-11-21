const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    // Definición del Modelo de Transacción
    const Transaction = sequelize.define('Transaction', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        transactionDate: {
            type: DataTypes.DATEONLY, // Solo fecha
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        finalPrice: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                isDecimal: true,
                min: 0,
            }
        },
        commission: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        status: {
            type: DataTypes.ENUM('Pendiente', 'Completada', 'Cancelada'),
            defaultValue: 'Completada',
            allowNull: false,
        },
   
        agentId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    
        propertyId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        }
    }, {
        timestamps: true,
    });

    return Transaction;
};