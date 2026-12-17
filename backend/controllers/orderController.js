
const { ObjectId, Int32 } = require('mongodb');
const { getDB, getClient } = require('../config/db');

const createOrder = async (req, res) => {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
    }

    const session = getClient().startSession();

    try {
        let createdOrder;

        await session.withTransaction(async () => {
            const db = getDB();
            const orderItems = [];
            let totalAmount = 0;
            let totalItems = 0;

            for (const item of items) {
                const { productId, quantity } = item;

                if (!ObjectId.isValid(productId) ||
                    !Number.isInteger(quantity) ||
                    quantity < 1 || quantity > 1000) {
                    throw new Error('Invalid product or quantity');
                }

                const product = await db.collection('products').findOneAndUpdate(
                    {
                        _id: new ObjectId(productId),
                        stock: { $gte: new Int32(quantity) }
                    },
                    {
                        $inc: { stock: new Int32(-quantity) }
                    },
                    {
                        session,
                        returnDocument: 'after'
                    }
                );

                if (!product) {
                    throw new Error('Product unavailable or insufficient stock');
                }

                const subtotal = product.price * quantity;

                totalAmount += subtotal;
                totalItems += quantity;

                orderItems.push({
                    productId: product._id,
                    productName: product.name,
                    quantity: new Int32(quantity),
                    price: product.price,
                    subtotal,
                    createdAt: new Date()
                });
            }

            const order = {
                userId: req.user.id,
                totalAmount: Number(totalAmount.toFixed(2)),
                totalItems: new Int32(totalItems),
                status: 'completed',
                createdAt: new Date()
            };

            const result = await db.collection('orders').insertOne(
                order,
                { session }
            );

            const itemsToInsert = orderItems.map(item => ({
                ...item,
                orderId: result.insertedId
            }));

            await db.collection('orderItems').insertMany(
                itemsToInsert,
                { session }
            );

            createdOrder = {
                orderId: result.insertedId,
                totalAmount: order.totalAmount,
                totalItems
            };
        }, {
            readConcern: { level: 'snapshot' },
            writeConcern: { w: 'majority' },
            readPreference: 'primary'
        });

        res.status(201).json({
            message: 'Order placed successfully',
            order: createdOrder
        });
    } catch (error) {
        const unavailable = error.message.includes('unavailable') ||
            error.message.includes('insufficient stock');

        res.status(unavailable ? 409 : 400).json({
            message: error.message,
            rollback: 'All transaction changes were cancelled'
        });
    } finally {
        await session.endSession();
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await getDB().collection('orders')
            .find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .toArray();

        res.json({ orders });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createOrder, getMyOrders };
