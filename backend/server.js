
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
app.get('/test-db', (req, res) => {
    db.query('SELECT 1 AS test', (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Database connection failed',
                error: err.message
            });
        }

        res.status(200).json({
            message: 'Database connected successfully!'
        });
    });
});

// 1. CREATE - Add Student
app.post('/api/students', (req, res) => {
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

    db.query(
        sql,
        [name, register_number, department, email],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Error registering student',
                    error: err.message
                });
            }

            res.status(201).json({
                message: 'Student registered successfully!',
                studentId: result.insertId
            });
        }
    );
});

// 2. READ - Get All Students
app.get('/api/students', (req, res) => {
    const sql = 'SELECT * FROM students ORDER BY id DESC';

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Error retrieving students',
                error: err.message
            });
        }

        res.status(200).json(result);
    });
});

// 3. READ - Get Student By ID
app.get('/api/students/:id', (req, res) => {
    const id = req.params.id;

    db.query(
        'SELECT * FROM students WHERE id = ?',
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Error retrieving student',
                    error: err.message
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    message: 'Student not found'
                });
            }

            res.status(200).json(result[0]);
        }
    );
});

// 4. SEARCH - Search Students
app.get('/api/search', (req, res) => {
    const search = req.query.q || '';
    const keyword = `%${search}%`;

    const sql = `
        SELECT * FROM students
        WHERE name LIKE ?
        OR email LIKE ?
        OR department LIKE ?
        OR register_number LIKE ?
    `;

    db.query(
        sql,
        [keyword, keyword, keyword, keyword],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Search failed',
                    error: err.message
                });
            }

            res.status(200).json(result);
        }
    );
});

// 5. UPDATE - Update Student
app.put('/api/students/:id', (req, res) => {
    const id = req.params.id;

    const { name, register_number, department, email } = req.body;

    if (!name || !register_number || !department || !email) {
        return res.status(400).json({
            message: 'All fields are required!'
        });
    }

    const sql = `
        UPDATE students
        SET name = ?,
            register_number = ?,
            department = ?,
            email = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [name, register_number, department, email, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Error updating student',
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Student not found'
                });
            }

            res.status(200).json({
                message: 'Student updated successfully!'
            });
        }
    );
});

// 6. DELETE - Delete Student
app.delete('/api/students/:id', (req, res) => {
    const id = req.params.id;

    db.query(
        'DELETE FROM students WHERE id = ?',
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Error deleting student',
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Student not found'
                });
            }

            res.status(200).json({
                message: 'Student deleted successfully!'
            });
        }
    );
});

// Server Start
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
