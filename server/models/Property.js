const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {

    const Property = sequelize.define('Property', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        address: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        city: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        price: {
            type: DataTypes.DECIMAL(10, 2), 
            allowNull: false,
            validate: {
                isDecimal: true,
                min: 0,
            }
        },
        type: {
            type: DataTypes.ENUM('Apartamento', 'Casa', 'Terreno', 'Local Comercial'),
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('Disponible', 'Vendido', 'Reservado'),
            defaultValue: 'Disponible',
            allowNull: false,
        },
        bedrooms: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        bathrooms: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        size: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
       
        agentId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        }
    }, {
        timestamps: true, 
    });

    return Property;
};