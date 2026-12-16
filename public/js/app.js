const API_BASE = '/api';

const difficultyNames = {
    easy: 'Лёгкая',
    medium: 'Средняя',
    hard: 'Сложная'
};

const difficultyFilter = document.getElementById('difficulty-filter');
const timeFilter = document.getElementById('time-filter');

const filtersForm = document.getElementById('filters-form');
const addRecipeButton = document.getElementById('add-recipe-button');
const recipeDialogTitle = document.getElementById('recipe-dialog-title');
const recipeDialog = document.getElementById('recipe-dialog');
const recipeForm = document.getElementById('recipe-form');

const recipeIdInput = document.getElementById('recipe-id');
const recipeNameInput = document.getElementById('recipe-name');
const recipeDifficultyInput = document.getElementById('recipe-difficulty');
const recipeTimeInput = document.getElementById('recipe-time');
const recipeInstructionsInput = document.getElementById('recipe-instructions');

const recipesContainer = document.getElementById('recipes-container');

const ingredientDialog = document.getElementById('ingredient-dialog');
const ingredientForm = document.getElementById('ingredient-form');

const ingredientRecipeIdInput = document.getElementById('ingredient-recipe-id');
const ingredientNameInput = document.getElementById('ingredient-name');
const ingredientQuantityInput = document.getElementById('ingredient-quantity');
const ingredientUnitInput = document.getElementById('ingredient-unit');

const cancelRecipeButton = document.getElementById('cancel-recipe-button');
const cancelIngredientButton = document.getElementById('cancel-ingredient-button');

let editingIngredientId = null;

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok)
        throw new Error(data.error || `HTTP error: ${response.status}`);

    return data;
}

function getAllRecipes() {
    return apiRequest('/recipes');
}

function getRecipeById(id) {
    return apiRequest(`/recipes/${id}`);
}

function getIngredientsByRecipeId(recipeId) {
    return apiRequest(`/recipes/${recipeId}/ingredients`);
}

function createRecipe(recipe) {
    return apiRequest('/recipes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(recipe)
    });
}

function addIngredient(recipeId, ingredient) {
    return apiRequest(`/recipes/${recipeId}/ingredients`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(ingredient)
    });
}

function updateRecipe(id, recipe) {
    return apiRequest(`/recipes/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(recipe)
    });
}

function updateIngredient(id, ingredient) {
    return apiRequest(`/ingredients/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(ingredient)
    });
}

function deleteRecipe(id) {
    return apiRequest(`/recipes/${id}`, {
        method: 'DELETE'
    });
}

function deleteIngredient(id) {
    return apiRequest(`/ingredients/${id}`, {
        method: 'DELETE'
    });
}

async function createRecipeCard(recipe) {
    const template = document.getElementById('recipe-card-template');
    const card = template.content.cloneNode(true);
    const cardElement = card.querySelector('.recipe-card');
    cardElement.dataset.recipeId = recipe.id;
    card.querySelector('.recipe-card-title').textContent = recipe.name;
    card.querySelector('.recipe-card-difficulty').textContent =
        difficultyNames[recipe.difficulty];
    card.querySelector('.recipe-card-time').textContent =
        `Время приготовления: ${recipe.cooking_time} минут`;
    const stepsContainer = card.querySelector('.recipe-steps');
    const steps = recipe.instructions
        .split(/\r?\n/)
        .map(step => step.trim())
        .filter(step => step !== '');
    steps.forEach(step => {
        const li = document.createElement('li');
        li.textContent = step;
        stepsContainer.appendChild(li);
    });
    const ingredients = await getIngredientsByRecipeId(recipe.id);
    const ingredientList = card.querySelector('.ingredient-list');

    if (ingredients.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Ингредиентов пока нет.';
        ingredientList.appendChild(li);
    }
    else {
        ingredients.forEach(ingredient => {
            ingredientList.appendChild(createIngredientItem(ingredient));
        });
    }  

    return card;
}

async function loadRecipes() {
    const recipesContainer = document.getElementById('recipes-container');

    try {
        const recipes = await getAllRecipes();
        updateTotalCookingTime(recipes);
        const filteredRecipes = filterRecipes(recipes);
        recipesContainer.replaceChildren();
        if (filteredRecipes.length === 0) {
            const emptyMessage = document.createElement('p');
            emptyMessage.textContent = recipes.length === 0
                ? 'Пока рецептов нет.'
                : 'По заданным фильтрам рецепты не найдены.';
            recipesContainer.appendChild(emptyMessage);
            return;
        }

        for (const recipe of filteredRecipes) {
            const card = await createRecipeCard(recipe);
            recipesContainer.appendChild(card);
        }
    }
    catch (error) {
        console.error('Ошибка загрузки рецептов:', error.message);
        recipesContainer.replaceChildren();
        const errorMessage = document.createElement('p');
        errorMessage.textContent = 'Не удалось загрузить рецепты.';
        recipesContainer.appendChild(errorMessage);
    }
}

function filterRecipes(recipes) {
    const selectedDifficulty = difficultyFilter.value;
    const maxTime = Number(timeFilter.value);

    return recipes.filter(recipe => {
        const matchesDifficulty =
            selectedDifficulty === '' ||
            recipe.difficulty === selectedDifficulty;

        const matchesTime =
            !timeFilter.value ||
            recipe.cooking_time <= maxTime;

        return matchesDifficulty && matchesTime;
    });
}

