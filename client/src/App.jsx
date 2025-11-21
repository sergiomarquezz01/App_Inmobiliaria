import React, { useState, useEffect, useContext } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

const getTransactions = async (token) => {
    try {
        const response = await fetch(`${API_BASE_URL}/transactions`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'No autorizado, token fallido o expirado.');
        }

        return response.json();
    } catch (error) {
        throw new Error(error.message);
    }
};

const createTransaction = async (data, token) => {
    try {
        const response = await fetch(`${API_BASE_URL}/transactions/register`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error al registrar la venta.');
        }

        return response.json();
    } catch (error) {
        throw new Error(error.message);
    }
};
// ---------------------------------------------------------------------


// --- COMPONENTES DE VISTA ---

/**
 * Componente de la pantalla de Login (simulación)
 */
const LoginScreen = ({ onLogin }) => {
    // Definición de estilo con Tailwind CSS
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-xl shadow-2xl transition duration-500 hover:shadow-3xl border border-gray-100">
                <h1 className="text-4xl font-extrabold text-gray-800 mb-2 tracking-tight">Bienvenido</h1>
                <p className="text-lg text-gray-500 mb-8">Panel de Agente Inmobiliario</p>

                <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg mb-6">
                    <p className="font-semibold mb-2">Instrucciones de Simulación:</p>
                    <p className="text-sm">
                        Para simular la sesión de Agente y acceder al panel, sigue estos pasos:
                    </p>
                    <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
                        <li>Presiona **F12** (Herramientas de Desarrollador).</li>
                        <li>Ve a la pestaña **Application** {'>'} **Local Storage** {'>'} `http://localhost:5173`.</li> 
                        <li>Añade/Confirma estas dos claves/valores:</li>
                        <ul className="list-disc list-inside ml-4 mt-1 text-xs font-mono">
                            <li>**Key:** `token` / **Value:** [Tu JWT largo]</li>
                            <li>**Key:** `role` / **Value:** `Agent`</li>
                        </ul>
                        <li>Finalmente, **recarga la página** (F5).</li>
                    </ol>
                </div>

                <button
                    onClick={onLogin}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition duration-300 transform hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50"
                >
                    Continuar (Requiere Token)
                </button>
            </div>
        </div>
    );
};


/**
 * Componente del Panel Principal de Transacciones
 */
