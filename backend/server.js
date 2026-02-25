const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('./db');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// -------------------------------------------------------------
// USERS API
// -------------------------------------------------------------
app.get('/api/users', async (req, res) => {
    try {
        const db = await readDB();
        res.json(db.users);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// -------------------------------------------------------------
// TASKS API
// -------------------------------------------------------------

// GET /api/tasks
// Supports optional query params: ?status=done & ?assigneeId=u1
app.get('/api/tasks', async (req, res) => {
    try {
        const db = await readDB();
        let tasks = db.tasks;

        if (req.query.status) {
            tasks = tasks.filter(t => t.status === req.query.status);
        }

        if (req.query.assigneeId) {
            tasks = tasks.filter(t => t.assigneeId === req.query.assigneeId);
        }

        // Sort by created date descending
        tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
});

// POST /api/tasks
app.post('/api/tasks', async (req, res) => {
    try {
        const { title, dueDate, assigneeId } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'Title is required' });
        }

        const newTask = {
            id: uuidv4(),
            title,
            dueDate: dueDate || null,
            status: 'to-do',
            assigneeId: assigneeId || null,
            createdAt: new Date().toISOString(),
            comments: []
        };

        const db = await readDB();
        db.tasks.push(newTask);
        await writeDB(db);

        res.status(201).json(newTask);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create task' });
    }
});

// PATCH /api/tasks/:id
app.patch('/api/tasks/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const db = await readDB();
        const taskIndex = db.tasks.findIndex(t => t.id === id);

        if (taskIndex === -1) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Only allow specific fields to be updated
        const allowedFields = ['title', 'dueDate', 'status', 'assigneeId'];

        allowedFields.forEach(field => {
            if (updates[field] !== undefined) {
                db.tasks[taskIndex][field] = updates[field];
            }
        });

        await writeDB(db);
        res.json(db.tasks[taskIndex]);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update task' });
    }
});

// -------------------------------------------------------------
// COMMENTS API
// -------------------------------------------------------------
// POST /api/tasks/:id/comments
app.post('/api/tasks/:id/comments', async (req, res) => {
    try {
        const { id } = req.params;
        const { userId, text } = req.body;

        if (!text || !userId) {
            return res.status(400).json({ error: 'Comment text and userId are required' });
        }

        const db = await readDB();
        const taskIndex = db.tasks.findIndex(t => t.id === id);

        if (taskIndex === -1) {
            return res.status(404).json({ error: 'Task not found' });
        }

        const newComment = {
            id: uuidv4(),
            taskId: id,
            userId,
            text,
            createdAt: new Date().toISOString()
        };

        if (!db.tasks[taskIndex].comments) {
            db.tasks[taskIndex].comments = [];
        }

        db.tasks[taskIndex].comments.push(newComment);
        await writeDB(db);

        res.status(201).json(newComment);
    } catch (err) {
        res.status(500).json({ error: 'Failed to add comment' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Task Manager API Server running on http://localhost:${PORT}`);
});
