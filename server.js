const express = require('express')
const fs = require('fs').promises
const path = require('path')

const app = express()
const PORT = process.env.PORT || 3000
const DATA_FILE = path.join(__dirname, 'recipes.json')

app.use(express.json())

let recipes = []
let nextId = 1

async function loadData() {
	try {
		const raw = await fs.readFile(DATA_FILE, 'utf8')
		const parsed = JSON.parse(raw)
		recipes = Array.isArray(parsed) ? parsed : []
		const maxId = recipes.reduce(
			(max, item) => (item.id > max ? item.id : max),
			0,
		)
		nextId = maxId + 1
	} catch (err) {
		if (err.code === 'ENOENT') {
			recipes = []
			nextId = 1
			await saveData()
			return
		}
		throw err
	}
}

async function saveData() {
	await fs.writeFile(DATA_FILE, JSON.stringify(recipes, null, 2), 'utf8')
}

function validateRecipe(body) {
	if (!body || typeof body !== 'object') {
		return 'Request body must be a JSON object'
	}
	const { name, ingredients, cooking_time } = body

	if (typeof name !== 'string' || name.trim() === '') {
		return 'Field "name" is required and must be a non-empty string'
	}
	if (typeof ingredients !== 'string' || ingredients.trim() === '') {
		return 'Field "ingredients" is required and must be a non-empty string'
	}
	if (
		typeof cooking_time !== 'number' ||
		Number.isNaN(cooking_time) ||
		cooking_time <= 0
	) {
		return 'Field "cooking_time" is required and must be a positive number'
	}
	return null
}

// 1. Список всех рецептов (200)
app.get('/api/recipes', (req, res) => {
	return res.status(200).json(recipes)
})

// 2. Один рецепт по id (200 / 404)
app.get('/api/recipes/:id', (req, res) => {
	const id = Number(req.params.id)
	if (!Number.isInteger(id) || id <= 0) {
		return res.status(400).json({ error: 'Invalid id' })
	}

	const recipe = recipes.find(item => item.id === id)
	if (!recipe) {
		return res.status(404).json({ error: 'Not found' })
	}

	return res.status(200).json(recipe)
})

// 3. Создать рецепт (201 / 400)
app.post('/api/recipes', async (req, res) => {
	const error = validateRecipe(req.body)
	if (error) {
		return res.status(400).json({ error })
	}

	try {
		const newRecipe = {
			id: nextId++,
			name: req.body.name.trim(),
			ingredients: req.body.ingredients.trim(),
			cooking_time: req.body.cooking_time,
		}

		recipes.push(newRecipe)
		await saveData()

		return res.status(201).json(newRecipe)
	} catch (err) {
		return res.status(500).json({ error: 'Failed to save recipe' })
	}
})

// 4. Обновить рецепт по id (200 / 400 / 404)
app.put('/api/recipes/:id', async (req, res) => {
	const id = Number(req.params.id)
	if (!Number.isInteger(id) || id <= 0) {
		return res.status(400).json({ error: 'Invalid id' })
	}

	const error = validateRecipe(req.body)
	if (error) {
		return res.status(400).json({ error })
	}

	const index = recipes.findIndex(item => item.id === id)
	if (index === -1) {
		return res.status(404).json({ error: 'Not found' })
	}

	try {
		const updatedRecipe = {
			id,
			name: req.body.name.trim(),
			ingredients: req.body.ingredients.trim(),
			cooking_time: req.body.cooking_time,
		}

		recipes[index] = updatedRecipe
		await saveData()

		return res.status(200).json(updatedRecipe)
	} catch (err) {
		return res.status(500).json({ error: 'Failed to update recipe' })
	}
})

// 5. Удалить рецепт по id (204 / 404)
app.delete('/api/recipes/:id', async (req, res) => {
	const id = Number(req.params.id)
	if (!Number.isInteger(id) || id <= 0) {
		return res.status(400).json({ error: 'Invalid id' })
	}

	const index = recipes.findIndex(item => item.id === id)
	if (index === -1) {
		return res.status(404).json({ error: 'Not found' })
	}

	try {
		recipes.splice(index, 1)
		await saveData()

		return res.status(204).end()
	} catch (err) {
		return res.status(500).json({ error: 'Failed to delete recipe' })
	}
})

// Несуществующий маршрут (404)
app.use((req, res) => {
	return res.status(404).json({ error: 'Route not found' })
})

// Некорректный JSON или ошибка сервера
app.use((err, req, res, next) => {
	if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
		return res.status(400).json({ error: 'Invalid JSON' })
	}
	console.error(err)
	return res.status(500).json({ error: 'Internal server error' })
})

loadData()
	.then(() => {
		app.listen(PORT, () => {
			console.log(`Server is running on http://localhost:${PORT}`)
		})
	})
	.catch(err => {
		console.error('Failed to start server:', err)
		process.exit(1)
	})
