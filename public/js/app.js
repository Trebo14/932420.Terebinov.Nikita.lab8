const API_BASE = '/api';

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

async function checkApiConnection() {
    try {
        const recipes = await getAllRecipes();

        console.log('Подключение к API успешно!');
        console.log('Полученные рецепты:', recipes);
    }
    catch (error) {
        console.error('Ошибка подключения к API:', error.message);
    }
}

checkApiConnection();