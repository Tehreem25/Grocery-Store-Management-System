
const { getDB } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');

// Register a new customer
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate name
        if (
            typeof name !== 'string' ||
            !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name.trim()) ||
            name.trim().length < 2 ||
            name.trim().length > 50
        ) {
            return res.status(400).json({
                message: 'Name must contain only letters and spaces (2-50 characters)'
            });
        }

        // Validate email
        if (
            typeof email !== 'string' ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                message: 'Please enter a valid email address'
            });
        }

        // Validate password
        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters long'
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        const db = getDB();

        // Check whether email already exists
        const existingUser = await db.collection('users').findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email is already registered'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create customer account
        const newUser = {
            name: cleanName,
            email: cleanEmail,
            passwordHash,
            role: 'customer',
            createdAt: new Date()
        };

        const result = await db.collection('users').insertOne(newUser);

        // Generate JWT token
        const token = jwt.sign(
            {
                id: result.insertedId.toString(),
                name: cleanName,
                email: cleanEmail,
                role: 'customer'
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                id: result.insertedId,
                name: cleanName,
                email: cleanEmail,
                role: 'customer'
            }
        });

    } catch (error) {
        console.error('Registration error:', error);

        return res.status(500).json({
            message: 'Registration failed. Please try again.'
        });
    }
};


// Login existing user
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const db = getDB();

        const user = await db.collection('users').findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: 'Incorrect email or password'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Incorrect email or password'
            });
        }

        const token = jwt.sign(
            {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            message: 'Login failed. Please try again.'
        });
    }
};


module.exports = {
    register,
    login
};
