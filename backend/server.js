
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./database');

const app = express();

app.use(cors());
app.use(express.json());
// Serve React frontend in production
if (process.env.NODE_ENV === 'production') {
    const frontendPath = path.join(__dirname, '../frontend/dist');

    app.use(express.static(frontendPath));
}

// Insert initial tasks if database is empty
const count = db.prepare(
    'SELECT COUNT(*) AS total FROM tasks'
).get();

if (count.total === 0) {
    const insertTask = db.prepare(`
        INSERT INTO tasks (title, status, priority)
        VALUES (?, ?, ?)
    `);

    insertTask.run(
        'Complete Cloud Computing assignment',
        'Pending',
        'High'
    );

    insertTask.run(
        'Prepare for Java examination',
        'In Progress',
        'Medium'
    );

    insertTask.run(
        'Submit project documentation',
        'Completed',
        'High'
    );
}

// GET: Retrieve all tasks
app.get('/api/tasks', (req, res) => {
    const tasks = db.prepare(
        'SELECT * FROM tasks ORDER BY id'
    ).all();

    res.json(tasks);
});

// POST: Create a task
app.post('/api/tasks', (req, res) => {
    const { title, priority } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: 'Task title is required'
        });
    }

    const result = db.prepare(`
        INSERT INTO tasks (title, status, priority)
        VALUES (?, 'Pending', ?)
    `).run(title.trim(), priority || 'Medium');

    const newTask = db.prepare(
        'SELECT * FROM tasks WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json(newTask);
});

// PUT: Update task status
app.put('/api/tasks/:id', (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
        return res.status(400).json({
            message: 'Invalid task status'
        });
    }

    const result = db.prepare(`
        UPDATE tasks
        SET status = ?
        WHERE id = ?
    `).run(status, id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Task not found'
        });
    }

    const updatedTask = db.prepare(
        'SELECT * FROM tasks WHERE id = ?'
    ).get(id);

    res.json(updatedTask);
});

// DELETE: Delete a task
app.delete('/api/tasks/:id', (req, res) => {
    const id = Number(req.params.id);

    const result = db.prepare(
        'DELETE FROM tasks WHERE id = ?'
    ).run(id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Task not found'
        });
    }

    res.json({
        message: 'Task deleted successfully'
    });
});
// Handle frontend routes in production
if (process.env.NODE_ENV === 'production') {
    app.get(/.*/, (req, res) => {
        res.sendFile(
            path.join(__dirname, '../frontend/dist/index.html')
        );
    });
}
// Start server

const PORT = process.env.PORT || 5000;

// Start server only when this file is run directly
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Backend server running on port ${PORT}`);
    });
}

// Export app for automated testing
module.exports = app;

