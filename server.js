const express = require('express');
const path = require('path');
const recipeModel = require('./models/recipeModel');
const ingredientModel = require('./models/ingredientModel');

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

function isValidIngredient(ingredient) {
    if (!ingredient || typeof ingredient !== 'object')
        return false;

    const { name, quantity, unit } = ingredient;

    return (
        typeof name === 'string' &&
        name.trim() !== '' &&
        typeof quantity === 'number' &&
        Number.isFinite(quantity) &&
        quantity > 0 &&
        typeof unit === 'string' &&
        unit.trim() !== ''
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

app.get('/api/recipes/:recipeId/ingredients', (req, res) => {
    const recipeId = Number(req.params.recipeId);
    if (!Number.isInteger(recipeId) || recipeId <= 0)
        return res.status(400).json({ error: 'Некорректный ID рецепта.' });
    recipeModel.getRecipeById(recipeId, (err, recipe) => {
        if (err) {
            const status = err.message.includes('не найден') ? 404 : 500;
            return res.status(status).json({ error: err.message });
        }

        ingredientModel.getIngredientsByRecipeId(recipeId, (err, ingredients) => {
            if (err)
                return res.status(500).json({ error: err.message });

            res.json(ingredients);
        });
    });
});

app.post('/api/recipes/:recipeId/ingredients', (req, res) => {
    const recipeId = Number(req.params.recipeId);
    if (!Number.isInteger(recipeId) || recipeId <= 0)
        return res.status(400).json({ error: 'Некорректный ID рецепта.' });
    if (!isValidIngredient(req.body))
        return res.status(400).json({ error: 'Некорректные данные ингредиента.' });
    const { name, quantity, unit } = req.body;

    recipeModel.getRecipeById(recipeId, (err, recipe) => {
        if (err) {
            const status = err.message.includes('не найден') ? 404 : 500;
            return res.status(status).json({ error: err.message });
        }

        ingredientModel.addIngredient(recipeId, name, quantity, unit, (err, newIngredient) => {
            if (err)
                return res.status(500).json({ error: err.message });

            res.status(201).json(newIngredient);
        });
    });
});

app.put('/api/ingredients/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0)
        return res.status(400).json({ error: 'Некорректный ID ингредиента.' });
    if (!isValidIngredient(req.body))
        return res.status(400).json({ error: 'Некорректные данные ингредиента.' });
    const { name, quantity, unit } = req.body;

    ingredientModel.updateIngredient(id, name, quantity, unit, (err, updatedIngredient) => {
        if (err) {
            const status = err.message.includes('не найден') ? 404 : 500;
            return res.status(status).json({ error: err.message });
        }

        res.json(updatedIngredient);
    });
});

app.delete('/api/ingredients/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0)
        return res.status(400).json({ error: 'Некорректный ID ингредиента.' });

    ingredientModel.deleteIngredient(id, (err, result) => {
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