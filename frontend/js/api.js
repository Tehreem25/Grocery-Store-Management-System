
const API_URL = 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
}

const API = {
    getProducts: (page = 1, search = '') =>
        apiRequest(`/products?page=${page}&limit=12&search=${encodeURIComponent(search)}`),

    register: (user) =>
        apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(user)
        }),

    login: (user) =>
        apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify(user)
        }),

    addProduct: (product) =>
        apiRequest('/products', {
            method: 'POST',
            body: JSON.stringify(product)
        }),

    updateProduct: (id, product) =>
        apiRequest(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(product)
        }),

    deleteProduct: (id) =>
        apiRequest(`/products/${id}`, {
            method: 'DELETE'
        }),

    createOrder: (items) =>
        apiRequest('/orders', {
            method: 'POST',
            body: JSON.stringify({ items })
        }),

    getMyOrders: () =>
        apiRequest('/orders/my'),

    getSalesReport: () =>
        apiRequest('/reports/sales')
};

window.API = API;
window.apiRequest = apiRequest;
