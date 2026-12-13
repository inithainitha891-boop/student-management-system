
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.send("Student Management System API Running!");
});

// Get All Students
app.get("/api/students", async (req, res) => {
    try {
        const [students] = await db.query(
            "SELECT * FROM students ORDER BY id DESC"
        );
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add Student
app.post("/api/students", async (req, res) => {
    try {
        const { name, email, department, year } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: "Name and email are required"
            });
        }

        const [result] = await db.query(
            "INSERT INTO students (name, email, department, year) VALUES (?, ?, ?, ?)",
            [name, email, department || "", year || null]
        );

        res.status(201).json({
            message: "Student added successfully",
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update Student
app.put("/api/students/:id", async (req, res) => {
    try {
        const { name, email, department, year } = req.body;

        const [result] = await db.query(
            "UPDATE students SET name=?, email=?, department=?, year=? WHERE id=?",
            [name, email, department || "", year || null, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json({ message: "Student updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete Student
app.delete("/api/students/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM students WHERE id=?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json({ message: "Student deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Search Student
app.get("/api/search", async (req, res) => {
    try {
        const search = `%${req.query.q || ""}%`;

        const [students] = await db.query(
            "SELECT * FROM students WHERE name LIKE ? OR email LIKE ? OR department LIKE ?",
            [search, search, search]
        );

        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});