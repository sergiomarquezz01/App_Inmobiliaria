// server/server.js


const express = require('express');
const cors = require('cors'); 
const dotenv = require('dotenv');

const { connectDB } = require('./config/db'); 


const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes'); 
const transactionRoutes = require('./routes/transactionRoutes');

dotenv.config();


const app = express();


require('./models');
connectDB(); 


app.use(express.json()); 
app.use(cors()); 


app.get('/', (req, res) => {
    res.send('API del Sistema Inmobiliario Funcionando...');
});


app.use('/api/auth', authRoutes); 
app.use('/api/properties', propertyRoutes); 
app.use('/api/transactions', transactionRoutes); 


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Servidor ejecutándose en el puerto ${PORT}`));