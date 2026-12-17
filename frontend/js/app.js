
let currentPage = 1;
let searchTerm = '';
let cart = JSON.parse(localStorage.getItem('cart') || '[]');

const showMessage = (id, message, success = false) => {
    const element = document.getElementById(id);
    if (!element) return;

    element.textContent = message;
    element.className = success ? 'text-success mt-2' : 'text-danger mt-2';
};

const saveCart = () => {
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
};

const renderCart = () => {
    const container = document.getElementById('cartItems');
    if (!container) return;

    if (cart.length === 0) {
        container.textContent = 'Your cart is empty.';
        return;
    }

    container.innerHTML = '';

    cart.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = 'd-flex justify-content-between border-bottom py-2';

        const name = document.createElement('span');
        name.textContent = `${item.name} x ${item.quantity}`;

        const remove = document.createElement('button');
        remove.className = 'btn btn-sm btn-outline-danger';
        remove.textContent = 'Remove';
        remove.addEventListener('click', () => {
            cart.splice(index, 1);
            saveCart();
        });

        row.append(name, remove);
        container.appendChild(row);
    });
};

const loadProducts = async (append = false) => {
    try {
        const result = await API.getProducts(currentPage, searchTerm);
        const container = document.getElementById('productList');

        if (!container) return;
        if (!append) container.innerHTML = '';

        result.products.forEach(product => {
            const column = document.createElement('div');
            column.className = 'col-md-4 col-lg-3';

            const card = document.createElement('div');
            card.className = 'product-card';

            const name = document.createElement('h5');
            name.textContent = product.name;

            const category = document.createElement('p');
            category.textContent = product.category;

            const price = document.createElement('p');
            price.className = 'price';
            price.textContent = `Rs. ${product.price}`;

            const stock = document.createElement('p');
            stock.textContent = `Stock: ${product.stock}`;

            const button = document.createElement('button');
            button.className = 'btn btn-success w-100';
            button.textContent = 'Add to Cart';
            button.disabled = product.stock < 1;

            button.addEventListener('click', () => {
                const existing = cart.find(
                    item => item.productId === product._id
                );

                if (existing) {
                    if (existing.quantity >= product.stock) {
                        alert('Maximum available stock reached');
                        return;
                    }
                    existing.quantity++;
                } else {
                    cart.push({
                        productId: product._id,
                        name: product.name,
                        quantity: 1
                    });
                }

                saveCart();
            });

            card.append(name, category, price, stock, button);
            column.appendChild(card);
            container.appendChild(column);
        });

        const loadMore = document.getElementById('loadMore');
        if (loadMore) {
            loadMore.disabled = currentPage >= result.totalPages;
        }
    } catch (error) {
        showMessage('cartMessage', error.message);
    }
};

const placeOrder = async () => {
    try {
        if (!localStorage.getItem('token')) {
            location.href = 'login.html';
            return;
        }

        if (cart.length === 0) {
            showMessage('cartMessage', 'Your cart is empty');
            return;
        }

        const items = cart.map(item => ({
            productId: item.productId,
            quantity: item.quantity
        }));

        const result = await API.createOrder(items);

        cart = [];
        saveCart();

        showMessage('cartMessage', result.message, true);
    } catch (error) {
        showMessage('cartMessage', error.message);
    }
};

const setupLogin = () => {
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', async event => {
        event.preventDefault();

        try {
            const result = await API.login({
                email: document.getElementById('loginEmail').value,
                password: document.getElementById('loginPassword').value
            });

            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));

            location.href = 'dashboard.html';
        } catch (error) {
            showMessage('authMessage', error.message);
        }
    });
};

const setupRegister = () => {
    const form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', async event => {
        event.preventDefault();

        try {
            const result = await API.register({
                name: document.getElementById('registerName').value,
                email: document.getElementById('registerEmail').value,
                password: document.getElementById('registerPassword').value
            });

            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));

            location.href = 'dashboard.html';
        } catch (error) {
            showMessage('authMessage', error.message);
        }
    });
};

