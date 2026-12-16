const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err)
        console.error('Database connection error:', err.message);
    else {
        console.log('Successfully connected to SQLite database.');

        db.run('PRAGMA foreign_keys = ON', (err) => {
            if (err) {
                console.error('Error enabling foreign keys:', err.message);
                return;
            }

            console.log('Foreign keys enabled.');

            const createRecipesTable = `
                CREATE TABLE IF NOT EXISTS recipes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
                    cooking_time INTEGER NOT NULL CHECK (cooking_time > 0),
                    instructions TEXT NOT NULL
                )
            `;

            db.run(createRecipesTable, (err) => {
                if (err) {
                    console.error('Error creating recipes table:', err.message);
                    return;
                }

                console.log('Recipes table successfully created.');

                const createIngredientsTable = `
                    CREATE TABLE IF NOT EXISTS ingredients (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        recipe_id INTEGER NOT NULL,
                        name TEXT NOT NULL,
                        quantity REAL NOT NULL CHECK (quantity > 0),
                        unit TEXT NOT NULL,
                        FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
                    )
                `;

                db.run(createIngredientsTable, (err) => {
                    if (err) {
                        console.error('Error creating ingredients table:', err.message);
                        return;
                    }

                    console.log('Ingredients table successfully created.');
                });
            });
        });
    }
});

module.exports = db;