const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json()); // Built-in alternative to body-parser

// Log all requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Get all classes
app.get('/api/classes', (req, res) => {
  db.all("SELECT * FROM classes", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add new class
app.post('/api/classes', (req, res) => {
  const { name } = req.body;
  db.run("INSERT INTO classes (name) VALUES (?)", [name], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, name });
  });
});

// Delete class
app.delete('/api/classes/:id', (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM classes WHERE id = ?", [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// Get all meal types
app.get('/api/meals', (req, res) => {
  db.all("SELECT * FROM meals", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get all schedules with labels
app.get('/api/schedules', (req, res) => {
  const query = `
    SELECT s.*, c.name as class_name, m.name as meal_name 
    FROM schedules s
    JOIN classes c ON s.class_id = c.id
    JOIN meals m ON s.meal_id = m.id
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Create/Update schedule
app.post('/api/schedules', (req, res) => {
  const { class_id, meal_id, start_time, end_time } = req.body;
  const query = `INSERT INTO schedules (class_id, meal_id, start_time, end_time) VALUES (?, ?, ?, ?)`;
  db.run(query, [class_id, meal_id, start_time, end_time], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

// Submit feedback
app.post('/api/feedback', (req, res) => {
  const { rating } = req.body;
  
  // Find active schedule at this time
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  const findScheduleQuery = `
    SELECT id FROM schedules 
    WHERE ? BETWEEN start_time AND end_time
    LIMIT 1
  `;

  db.get(findScheduleQuery, [currentTime], (err, schedule) => {
    const scheduleId = schedule ? schedule.id : null;
    const query = `INSERT INTO feedback (rating, schedule_id) VALUES (?, ?)`;
    db.run(query, [rating, scheduleId], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, schedule_id: scheduleId, timestamp: now.toISOString() });
    });
  });
});

// Get advanced statistics
app.get('/api/stats', (req, res) => {
  const query = `
    SELECT 
      m.name as meal_name, 
      c.name as class_name, 
      f.rating, 
      COUNT(*) as count
    FROM feedback f
    LEFT JOIN schedules s ON f.schedule_id = s.id
    LEFT JOIN meals m ON s.meal_id = m.id
    LEFT JOIN classes c ON s.class_id = c.id
    GROUP BY meal_name, class_name, rating
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