const loadDashboard = async () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    if (!user || !localStorage.getItem('token')) {
        location.href = 'login.html';
        return;
    }

    document.getElementById('welcomeMessage').textContent =
        `Welcome, ${user.name} (${user.role})`;

    if (user.role === 'admin') {
        document.getElementById('adminPanel').classList.remove('d-none');
        document.getElementById('actionHeading').textContent = 'Actions';
    }

    await loadDashboardProducts(user.role);
    await loadOrders();
};

const loadDashboardProducts = async (role) => {
    try {
        const result = await API.getProducts(1);
        const table = document.getElementById('dashboardProducts');

        table.innerHTML = '';

        result.products.forEach(product => {
            const row = document.createElement('tr');

            const values = [
                product.name,
                product.category,
                `Rs. ${product.price}`,
                product.stock
            ];

            values.forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });

            const action = document.createElement('td');

            if (role === 'admin') {
                const button = document.createElement('button');
                button.className = 'btn btn-sm btn-danger';
                button.textContent = 'Delete';

                button.addEventListener('click', async () => {
                    if (!confirm('Delete this product?')) return;

                    try {
                        await API.deleteProduct(product._id);
                        await loadDashboardProducts(role);
                    } catch (error) {
                        alert(error.message);
                    }
                });

                action.appendChild(button);
            } else {
                action.textContent = 'Customer';
            }

            row.appendChild(action);
            table.appendChild(row);
        });
    } catch (error) {
        alert(error.message);
    }
};

const setupProductForm = () => {
    const form = document.getElementById('productForm');
    if (!form) return;

    form.addEventListener('submit', async event => {
        event.preventDefault();

        try {
            await API.addProduct({
                name: document.getElementById('productName').value,
                category: document.getElementById('productCategory').value,
                price: Number(document.getElementById('productPrice').value),
                stock: Number(document.getElementById('productStock').value),
                productCode: document.getElementById('productCode').value
            });

            showMessage('productMessage', 'Product added successfully', true);
            form.reset();
            await loadDashboardProducts('admin');
        } catch (error) {
            showMessage('productMessage', error.message);
        }
    });
};

const setupReport = () => {
    const button = document.getElementById('reportBtn');
    if (!button) return;

    button.addEventListener('click', async () => {
        try {
            const result = await API.getSalesReport();
            const container = document.getElementById('salesReport');

            container.innerHTML = '';

            const summary = document.createElement('p');
            summary.textContent =
                `Revenue: Rs. ${result.summary.totalRevenue} | ` +
                `Orders: ${result.summary.totalOrders} | ` +
                `Items sold: ${result.summary.totalItemsSold}`;

            container.appendChild(summary);

            result.bestSelling.forEach(product => {
                const row = document.createElement('p');
                row.textContent =
                    `${product.productName} — ${product.quantitySold} sold`;
                container.appendChild(row);
            });
        } catch (error) {
            showMessage('salesReport', error.message);
        }
    });
};

const loadOrders = async () => {
    try {
        const result = await API.getMyOrders();
        const container = document.getElementById('myOrders');

        container.innerHTML = '';

        if (result.orders.length === 0) {
            container.textContent = 'No orders yet.';
            return;
        }

        result.orders.forEach(order => {
            const row = document.createElement('p');
            row.textContent =
                `Order: ${order._id} | Total: Rs. ${order.totalAmount}`;
            container.appendChild(row);
        });
    } catch (error) {
        showMessage('myOrders', error.message);
    }
};

const setupLogout = () => {
    const button = document.getElementById('logoutBtn');
    if (!button) return;

    button.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        location.href = 'index.html';
    });
};

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('productList')) {
        loadProducts();
        renderCart();

        document.getElementById('checkoutBtn')
            .addEventListener('click', placeOrder);

        document.getElementById('loadMore')
            .addEventListener('click', () => {
                currentPage++;
                loadProducts(true);
            });

        document.getElementById('searchInput')
            .addEventListener('input', event => {
                searchTerm = event.target.value;
                currentPage = 1;
                loadProducts();
            });
    }

    setupLogin();
    setupRegister();
    setupProductForm();
    setupReport();
    setupLogout();

    if (document.getElementById('dashboardProducts')) {
        loadDashboard();
    }
});
