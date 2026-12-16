const db = require('../database');

function createRecipe(name, difficulty, cooking_time, instructions, callback) {
    const query = `INSERT INTO recipes (name, difficulty, cooking_time, instructions) VALUES (?, ?, ?, ?)`;
    db.run(query, [name, difficulty, cooking_time, instructions], function(err) {
        if (err)
            return callback(err);

        const newRecipe = {
            id: this.lastID,
            name,
            difficulty,
            cooking_time,
            instructions
        };

        callback(null, newRecipe);
    });
}

function getAllRecipes(callback) {
    const query = `SELECT * FROM recipes ORDER BY id DESC`;
    db.all(query, [], (err, rows) => {
        if (err)
            return callback(err);

        callback(null, rows);
    });
}

function getRecipeById(id, callback) {
    db.get('SELECT * FROM recipes WHERE id = ?', [id], (err, row) => {
        if (err)
            return callback(err);
        if (!row)
            return callback(new Error('Рецепт с таким id не найден.'));

        callback(null, row);
    });
}

function updateRecipe(id, name, difficulty, cooking_time, instructions, callback) {
    const query = `
        UPDATE recipes
        SET name = ?, difficulty = ?, cooking_time = ?, instructions = ?
        WHERE id = ?
    `;
    db.run(query, [name, difficulty, cooking_time, instructions, id], function(err) {
        if (err)
            return callback(err);
        if (this.changes === 0)
            return callback(new Error('Рецепт с таким id не найден.'));
        const updatedRecipe = {
            id,
            name,
            difficulty,
            cooking_time,
            instructions
        };

        callback(null, updatedRecipe);
    });
}

function deleteRecipe(id, callback) {
    db.run('DELETE FROM recipes WHERE id = ?', [id], function(err) {
        if (err)
            return callback(err);
        if (this.changes === 0)
            return callback(new Error('Рецепт с таким id не найден.'));

        callback(null, { message: 'Рецепт успешно удалён.' });
    });
}


module.exports = {
    createRecipe,
    getAllRecipes,
    getRecipeById,
    updateRecipe,
    deleteRecipe
};