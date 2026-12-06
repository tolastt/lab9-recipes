# Лабораторная работа № 9 — Вариант № 6 (Рецепты)

Минимальный REST-API на Express для управления рецептами.

## Запуск

```bash
npm install
node server.js
```

## Примеры запросов (curl)

1. **GET `/api/recipes`** — статус `200`, возвращает список рецептов:

```bash
curl.exe -i http://localhost:3000/api/recipes
```

Ответ: `HTTP/1.1 200 OK`, тело `[]` (при пустом списке).

2. **GET `/api/recipes/1`** — статус `404`, если запись с `id: 1` отсутствует:

```bash
curl.exe -i http://localhost:3000/api/recipes/1
```

Ответ: `HTTP/1.1 404 Not Found`, тело `{"error":"Not found"}`.

3. **GET `/api/recipes/999`** — статус `404`, рецепт не найден:

```bash
curl.exe -i http://localhost:3000/api/recipes/999
```

Ответ: `HTTP/1.1 404 Not Found`, тело `{"error":"Not found"}`.

4. **POST `/api/recipes`** — статус `201`, создаёт новый рецепт:

```bash
curl.exe --% -i -X POST http://localhost:3000/api/recipes -H "Content-Type: application/json" -d "{\"name\":\"Pancakes\",\"ingredients\":\"flour, milk, eggs\",\"cooking_time\":20}"
```

Ответ: `HTTP/1.1 201 Created`, тело `{"id":1,"name":"Pancakes","ingredients":"flour, milk, eggs","cooking_time":20}`.

5. **PUT `/api/recipes/1`** — статус `200`, обновляет рецепт с `id: 1`:

```bash
curl.exe --% -i -X PUT http://localhost:3000/api/recipes/1 -H "Content-Type: application/json" -d "{\"name\":\"Cheese Omelette\",\"ingredients\":\"eggs, cheddar, milk\",\"cooking_time\":12}"
```

Ответ: `HTTP/1.1 200 OK`, тело `{"id":1,"name":"Cheese Omelette","ingredients":"eggs, cheddar, milk","cooking_time":12}`.

6. **DELETE `/api/recipes/2`** — статус `404`, если запись с `id: 2` отсутствует (при удалении существующего `id: 1` возвращается `204 No Content`):

```bash
curl.exe -i -X DELETE http://localhost:3000/api/recipes/2
```

Ответ: `HTTP/1.1 404 Not Found`, тело `{"error":"Not found"}`.

## Самая сложная часть

Самым сложным было аккуратно обработать все HTTP-статусы (`200`, `201`, `204`, `400`, `404`), настроить валидацию входного JSON и обойти экранирование кавычек в PowerShell при передаче JSON в `curl.exe`.
