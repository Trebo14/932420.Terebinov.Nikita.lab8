const express = require('express');
const path = require('path');
const recipeModel = require('./models/recipeModel');

const app = express();
const PORT = 6767;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/recipes', (req, res) => {
    recipeModel.getAllRecipes((err, recipes) => {
        if (err)
            return res.status(500).json({ error: err.message });

        res.json(recipes);
    });
});

function isValidRecipe(recipe) {
    if (!recipe || typeof recipe !== 'object')
        return false;
    const { name, difficulty, cooking_time, instructions } = recipe;

    return (
        typeof name === 'string' &&
        name.trim() !== '' &&
        ['easy', 'medium', 'hard'].includes(difficulty) &&
        Number.isInteger(cooking_time) &&
        cooking_time > 0 &&
        typeof instructions === 'string' &&
        instructions.trim() !== ''
    );
}

app.get('/api/recipes/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0)
        return res.status(400).json({ error: 'Некорректный ID рецепта.' });

    recipeModel.getRecipeById(id, (err, recipe) => {
        if (err) {
            const status = err.message.includes('не найден') ? 404 : 500;
            return res.status(status).json({ error: err.message });
        }

        res.json(recipe);
    });
});

app.post('/api/recipes', (req, res) => {
    if (!isValidRecipe(req.body))
        return res.status(400).json({ error: 'Некорректные данные рецепта.' });
    const { name, difficulty, cooking_time, instructions } = req.body;

    recipeModel.createRecipe(name, difficulty, cooking_time, instructions, (err, newRecipe) => {
        if (err)
            return res.status(500).json({ error: err.message });

        res.status(201).json(newRecipe);
    });
});

app.put('/api/recipes/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0)
        return res.status(400).json({ error: 'Некорректный ID рецепта.' });
    if (!isValidRecipe(req.body))
        return res.status(400).json({ error: 'Некорректные данные рецепта.' });
    const { name, difficulty, cooking_time, instructions } = req.body;

    recipeModel.updateRecipe(id, name, difficulty, cooking_time, instructions, (err, updatedRecipe) => {
        if (err) {
            const status = err.message.includes('не найден') ? 404 : 500;
            return res.status(status).json({ error: err.message });
        }

        res.json(updatedRecipe);
    });
});

app.delete('/api/recipes/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0)
        return res.status(400).json({ error: 'Некорректный ID рецепта.' });

    recipeModel.deleteRecipe(id, (err, result) => {
        if (err) {
            const status = err.message.includes('не найден') ? 404 : 500;
            return res.status(status).json({ error: err.message });
        }

        res.json(result);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});