
const { MongoClient } = require('mongodb');

let client;
let database;

const connectDB = async () => {
    try {
        client = new MongoClient(process.env.MONGO_URI);

        await client.connect();

        database = client.db(process.env.DB_NAME);

        await database.command({ ping: 1 });

        console.log('MongoDB connected successfully');
        console.log('Database:', database.databaseName);
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exit(1);
    }
};

const getDB = () => {
    if (!database) {
        throw new Error('Database is not connected');
    }

    return database;
};

const getClient = () => {
    if (!client) {
        throw new Error('MongoDB client is not connected');
    }

    return client;
};

module.exports = { connectDB, getDB, getClient };
