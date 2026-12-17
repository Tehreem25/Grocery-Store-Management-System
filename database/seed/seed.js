
require('dotenv').config({
  path: require('path').resolve(__dirname, '../../backend/.env')
});

const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const productCategories = {
  'Milk': 'Dairy',
  'Bread': 'Bakery',
  'Eggs': 'Dairy',
  'Rice': 'Grains & Staples',
  'Sugar': 'Grains & Staples',
  'Cooking Oil': 'Cooking Essentials',
  'Butter': 'Dairy',
  'Cheese': 'Dairy',
  'Apples': 'Fruits',
  'Bananas': 'Fruits',
  'Potatoes': 'Vegetables',
  'Tomatoes': 'Vegetables',
  'Juice': 'Beverages',
  'Biscuits': 'Snacks',
  'Soap': 'Household',
  'Shampoo': 'Household',
  'Flour': 'Grains & Staples',
  'Tea': 'Beverages',
  'Coffee': 'Beverages',
  'Yogurt': 'Dairy'
};

async function seedDatabase() {
  const client = new MongoClient(process.env.MONGO_URI);

  try {
    await client.connect();

    const db = client.db(process.env.DB_NAME);
    const products = db.collection('products');
    const users = db.collection('users');

    console.log('Connected to MongoDB');

    // Update categories of existing products.
    const allProducts = await products.find(
      {},
      { projection: { _id: 1, name: 1 } }
    ).toArray();

    const operations = [];

    for (const product of allProducts) {
      const baseName = product.name.replace(/\s+\d+$/, '');
      const correctCategory = productCategories[baseName];

      if (correctCategory) {
        operations.push({
          updateOne: {
            filter: { _id: product._id },
            update: {
              $set: { category: correctCategory }
            }
          }
        });
      }
    }

    // Update in batches.
    for (let i = 0; i < operations.length; i += 1000) {
      const batch = operations.slice(i, i + 1000);
      await products.bulkWrite(batch);

      console.log(
        `Updated ${Math.min(i + 1000, operations.length)} of ${operations.length} products`
      );
    }

    // Create admin only if it does not already exist.
    const adminEmail = process.env.ADMIN_EMAIL.toLowerCase();

    const existingAdmin = await users.findOne({
      email: adminEmail
    });

    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(
        process.env.ADMIN_PASSWORD,
        12
      );

      await users.insertOne({
        name: process.env.ADMIN_NAME,
        email: adminEmail,
        passwordHash,
        role: 'admin',
        createdAt: new Date()
      });

      console.log('Admin account created successfully');
    } else {
      console.log('Admin account already exists');
    }

    console.log('Category correction completed successfully!');
    console.log(`Products updated: ${operations.length}`);

  } catch (error) {
    console.error('Database update failed:', error);
  } finally {
    await client.close();
  }
}

seedDatabase();
