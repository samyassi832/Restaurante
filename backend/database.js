const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'restaurant.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Classes table
  db.run(`CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  )`);

  // Meals table (Breakfast, Morning Snack, Lunch, Afternoon Snack)
  db.run(`CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  )`);

  // Schedules table
  db.run(`CREATE TABLE IF NOT EXISTS schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER,
    meal_id INTEGER,
    start_time TEXT, -- HH:MM
    end_time TEXT,   -- HH:MM
    FOREIGN KEY(class_id) REFERENCES classes(id),
    FOREIGN KEY(meal_id) REFERENCES meals(id)
  )`);

  // Feedback table
  db.run(`CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rating TEXT NOT NULL, -- 'Ótimo', 'Bom', 'Regular'
    schedule_id INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(schedule_id) REFERENCES schedules(id)
  )`);

  // Seed initial data if empty
  db.get("SELECT COUNT(*) as count FROM meals", (err, row) => {
    if (row.count === 0) {
      const meals = ['Café da Manhã', 'Lanche da Manhã', 'Almoço', 'Lanche da Tarde'];
      const stmt = db.prepare("INSERT INTO meals (name) VALUES (?)");
      meals.forEach(meal => stmt.run(meal));
      stmt.finalize();
    }
  });

  db.get("SELECT COUNT(*) as count FROM classes", (err, row) => {
    if (row.count === 0) {
      const classes = ['1º Ano A', '1º Ano B', '2º Ano A', '3º Ano A'];
      const stmt = db.prepare("INSERT INTO classes (name) VALUES (?)");
      classes.forEach(c => stmt.run(c));
      stmt.finalize();
    }
  });
});

module.exports = db;