const Dashboard = ({ agentRole, onLogout }) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const token = localStorage.getItem('token');

    // Función para obtener las transacciones desde la API
    const fetchTransactions = async () => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const data = await getTransactions(token);
            setTransactions(data || []);
            setSuccessMessage(`Éxito: Se cargaron ${data.length} transacciones.`);
        } catch (err) {
            console.error("Error al cargar transacciones:", err);
            // Capturamos el mensaje de error de la función mock para la UI
            setError(`Error: ${err.message || "Error al conectar con la API."}`); 
            setTransactions([]);
        } finally {
            setLoading(false);
        }
    };

    // Función para registrar una venta DEMO
    const registerDemoSale = async () => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        try {
            // Datos de prueba para una nueva transacción
            const demoData = {
                propertyId: 2, // Asume que la propiedad ID 2 existe y está disponible
                finalPrice: 400000.00,
                commission: 10000.00,
                transactionDate: new Date().toISOString().split('T')[0] // Fecha de hoy
            };

            await createTransaction(demoData, token);
            setSuccessMessage("¡Venta DEMO registrada exitosamente!");
            // Recargar la lista después de registrar la venta
            fetchTransactions();
        } catch (err) {
            console.error("Error al registrar venta:", err);
            setError(`Error: ${err.message || "No se pudo registrar la venta DEMO."}`);
        } finally {
            setLoading(false);
        }
    };

    // Cargar transacciones al montar el componente
    useEffect(() => {
        if (token) {
            fetchTransactions();
        }
    }, [token]);


    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
            <header className="bg-white shadow-lg p-6 rounded-xl mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <h1 className="text-3xl font-bold text-gray-900 tracking-wide">
                    Panel de Transacciones
                </h1>
                <div className="mt-3 sm:mt-0 flex items-center space-x-4">
                    <span className="text-sm font-medium text-gray-600 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                        Rol: <strong className="text-blue-600">{agentRole}</strong>
                    </span>
                    <button
                        onClick={onLogout}
                        className="text-sm font-semibold text-red-600 hover:text-white bg-red-100 hover:bg-red-500 py-1 px-3 rounded-full transition duration-200"
                    >
                        Cerrar Sesión
                    </button>
                </div>
            </header>

            <main className="max-w-6xl mx-auto">
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <button
                        onClick={fetchTransactions}
                        disabled={loading}
                        className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl shadow-lg hover:bg-blue-700 transition duration-300 disabled:opacity-50 flex items-center justify-center"
                    >
                        {loading ? 'Cargando...' : 'Recargar Transacciones'}
                    </button>
                    <button
                        onClick={registerDemoSale}
                        disabled={loading}
                        className="flex-1 px-6 py-3 bg-yellow-500 text-gray-900 font-semibold rounded-xl shadow-lg hover:bg-yellow-600 transition duration-300 disabled:opacity-50 flex items-center justify-center"
                    >
                        Registrar Venta (DEMO)
                    </button>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-4 shadow-md font-medium">
                        {error}
                    </div>
                )}
                {successMessage && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl mb-4 shadow-md font-medium">
                        {successMessage}
                    </div>
                )}

                <h2 className="text-2xl font-semibold text-gray-700 mb-4 mt-6">
                    Listado de Transacciones ({transactions.length})
                </h2>

                <div className="space-y-4">
                    {transactions.length > 0 ? (
                        transactions.map((t, index) => (
                            <TransactionCard key={t.id} transaction={t} index={index + 1} />
                        ))
                    ) : (
                        <p className="text-center text-gray-500 bg-white p-6 rounded-xl shadow-inner">
                            No hay transacciones registradas o no se pudieron cargar.
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
};

/**
 * Componente Tarjeta de Transacción
 */
const TransactionCard = ({ transaction, index }) => {
    // Función para formatear el precio a moneda local (ej: Dólares, simplificado)
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'USD', // Usamos USD como ejemplo
            minimumFractionDigits: 2,
        }).format(amount);
    };

    // Formatear la fecha
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    // Determinar el estilo del estado
    // Nota: El status de las transacciones devueltas por el backend es 'Completada'
    const statusClasses = transaction.status === 'Completada'
        ? 'bg-green-100 text-green-800 border-green-300'
        : 'bg-red-100 text-red-800 border-red-300';

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300 border border-gray-200">
            <div className="flex justify-between items-start border-b pb-3 mb-3 border-gray-100">
                <h3 className="text-xl font-bold text-gray-800">
                    Transacción #{index} | Propiedad ID: <span className="text-blue-600">{transaction.propertyId}</span>
                </h3>
                <span className={`px-3 py-1 text-sm font-semibold rounded-full border ${statusClasses}`}>
                    {transaction.status}
                </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex flex-col">
                    <span className="text-gray-500 font-medium">Precio Final</span>
                    <span className="text-lg font-bold text-green-700">{formatCurrency(transaction.finalPrice)}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-gray-500 font-medium">Comisión</span>
                    <span className="text-md font-semibold text-yellow-600">{formatCurrency(transaction.commission)}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-gray-500 font-medium">Agente</span>
                    <span className="text-md font-medium text-gray-700">{transaction.agentId ? `ID ${transaction.agentId}` : 'N/A'}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-gray-500 font-medium">Fecha</span>
                    <span className="text-md font-medium text-gray-700">{formatDate(transaction.transactionDate)}</span>
                </div>
            </div>

            {/* Simulación de datos de propiedad */}
            <div className="mt-4 pt-3 border-t border-gray-100">
                <p className="text-sm italic text-gray-500">
                    <strong className="text-gray-600">Título de Propiedad (Simulado):</strong> Villa de Prueba para Venta
                </p>
            </div>
        </div>
    );
};


/**
 * Componente Principal de la Aplicación
 */
const App = () => {
    // Utilizamos el estado local para la simulación de Auth. 
    // En una app real, usarías el AuthContext.
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [role, setRole] = useState(null);

    // Chequea el Local Storage al cargar para mantener la sesión
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userRole = localStorage.getItem('role');

        if (token && userRole === 'Agent') {
            setIsLoggedIn(true);
            setRole(userRole);
        } else {
            setIsLoggedIn(false);
            setRole(null);
        }
    }, []);

    const handleLogin = () => {
        // En un escenario real, aquí harías la llamada API de login y guardarías el token/rol
        // Como estamos simulando, solo verificamos si ya están en Local Storage
        const token = localStorage.getItem('token');
        const userRole = localStorage.getItem('role');

        if (token && userRole === 'Agent') {
            setIsLoggedIn(true);
            setRole(userRole);
        } else {
            // Reemplazamos alert() por un console.error o un mensaje en la UI si fuera una app de producción
            console.error('Por favor, sigue las instrucciones de Local Storage antes de continuar.');
        }
    };

    const handleLogout = () => {
        // Limpiar Local Storage y restablecer estado
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setIsLoggedIn(false);
        setRole(null);
        // Recargar para limpiar el estado de la aplicación
        window.location.reload(); 
    };

    return (
        // Se asume que Tailwind CSS está cargado en index.html
        <div className="font-sans antialiased">
            {isLoggedIn && role === 'Agent' ? (
                <Dashboard agentRole={role} onLogout={handleLogout} />
            ) : (
                <LoginScreen onLogin={handleLogin} />
            )}
        </div>
    );
};

export default App;