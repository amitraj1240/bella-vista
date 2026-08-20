const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. MySQL Database Connection Setup
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // Aapka MySQL Username (Default: root)
    password: '1234',      // Aapka MySQL Password (XAMPP mein default khali hota hai)
    database: 'bellavista'
});
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.message);
    } else {
        console.log('Connected to MySQL Database!');
    }
});

// 2. Signup API Endpoint (Save Data to MySQL)
app.post('/api/signup', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required!' });
    }

    // Check if user already exists
    const checkEmailSql = 'SELECT * FROM users WHERE email = ?';
    db.query(checkEmailSql, [email], (err, results) => {
        if (err) return res.status(500).json({ message: 'Database query error', error: err });

        if (results.length > 0) {
            return res.status(400).json({ message: 'Email already exists!' });
        }

        // Insert new user
        const insertSql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
        db.query(insertSql, [name, email, password], (err, result) => {
            if (err) return res.status(500).json({ message: 'Error saving user', error: err });

            res.status(201).json({ message: 'Account created successfully in MySQL!' });
        });
    });
});

// 3. Login API Endpoint (Fetch & Compare Data from MySQL)
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required!' });
    }

    const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
    db.query(sql, [email, password], (err, results) => {
        if (err) return res.status(500).json({ message: 'Database query error', error: err });

        if (results.length === 0) {
            return res.status(400).json({ message: 'Invalid email or password!' });
        }

        const user = results[0];
        res.status(200).json({
            message: 'Login successful!',
            user: { id: user.id, name: user.name, email: user.email }
        });
    });
});

// Server Listen
app.listen(5000, () => {
    console.log('MySQL Server running on http://localhost:5000');
});