
require('dotenv').config({ path: '../backend/.env' });

const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/?replicaSet=rs0';
const dbName = process.env.DB_NAME || 'grocery_store';

const client = new MongoClient(uri);

const validators = {
    products: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['name', 'category', 'price', 'stock', 'productCode'],
            properties: {
                name: {
                    bsonType: 'string',
                    minLength: 2,
                    maxLength: 100
                },
                category: {
                    bsonType: 'string',
                    minLength: 2,
                    maxLength: 50
                },
                price: {
                    bsonType: ['double', 'int', 'long', 'decimal'],
                    minimum: 1,
                    maximum: 1000000
                },
                stock: {
                    bsonType: 'int',
                    minimum: 0,
                    maximum: 100000
                },
                productCode: {
                    bsonType: 'string',
                    minLength: 1,
                    maxLength: 50
                }
            }
        }
    },

    users: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['name', 'email', 'passwordHash', 'role'],
            properties: {
                name: {
                    bsonType: 'string',
                    minLength: 2,
                    maxLength: 50,
                    pattern: '^[A-Za-z]+(?: [A-Za-z]+)*$'
                },
                email: {
                    bsonType: 'string',
                    pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'
                },
                passwordHash: {
                    bsonType: 'string',
                    minLength: 1
                },
                role: {
                    enum: ['admin', 'customer']
                }
            }
        }
    },

    orders: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['userId', 'totalAmount', 'totalItems', 'status', 'createdAt'],
            properties: {
                userId: {
                    bsonType: 'objectId'
                },
                totalAmount: {
                    bsonType: ['double', 'int', 'long', 'decimal'],
                    minimum: 0
                },
                totalItems: {
                    bsonType: 'int',
                    minimum: 1
                },
                status: {
                    enum: ['completed', 'cancelled']
                },
                createdAt: {
                    bsonType: 'date'
                }
            }
        }
    },

    orderItems: {
        $jsonSchema: {
            bsonType: 'object',
            required: [
                'orderId',
                'productId',
                'productName',
                'quantity',
                'price',
                'subtotal',
                'createdAt'
            ],
            properties: {
                orderId: {
                    bsonType: 'objectId'
                },
                productId: {
                    bsonType: 'objectId'
                },
                productName: {
                    bsonType: 'string',
                    minLength: 1
                },
                quantity: {
                    bsonType: 'int',
                    minimum: 1
                },
                price: {
                    bsonType: ['double', 'int', 'long', 'decimal'],
                    minimum: 1
                },
                subtotal: {
                    bsonType: ['double', 'int', 'long', 'decimal'],
                    minimum: 0
                },
                createdAt: {
                    bsonType: 'date'
                }
            }
        }
    }
};

async function setupValidators() {
    try {
        await client.connect();

        const db = client.db(dbName);

        for (const [collectionName, validator] of Object.entries(validators)) {
            const collections = await db.listCollections(
                { name: collectionName }
            ).toArray();

            if (collections.length === 0) {
                await db.createCollection(collectionName, {
                    validator,
                    validationLevel: 'strict',
                    validationAction: 'error'
                });
            } else {
                await db.command({
                    collMod: collectionName,
                    validator,
                    validationLevel: 'strict',
                    validationAction: 'error'
                });
            }

            console.log(`JSON Schema validation configured: ${collectionName}`);
        }

        console.log('All MongoDB JSON Schema validators configured successfully.');

    } catch (error) {
        console.error('Validator setup failed:', error);
        process.exitCode = 1;

    } finally {
        await client.close();
    }
}

setupValidators();
