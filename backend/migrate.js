const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'restaurant.db');
const db = new sqlite3.Database(dbPath);

console.log("Checking feedback table schema...");
db.all("PRAGMA table_info(feedback)", [], (err, rows) => {
  if (err) {
    console.error("Error checking schema:", err);
    process.exit(1);
  }

  const hasScheduleId = rows.some(row => row.name === 'schedule_id');
  if (!hasScheduleId) {
    console.log("Adding schedule_id column to feedback table...");
    db.run("ALTER TABLE feedback ADD COLUMN schedule_id INTEGER", (err) => {
      if (err) {
        console.error("Error adding column:", err);
        process.exit(1);
      }
      console.log("Column added successfully.");
      process.exit(0);
    });
  } else {
    console.log("schedule_id column already exists.");
    process.exit(0);
  }
});
