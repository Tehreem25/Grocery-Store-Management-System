
const { getDB } = require('../config/db');

const getSalesReport = async (req, res) => {
    try {
        const db = getDB();

        const summary = await db.collection('orders').aggregate([
            {
                $match: { status: 'completed' }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalAmount' },
                    totalOrders: { $sum: 1 },
                    totalItemsSold: { $sum: '$totalItems' }
                }
            }
        ]).toArray();

        const bestSelling = await db.collection('orderItems').aggregate([
            {
                $match: {}
            },
            {
                $group: {
                    _id: '$productId',
                    quantitySold: { $sum: '$quantity' },
                    revenue: { $sum: '$subtotal' }
                }
            },
            {
                $sort: { quantitySold: -1 }
            },
            {
                $limit: 5
            },
            {
                $lookup: {
                    from: 'products',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            {
                $unwind: '$product'
            },
            {
                $project: {
                    _id: 0,
                    productName: '$product.name',
                    category: '$product.category',
                    quantitySold: 1,
                    revenue: 1
                }
            }
        ]).toArray();

        res.json({
            summary: summary[0] || {
                totalRevenue: 0,
                totalOrders: 0,
                totalItemsSold: 0
            },
            bestSelling
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getSalesReport };
