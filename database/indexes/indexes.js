
require('dotenv').config({
    path: require('path').resolve(__dirname, '../../backend/.env')
});

const { MongoClient } = require('mongodb');

const createIndexes = async () => {
    const client = new MongoClient(process.env.MONGO_URI);

    try {
        await client.connect();

        const db = client.db(process.env.DB_NAME);

        const products = db.collection('products');
        const users = db.collection('users');
        const orders = db.collection('orders');
        const orderItems = db.collection('orderItems');

        await products.createIndex({ name: 1 });
        await products.createIndex(
            { productCode: 1 },
            { unique: true }
        );
        await products.createIndex({
            category: 1,
            price: 1
        });

        await users.createIndex(
            { email: 1 },
            { unique: true }
        );

        await orders.createIndex({
            userId: 1,
            createdAt: -1
        });

        await orderItems.createIndex({
            productId: 1
        });

        console.log('All indexes created successfully');
        console.log('Product indexes:', await products.indexes());
    } catch (error) {
        console.error('Index creation error:', error.message);
        process.exitCode = 1;
    } finally {
        await client.close();
    }
};
createIndexes();
