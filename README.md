# Coffee Shop Management System

## Опис проєкту

**Coffee Shop Management System** — це система управління кав'ярнею, призначена для автоматизації основних процесів роботи закладу. Система дозволяє керувати товарами, замовленнями, клієнтами, працівниками, інгредієнтами, постачальниками та поставками.

Проєкт розроблено в межах курсової роботи.

## Учасники команди

- Кім Кіра

## Технологічний стек

- **Мова програмування:** JavaScript (Node.js 22).
- **Серверний фреймворк:** Express.js.
- **СУБД:** PostgreSQL 16.
- **ORM:** Prisma ORM 6.19.3.
- **Фреймворк тестування:** Jest.
- **Інструмент для тестування API:** Supertest.
- **Контейнеризація:** Docker та Docker Compose.

## Налаштування та запуск проєкту

### 1. Клонування репозиторію

```bash
git clone https://github.com/kswidl/coffee-shop-management.git
cd coffee-shop-management
```

### 2. Запуск сервісів

Для запуску застосунку та бази даних використовується Docker Compose:

```bash
docker compose up --build -d
```

Після запуску Docker автоматично:

- створює контейнер PostgreSQL;
- збирає образ застосунку;
- застосовує міграції Prisma;
- запускає сервер.

### 3. Перевірка роботи

Після запуску API-сервер доступний за адресою:

`http://localhost:3000`

Перевірити стан сервера та підключення до бази даних можна за адресою:

`http://localhost:3000/health`

Переглянути журнали роботи застосунку можна командою:

```bash
docker compose logs -f app
```

## Запуск тестів

Для локального запуску тестів необхідно налаштувати змінну середовища `DATABASE_URL` у файлі `.env` та забезпечити доступність бази даних.

Встановити залежності:

```bash
npm install
```

Запустити всі тести:

```bash
npm test
```

Запустити тести окремого файлу:

```bash
npm test -- src/tests/products.test.js
```

Для перевірки роботи замовлень:

```bash
npm test -- src/tests/orders.test.js
```

У Windows PowerShell за потреби можна використовувати `npm.cmd` замість `npm`.

## Структура проєкту

```text
coffee-shop-management/
│
├── docs/
│   ├── queries.md
│   └── schema.md
│
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.js
│
├── src/
│   ├── controllers/
│   │   ├── orderController.js
│   │   └── productController.js
│   │
│   ├── routes/
│   │   ├── orderRoutes.js
│   │   └── productRoutes.js
│   │
│   ├── tests/
│   │   ├── orders.test.js
│   │   └── products.test.js
│   │
│   ├── app.js
│   ├── db.js
│   └── server.js
│
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
├── prisma.config.ts
└── README.md
```

**Основні каталоги та файли:**

- `docs/` — документація структури бази даних та SQL-запитів.
- `prisma/` — схема бази даних, міграції та скрипт заповнення початковими даними.
- `src/controllers/` — контролери, що реалізують логіку обробки запитів.
- `src/routes/` — маршрути API.
- `src/tests/` — автоматизовані тести.
- `src/app.js` — налаштування Express-застосунку.
- `src/db.js` — підключення до бази даних.
- `src/server.js` — запуск сервера.
- `Dockerfile` — інструкції для створення Docker-образу.
- `docker-compose.yml` — конфігурація запуску застосунку та бази даних.
- `prisma.config.ts` — конфігурація Prisma.

## API та приклади використання

Основні доступні маршрути:

| Метод | Маршрут | Призначення |
|---|---|---|
| GET | `/health` | Перевірка стану сервера та БД |
| GET | `/api/products` | Отримання списку товарів |
| GET | `/api/products/:id` | Отримання товару за ID |
| POST | `/api/products` | Створення товару |
| PUT | `/api/products/:id` | Оновлення товару |
| DELETE | `/api/products/:id` | Видалення товару |
| GET | `/api/orders` | Отримання списку замовлень |
| GET | `/api/orders/:id` | Отримання замовлення за ID |
| POST | `/api/orders` | Створення замовлення |
| PATCH | `/api/orders/:id/status` | Зміна статусу замовлення |

### Приклади запитів

Отримання списку товарів:

```http
GET http://localhost:3000/api/products
```

Отримання списку замовлень:

```http
GET http://localhost:3000/api/orders
```

Перевірка стану сервера:

```http
GET http://localhost:3000/health
```

Для роботи з API можна використовувати Postman або інший HTTP-клієнт.

## Початкові дані

Для заповнення бази даних тестовими даними використовується команда:

```bash
docker compose exec app npx prisma db seed
```

**Увага:** скрипт заповнення попередньо очищає наявні дані, тому повторний запуск призведе до їх заміни початковим набором.

## Документація

Додаткова документація проєкту:

- [`docs/schema.md`](docs/schema.md) — опис структури бази даних, таблиць та зв'язків.
- [`docs/queries.md`](docs/queries.md) — приклади SQL-запитів для роботи з базою даних.

## Зупинка проєкту

Для зупинки контейнерів:

```bash
docker compose down
```

Для зупинки контейнерів з видаленням тому бази даних:

```bash
docker compose down -v
```

**Увага:** команда `docker compose down -v` видаляє збережені дані PostgreSQL.