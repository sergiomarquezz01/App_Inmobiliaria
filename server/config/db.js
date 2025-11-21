// server/config/db.js

const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

// Inicializar Sequelize con las variables de entorno de MySQL
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: process.env.DB_DIALECT,
        logging: false, // Desactiva los logs de SQL en la consola
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('Conexión a la Base de Datos MySQL exitosa (Sequelize).');

        // Sincronizar modelos (crea las tablas si no existen)
        // Usaremos { force: false } para no eliminar los datos existentes
        await sequelize.sync({ force: false });
        console.log('Modelos de DB sincronizados.');

    } catch (error) {
        console.error('Error al conectar a la Base de Datos MySQL:', error.message);
        process.exit(1);
    }
};

module.exports = { connectDB, sequelize };