const fetch = require('node-fetch');
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('integration.db');
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, name TEXT, email TEXT, city TEXT
  )`);
});
async function integrateAPI() {
  try {
    console.log("Fetching from REST API...");
    const res = await fetch('https://jsonplaceholder.typicode.com/users');
    const users = await res.json();
    console.log(`Fetched ${users.length} users, storing to SQL...`);
    const stmt = db.prepare("INSERT OR REPLACE INTO users VALUES (?,?,?,?)");
    users.forEach(u => {
      stmt.run(u.id, u.name, u.email, u.address.city);
    });
    stmt.finalize();
    console.log("Integration Successful!");
    db.close();
  } catch (e) { console.error(e); }
}
integrateAPI();
