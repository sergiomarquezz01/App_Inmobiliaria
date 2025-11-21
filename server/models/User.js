const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
    // Definición del Modelo de Usuario
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        username: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            }
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        role: {
            type: DataTypes.ENUM('Admin', 'Agent', 'Client'), // Roles permitidos
            defaultValue: 'Client', 
            allowNull: false,
        },
    }, {
        timestamps: true,
        // Hooks (Ganchos) de Sequelize para hashear la contraseña antes de guardar
        hooks: {
            beforeCreate: async (user) => {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            },
            beforeUpdate: async (user) => {
                if (user.changed('password')) {
                    const salt = await bcrypt.genSalt(10);
                    user.password = await bcrypt.hash(user.password, salt);
                }
            }
        }
    });

    // Método de instancia para comparar contraseñas
    User.prototype.comparePassword = async function (enteredPassword) {
        // Usa bcrypt.compare para comparar la contraseña ingresada con el hash guardado
        return await bcrypt.compare(enteredPassword, this.password);
    };

    return User;
};