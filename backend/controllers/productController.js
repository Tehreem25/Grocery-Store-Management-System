
const { ObjectId, Int32 } = require('mongodb');
const { getDB } = require('../config/db');

const getProducts = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const filter = {};

        if (req.query.category) {
            filter.category = req.query.category;
        }

        if (req.query.search) {
            const safeSearch = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filter.name = { $regex: safeSearch, $options: 'i' };
        }

        const products = getDB().collection('products');

        const [data, total] = await Promise.all([
            products.find(filter, {
                projection: {
                    name: 1,
                    category: 1,
                    price: 1,
                    stock: 1,
                    productCode: 1
                }
            }).sort({ productCode: 1 }).skip(skip).limit(limit).toArray(),

            products.countDocuments(filter)
        ]);

        res.json({
            page,
            limit,
            totalProducts: total,
            totalPages: Math.ceil(total / limit),
            products: data
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const addProduct = async (req, res) => {
    try {
        const { name, category, price, stock, productCode } = req.body;

        if (!name || !category || !productCode ||
            !Number.isFinite(price) || !Number.isInteger(stock)) {
            return res.status(400).json({
                message: 'Please provide valid product details'
            });
        }

        const result = await getDB().collection('products').insertOne({
            name: name.trim(),
            category: category.trim(),
            price,
            stock: new Int32(stock),
            productCode: productCode.trim(),
            createdAt: new Date()
        });

        res.status(201).json({
            message: 'Product added successfully',
            productId: result.insertedId
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product ID' });
        }

        const allowed = ['name', 'category', 'price', 'stock'];
        const updates = {};

        for (const key of allowed) {
            if (req.body[key] !== undefined) {
                updates[key] = req.body[key];
            }
        }

        if (updates.stock !== undefined) {
            if (!Number.isInteger(updates.stock)) {
                return res.status(400).json({ message: 'Stock must be an integer' });
            }

            updates.stock = new Int32(updates.stock);
        }

        if (updates.price !== undefined &&
            (typeof updates.price !== 'number' || !Number.isFinite(updates.price))) {
            return res.status(400).json({ message: 'Invalid price' });
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: 'No valid fields provided' });
        }

        const result = await getDB().collection('products').updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updates }
        );

        if (!result.matchedCount) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product ID' });
        }

        const result = await getDB().collection('products').deleteOne({
            _id: new ObjectId(req.params.id)
        });

        if (!result.deletedCount) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
};
