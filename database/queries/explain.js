
require('dotenv').config({
    path: require('path').resolve(__dirname, '../../backend/.env')
});

const { MongoClient } = require('mongodb');

const testQuery = async () => {
    const client = new MongoClient(process.env.MONGO_URI);

    try {
        await client.connect();

        const db = client.db(process.env.DB_NAME);
        const products = db.collection('products');

        const query = { name: 'Milk 1' };

        const before = await products.find(query)
            .hint({ $natural: 1 })
            .explain('executionStats');

        await products.createIndex({ name: 1 });

        const after = await products.find(query)
            .hint({ name: 1 })
            .explain('executionStats');

        console.log('\nBEFORE INDEX');
        console.log({
            totalDocsExamined: before.executionStats.totalDocsExamined,
            executionTimeMillis: before.executionStats.executionTimeMillis
        });

        console.log('\nAFTER INDEX');
        console.log({
            totalDocsExamined: after.executionStats.totalDocsExamined,
            executionTimeMillis: after.executionStats.executionTimeMillis
        });

        console.log('\nQuery optimization comparison completed');
    } catch (error) {
        console.error('Explain error:', error.message);
        process.exitCode = 1;
    } finally {
        await client.close();
    }
};

testQuery();
