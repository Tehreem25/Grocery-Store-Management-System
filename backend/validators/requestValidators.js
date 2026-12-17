
const { ObjectId } = require('mongodb');

// Validate customer registration
const validateRegister = (req, res, next) => {
    const { name, email, password } = req.body;

    if (
        typeof name !== 'string' ||
        name.trim().length < 2 ||
        name.trim().length > 50 ||
        !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name.trim())
    ) {
        return res.status(400).json({
            message: 'Name must contain only letters and spaces (2-50 characters)'
        });
    }

    if (
        typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.status(400).json({
            message: 'Please enter a valid email address'
        });
    }

    if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({
            message: 'Password must be at least 8 characters'
        });
    }

    next();
};


// Validate product creation
const validateProduct = (req, res, next) => {
    const { name, category, price, stock, productCode } = req.body;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        name.trim().length > 100
    ) {
        return res.status(400).json({
            message: 'Product name is required (maximum 100 characters)'
        });
    }

    if (
        typeof category !== 'string' ||
        !category.trim() ||
        category.trim().length > 50
    ) {
        return res.status(400).json({
            message: 'A valid category is required'
        });
    }

    if (
        typeof price !== 'number' ||
        !Number.isFinite(price) ||
        price < 1 ||
        price > 1000000
    ) {
        return res.status(400).json({
            message: 'Price must be between 1 and 1000000'
        });
    }

    if (
        !Number.isInteger(stock) ||
        stock < 0 ||
        stock > 100000
    ) {
        return res.status(400).json({
            message: 'Stock must be an integer between 0 and 100000'
        });
    }

    if (
        typeof productCode !== 'string' ||
        !productCode.trim() ||
        productCode.trim().length > 50
    ) {
        return res.status(400).json({
            message: 'A valid product code is required'
        });
    }

    next();
};


// Validate product update
const validateProductUpdate = (req, res, next) => {
    const allowedFields = ['name', 'category', 'price', 'stock', 'productCode'];
    const updates = req.body;

    if (
        !updates ||
        typeof updates !== 'object' ||
        Array.isArray(updates) ||
        Object.keys(updates).length === 0
    ) {
        return res.status(400).json({
            message: 'At least one product field is required'
        });
    }

    const invalidField = Object.keys(updates).find(
        field => !allowedFields.includes(field)
    );

    if (invalidField) {
        return res.status(400).json({
            message: `Field "${invalidField}" cannot be updated`
        });
    }

    const { name, category, price, stock, productCode } = updates;

    if (name !== undefined &&
        (typeof name !== 'string' || !name.trim() || name.trim().length > 100)) {
        return res.status(400).json({
            message: 'Invalid product name'
        });
    }

    if (category !== undefined &&
        (typeof category !== 'string' || !category.trim() || category.trim().length > 50)) {
        return res.status(400).json({
            message: 'Invalid category'
        });
    }

    if (price !== undefined &&
        (typeof price !== 'number' || !Number.isFinite(price) || price < 1 || price > 1000000)) {
        return res.status(400).json({
            message: 'Price must be between 1 and 1000000'
        });
    }

    if (stock !== undefined &&
        (!Number.isInteger(stock) || stock < 0 || stock > 100000)) {
        return res.status(400).json({
            message: 'Stock must be an integer between 0 and 100000'
        });
    }

    if (productCode !== undefined &&
        (typeof productCode !== 'string' || !productCode.trim() || productCode.trim().length > 50)) {
        return res.status(400).json({
            message: 'Invalid product code'
        });
    }

    next();
};


// Validate order creation
const validateOrder = (req, res, next) => {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
        return res.status(400).json({
            message: 'Order must contain between 1 and 100 items'
        });
    }

    for (const item of items) {
        if (
            !item ||
            typeof item.productId !== 'string' ||
            !ObjectId.isValid(item.productId) ||
            !Number.isInteger(item.quantity) ||
            item.quantity < 1 ||
            item.quantity > 100000
        ) {
            return res.status(400).json({
                message: 'Each order item must have a valid product ID and quantity'
            });
        }
    }

    next();
};


module.exports = {
    validateRegister,
    validateProduct,
    validateProductUpdate,
    validateOrder
};
