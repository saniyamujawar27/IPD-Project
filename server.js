
const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('IPD Backend is Running!');
});
app.get('/test', (req, res) => {
    res.send('Updated server.js is working!');
});
app.post('/add-student', (req, res) => {
    const { name, email, course } = req.body;

    const sql = 'INSERT INTO students (name, email, course) VALUES (?, ?, ?)';

    db.query(sql, [name, email, course], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json({
            message: 'Student saved successfully!',
            id: result.insertId
        });
    });
});
app.post('/add-marks', (req, res) => {
    const { subject, marks, credits } = req.body;

    if (!subject || marks === undefined || credits === undefined ||
        Number(marks) < 0 || Number(marks) > 50 || Number(credits) < 1) {
        return res.status(400).json({ message: 'Invalid marks details.' });
    }

    const sql = 'INSERT INTO marks (subject, marks, credits) VALUES (?, ?, ?)';

    db.query(sql, [subject, marks, credits], (err, result) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.json({ message: 'Marks saved successfully!' });
    });
});
app.get('/get-marks', (req, res) => {
    const sql = 'SELECT * FROM marks ORDER BY id DESC';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.json(results);
    });
});
// Save CGPA goal
app.post('/add-goal', (req, res) => {
    const { current_cgpa, completed_credits, total_credits, target_cgpa } = req.body;

    if (
        current_cgpa === undefined ||
        completed_credits === undefined ||
        total_credits === undefined ||
        target_cgpa === undefined ||
        ![current_cgpa, completed_credits, total_credits, target_cgpa].every(Number.isFinite) ||
        current_cgpa < 0 || current_cgpa > 10 ||
        target_cgpa < 0 || target_cgpa > 10 ||
        completed_credits < 0 ||
        total_credits <= completed_credits
    ) {
        return res.status(400).json({ message: 'Invalid CGPA goal details.' });
    }

    const sql = `
        INSERT INTO academic_goals
        (current_cgpa, completed_credits, total_credits, target_cgpa)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [
        current_cgpa,
        completed_credits,
        total_credits,
        target_cgpa
    ], (err, result) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.json({ message: 'CGPA goal saved successfully!' });
    });
});

// Get latest saved CGPA goal
app.get('/get-goal', (req, res) => {
    const sql = 'SELECT * FROM academic_goals ORDER BY id DESC LIMIT 1';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.json(results[0] || null);
    });
});
// Save selected industry role
app.post('/add-skill', (req, res) => {
    const { role } = req.body;

    const allowedRoles = [
        'Data Analyst',
        'Web Developer',
        'Software Tester'
    ];

    if (!allowedRoles.includes(role)) {
        return res.status(400).json({ message: 'Invalid job role.' });
    }

    const sql = 'INSERT INTO skill_preferences (role) VALUES (?)';

    db.query(sql, [role], (err, result) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.json({ message: 'Job role saved successfully!' });
    });
});

// Get latest selected industry role
app.get('/get-skill', (req, res) => {
    const sql = 'SELECT * FROM skill_preferences ORDER BY id DESC LIMIT 1';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.json(results[0] || null);
    });
});
// Delete a subject by its ID
app.delete('/delete-marks/:id', (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'Invalid subject ID.'
        });
    }

    const sql = 'DELETE FROM marks WHERE id = ?';

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Subject not found.'
            });
        }

        res.json({
            message: 'Subject deleted successfully!'
        });

    });
});
// Update study status
app.put('/update-study-status/:id', (req, res) => {

    const id = Number(req.params.id);
    const { study_status } = req.body;

    const allowedStatus = [
        'Pending',
        'In Progress',
        'Completed'
    ];

    if (!Number.isInteger(id) || id <= 0 ||
        !allowedStatus.includes(study_status)) {

        return res.status(400).json({
            message: 'Invalid study status.'
        });
    }

    const sql = 'UPDATE marks SET study_status = ? WHERE id = ?';

    db.query(sql, [study_status, id], (err, result) => {

        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Subject not found.'
            });
        }

        res.json({
            message: 'Study status updated successfully!'
        });

    });

});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

