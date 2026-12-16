const db = require('../database');

function addIngredient(recipe_id, name, quantity, unit, callback) {
    const query = `INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES (?, ?, ?, ?)`;
    db.run(query, [recipe_id, name, quantity, unit], function(err) {
        if (err)
            return callback(err);

        const newIngredient = {
            id: this.lastID,
            recipe_id,
            name,
            quantity,
            unit
        };

        callback(null, newIngredient);
    });
}

function getIngredientsByRecipeId(recipe_id, callback) {
    db.all('SELECT * FROM ingredients WHERE recipe_id = ?', [recipe_id], (err, rows) => {
        if (err)
            return callback(err);

        callback(null, rows);
    });
}

function updateIngredient(id, name, quantity, unit, callback) {
    const query = `
        UPDATE ingredients
        SET name = ?, quantity = ?, unit = ?
        WHERE id = ?
    `;
    db.run(query, [name, quantity, unit, id], function(err) {
        if (err)
            return callback(err);
        if (this.changes === 0)
            return callback(new Error('Ингредиент с таким id не найден.'));

        const updatedIngredient = {
            id,
            name,
            quantity,
            unit
        };

        callback(null, updatedIngredient);
    });
}

function deleteIngredient(id, callback) {
    db.run('DELETE FROM ingredients WHERE id = ?', [id], function(err) {
        if (err)
            return callback(err);
        if (this.changes === 0)
            return callback(new Error('Ингредиент с таким id не найден.'));

        callback(null, { message: 'Ингредиент успешно удалён.' });
    });
}


module.exports = {
    addIngredient,
    getIngredientsByRecipeId,
    updateIngredient,
    deleteIngredient
};