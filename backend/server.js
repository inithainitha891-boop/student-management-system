
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get('/', (req, res) => {
    res.send('Student Management API is Running!');
});

// Test Database Route
app.get('/test-db', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.json({
            message: 'Database connected successfully!'
        });
    } catch (err) {
        res.status(500).json({
            message: 'Database connection failed',
            error: err.message
        });
    }
});

// 1. CREATE - Register Student
app.post('/students', async (req, res) => {
    try {
        const { name, register_number, department, email } = req.body;

        if (!name || !register_number || !department || !email) {
            return res.status(400).json({
                message: 'All fields are required!'
            });
        }

        const sql = `
            INSERT INTO students
            (name, register_number, department, email)
            VALUES (?, ?, ?, ?)
        `;

        const [result] = await db.query(sql, [
            name, register_number, department, email
        ]);

        res.status(201).json({
            message: 'Student registered successfully!',
            studentId: result.insertId
        });

    } catch (err) {
        res.status(500).json({
            message: 'Error registering student',
            error: err.message
        });
    }
});

// 2. READ - Get All Students
app.get('/students', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM students');
        res.status(200).json(rows);

    } catch (err) {
        res.status(500).json({
            message: 'Error retrieving students',
            error: err.message
        });
    }
});

// 3. READ - Get Student By ID
app.get('/students/:id', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM students WHERE id = ?',
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json(rows[0]);

    } catch (err) {
        res.status(500).json({
            message: 'Error retrieving student',
            error: err.message
        });
    }
});

// 4. UPDATE - Update Student
app.put('/students/:id', async (req, res) => {
    try {
        const { name, register_number, department, email } = req.body;

        if (!name || !register_number || !department || !email) {
            return res.status(400).json({
                message: 'All fields are required!'
            });
        }

        const sql = `
            UPDATE students
            SET name = ?, register_number = ?,
                department = ?, email = ?
            WHERE id = ?
        `;

        const [result] = await db.query(sql, [
            name, register_number, department, email, req.params.id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json({
            message: 'Student updated successfully!'
        });

    } catch (err) {
        res.status(500).json({
            message: 'Error updating student',
            error: err.message
        });
    }
});

// 5. DELETE - Delete Student
app.delete('/students/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM students WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json({
            message: 'Student deleted successfully!'
        });

    } catch (err) {
        res.status(500).json({
            message: 'Error deleting student',
            error: err.message
        });
    }
});

// Server Start
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