function calculateTotalCookingTime(recipes) {
    return recipes.reduce((total, recipe) => {
        return total + recipe.cooking_time;
    }, 0);
}

function updateTotalCookingTime(recipes) {
    const totalTimeElement = document.getElementById('total-cooking-time');
    const totalTime = calculateTotalCookingTime(recipes);
    totalTimeElement.textContent = `${totalTime} минут`;
}

difficultyFilter.addEventListener('change', loadRecipes);

timeFilter.addEventListener('change', loadRecipes);

filtersForm.addEventListener('reset', () => {
    setTimeout(loadRecipes, 0);
});

loadRecipes();

addRecipeButton.addEventListener('click', () => {
    recipeForm.reset();
    recipeIdInput.value = '';
    recipeDialogTitle.textContent = 'Добавить рецепт';
    recipeDialog.showModal();
});

recipeForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const recipeData = {
        name: recipeNameInput.value.trim(),
        difficulty: recipeDifficultyInput.value,
        cooking_time: Number(recipeTimeInput.value),
        instructions: recipeInstructionsInput.value.trim()
    };

    try {
        if (recipeIdInput.value)
            await updateRecipe(recipeIdInput.value, recipeData);
        else
            await createRecipe(recipeData);

        recipeDialog.close();
        recipeForm.reset();
        await loadRecipes();
    }
    catch (error) {
        alert(error.message);
    }
});

recipesContainer.addEventListener('click', async (event) => {
    const card = event.target.closest('.recipe-card');
    if (!card)
        return;

    const recipeId = card.dataset.recipeId;
    if (event.target.closest('.edit-recipe-button')) {
        try {
            const recipe = await getRecipeById(recipeId);
            recipeIdInput.value = recipe.id;
            recipeNameInput.value = recipe.name;
            recipeDifficultyInput.value = recipe.difficulty;
            recipeTimeInput.value = recipe.cooking_time;
            recipeInstructionsInput.value = recipe.instructions;
            recipeDialogTitle.textContent = 'Редактировать рецепт';
            recipeDialog.showModal();
        }
        catch (error) {
            alert(error.message);
        }
    }

    if (event.target.closest('.delete-recipe-button')) {
        const confirmed = confirm('Удалить этот рецепт?');

        if (!confirmed)
            return;

        try {
            await deleteRecipe(recipeId);
            await loadRecipes();
        }
        catch (error) {
            alert(error.message);
        }
    }
});

function createIngredientItem(ingredient) {
    const li = document.createElement('li');
    li.className = 'ingredient-item';

    li.dataset.ingredientId = ingredient.id;
    li.dataset.name = ingredient.name;
    li.dataset.quantity = ingredient.quantity;
    li.dataset.unit = ingredient.unit;

    const text = document.createElement('span');
    text.textContent =
        `${ingredient.name} — ${ingredient.quantity} ${ingredient.unit}`;

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'edit-ingredient-button';
    editButton.textContent = 'Изменить';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-ingredient-button';
    deleteButton.textContent = 'Удалить';

    li.appendChild(text);
    li.appendChild(editButton);
    li.appendChild(deleteButton);

    return li;
}

recipesContainer.addEventListener('click', async (event) => {
    const addButton = event.target.closest('.add-ingredient-button');

    if (addButton) {
        const card = addButton.closest('.recipe-card');
        ingredientForm.reset();
        editingIngredientId = null;
        ingredientRecipeIdInput.value = card.dataset.recipeId;
        ingredientDialog.showModal();
        return;
    }

    const editButton = event.target.closest('.edit-ingredient-button');

    if (editButton) {
        const card = editButton.closest('.recipe-card');
        const ingredientItem = editButton.closest('.ingredient-item');

        editingIngredientId = ingredientItem.dataset.ingredientId;

        ingredientRecipeIdInput.value = card.dataset.recipeId;
        ingredientNameInput.value = ingredientItem.dataset.name;
        ingredientQuantityInput.value = ingredientItem.dataset.quantity;
        ingredientUnitInput.value = ingredientItem.dataset.unit;

        ingredientDialog.showModal();
        return;
    }

    const deleteButton = event.target.closest('.delete-ingredient-button');

    if (deleteButton) {
        const ingredientItem = deleteButton.closest('.ingredient-item');
        const ingredientId = ingredientItem.dataset.ingredientId;

        const confirmed = confirm('Удалить этот ингредиент?');

        if (!confirmed)
            return;

        try {
            await deleteIngredient(ingredientId);
            await loadRecipes();
        }
        catch (error) {
            alert(error.message);
        }
    }
});

ingredientForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const ingredientData = {
        name: ingredientNameInput.value.trim(),
        quantity: Number(ingredientQuantityInput.value),
        unit: ingredientUnitInput.value.trim()
    };

    try {
        if (editingIngredientId !== null) {
            await updateIngredient(editingIngredientId, ingredientData);
        }
        else {
            await addIngredient(
                ingredientRecipeIdInput.value,
                ingredientData
            );
        }

        ingredientDialog.close();
        ingredientForm.reset();
        editingIngredientId = null;

        await loadRecipes();
    }
    catch (error) {
        alert(error.message);
    }
});

cancelRecipeButton.addEventListener('click', () => {
    recipeDialog.close();
    recipeForm.reset();
    recipeIdInput.value = '';
});

cancelIngredientButton.addEventListener('click', () => {
    ingredientDialog.close();
    ingredientForm.reset();
    editingIngredientId = null;
});