// client/src/services/transactionService.js
import { getTransactions, createTransaction } from './services/transactionService.js';
// NOTA: Usa 'fetch' estándar para simplificar.

const API_BASE_URL = 'http://localhost:5000/api/transactions';

/**
 * @desc Función auxiliar para obtener el token de autenticación del Local Storage.
 * @returns {object} Headers de autenticación.
 * @throws {Error} Si el token no se encuentra.
 */
const getAuthHeaders = () => {
    // Obtiene el token y rol de Local Storage para autenticación
    const token = localStorage.getItem('token'); 
    if (!token) {
        // En una aplicación real, esto forzaría la redirección al login
        throw new Error("Token de autenticación no encontrado. Por favor, inicie sesión.");
    }
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };
};

/**
 * @desc Llama a la API para obtener todas las transacciones.
 * @access Private/Agent, Admin
 * @returns {Promise<Array>} Lista de transacciones.
 */
export const getTransactions = async () => {
    try {
        const headers = getAuthHeaders();
        const response = await fetch(API_BASE_URL, {
            method: 'GET',
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            // Manejar errores de seguridad (401, 403) o del servidor (500)
            throw new Error(data.msg || `Error ${response.status}: Error al obtener transacciones.`);
        }
        return data;
    } catch (error) {
        console.error("Error en getTransactions:", error.message);
        // Propagar el error para que App.jsx pueda manejar el logout
        throw error;
    }
};

/**
 * @desc Llama a la API para crear una nueva transacción.
 * @access Private/Agent, Admin
 * @param {object} transactionData - Datos de la nueva transacción.
 * @returns {Promise<object>} Objeto de la transacción creada.
 */
export const createTransaction = async (transactionData) => {
    try {
        const headers = getAuthHeaders();
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers,
            body: JSON.stringify(transactionData),
        });

        const data = await response.json();

        if (!response.ok) {
            // Manejar errores de validación o del servidor
            throw new Error(data.msg || `Error ${response.status}: Error desconocido al crear transacción.`);
        }
        return data;
    } catch (error) {
        console.error("Error en createTransaction:", error.message);
        throw error;
    }
};