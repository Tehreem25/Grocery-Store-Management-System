# Grocery Store Management System
A web-based Grocery Store Management System developed using HTML, CSS, JavaScript, Node.js, Express.js and MongoDB.

## Project Overview
This project provides an online grocery shopping system where customers can browse products, register, log in and place orders. It also demonstrates important Advanced Database Management System (ADBMS) concepts using MongoDB.

## Technologies Used
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JSON Web Tokens (JWT)
- **Password Security:** bcryptjs

## Main Features
- Customer registration and login
- Secure password hashing
- Product listing and category filtering
- Product search and pagination
- Shopping cart and checkout
- Order management
- Stock management
- Sales reports
- Protected API routes

## MongoDB Concepts Implemented
1. MongoDB collections and documents
2. JSON Schema validation
3. Indexing and unique indexes
4. Compound indexes
5. Query optimization using `explain()`
6. Aggregation for sales reports
7. Transactions for order processing
8. Atomic stock updates

## Project Structure
```text
Grocery-Store-Management-System/
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── login.html
│   └── dashboard.html
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── validators/
│   └── server.js
│
├── database/
│   ├── indexes/
│   ├── queries/
│   ├── schema/
│   └── seed/
│
├── package.json
└── README.md
```

## Installation and Setup
### 1. Clone the Repository
```bash
git clone https://github.com/Tehreem25/Grocery-Store-Management-System.git
```

### 2. Navigate to the Project
```bash
cd Grocery-Store-Management-System
```

### 3. Install Backend Dependencies
```bash
cd backend
npm install
```

### 4. Configure Environment Variables
Create a `.env` file inside the backend folder:
```env
MONGO_URI=your_mongodb_connection_string
DB_NAME=grocery_store
JWT_SECRET=your_secret_key
PORT=5000
```
### 5. Start the Application

```bash
npm start
```

Open your browser and visit:

`http://localhost:5000`

## Database Scripts
Run these commands from the backend directory:

```bash
npm run validators
npm run indexes
npm run seed
npm run explain
```

**Note:** MongoDB transactions require a replica set or supported sharded cluster configuration.

## Author

**Tehreem Amir**

GitHub: [@Tehreem25](https://github.com/Tehreem25)

## Project Purpose

Developed as an Advanced Database Management Systems (ADBMS) academic project to demonstrate MongoDB database design, security, indexing, optimization, aggregation and transaction management.
