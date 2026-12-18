# Структура бази даних Coffee Shop Management

## 1. Загальна інформація

Для розробки системи управління кав'ярнею було створено реляційну базу даних **Coffee Shop Management** на основі PostgreSQL.

База даних призначена для зберігання та обробки інформації про клієнтів, працівників, категорії товарів, товари, замовлення, інгредієнти, постачальників і поставки.

Структура бази даних складається з 11 взаємопов'язаних таблиць. Для забезпечення цілісності даних використовуються первинні та зовнішні ключі, обмеження `UNIQUE`, `NOT NULL`, `CHECK`, а також індекси.

Для керування структурою бази даних використовується Prisma ORM. Назви таблиць задані у форматі `snake_case`, тоді як назви окремих полів збережені у форматі `camelCase`.

## 2. ER-діаграма

Нижче наведено ER-діаграму, яка відображає основні таблиці бази даних, їхні ключові поля та зв'язки між ними.

```mermaid
erDiagram
    customers o|--o{ orders : "розміщує"
    employees ||--o{ orders : "обробляє"
    categories ||--o{ products : "містить"
    orders ||--o{ order_items : "містить"
    products ||--o{ order_items : "входить до"
    products ||--o{ product_ingredients : "складається з"
    ingredients ||--o{ product_ingredients : "використовується"
    suppliers ||--o{ deliveries : "здійснює"
    employees ||--o{ deliveries : "відповідає за"
    deliveries ||--o{ delivery_items : "містить"
    ingredients ||--o{ delivery_items : "постачається"

    customers {
        int id PK
        varchar name
        varchar email UK
        varchar phone UK
        timestamp createdAt
    }

    employees {
        int id PK
        varchar firstName
        varchar lastName
        varchar email UK
        varchar position
        boolean isActive
        timestamp createdAt
    }

    categories {
        int id PK
        varchar name UK
        text description
    }

    products {
        int id PK
        varchar name
        text description
        decimal price
        boolean isAvailable
        int categoryId FK
        timestamp createdAt
        timestamp updatedAt
    }

    orders {
        int id PK
        int customerId FK
        int employeeId FK
        enum status
        decimal totalAmount
        timestamp createdAt
        timestamp updatedAt
    }

    order_items {
        int id PK
        int orderId FK
        int productId FK
        int quantity
        decimal unitPrice
    }

    ingredients {
        int id PK
        varchar name UK
        varchar unit
        decimal stockQuantity
        decimal minimumStock
        timestamp updatedAt
    }

    product_ingredients {
        int id PK
        int productId FK
        int ingredientId FK
        decimal quantity
    }

    suppliers {
        int id PK
        varchar name
        varchar email UK
        varchar phone
        timestamp createdAt
    }

    deliveries {
        int id PK
        int supplierId FK
        int employeeId FK
        enum status
        timestamp deliveredAt
        timestamp createdAt
    }

    delivery_items {
        int id PK
        int deliveryId FK
        int ingredientId FK
        decimal quantity
        decimal unitCost
    }
```

## 3. Опис таблиць

Усі таблиці мають первинний ключ `id` типу `INTEGER` з автоматичним збільшенням (`autoincrement`).

### 3.1. Таблиця `customers`

Призначена для зберігання інформації про клієнтів кав'ярні.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор клієнта |
| name | VARCHAR(100) | NOT NULL | Ім'я клієнта |
| email | VARCHAR(150) | UNIQUE, NULL | Електронна пошта |
| phone | VARCHAR(20) | UNIQUE, NULL | Номер телефону |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT NOW() | Дата створення запису |

### 3.2. Таблиця `employees`

Містить інформацію про працівників кав'ярні.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор працівника |
| firstName | VARCHAR(60) | NOT NULL | Ім'я працівника |
| lastName | VARCHAR(60) | NOT NULL | Прізвище працівника |
| email | VARCHAR(150) | UNIQUE, NOT NULL | Електронна пошта |
| position | VARCHAR(50) | NOT NULL | Посада |
| isActive | BOOLEAN | NOT NULL, DEFAULT TRUE | Статус активності |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT NOW() | Дата створення запису |

### 3.3. Таблиця `categories`

Зберігає перелік категорій, до яких належать товари.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор категорії |
| name | VARCHAR(100) | UNIQUE, NOT NULL | Назва категорії |
| description | TEXT | NULL | Опис категорії |

### 3.4. Таблиця `products`

Містить інформацію про товари, їхню вартість, доступність і категорію.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор товару |
| name | VARCHAR(120) | NOT NULL | Назва товару |
| description | TEXT | NULL | Опис товару |
| price | DECIMAL(10,2) | NOT NULL, CHECK (price > 0) | Ціна товару |
| isAvailable | BOOLEAN | NOT NULL, DEFAULT TRUE | Доступність товару |
| categoryId | INTEGER | FK, NOT NULL | Ідентифікатор категорії |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT NOW() | Дата створення запису |
| updatedAt | TIMESTAMP | NOT NULL | Дата останнього оновлення |

### 3.5. Таблиця `orders`

Призначена для зберігання інформації про замовлення клієнтів.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор замовлення |
| customerId | INTEGER | FK, NULL | Ідентифікатор клієнта |
| employeeId | INTEGER | FK, NOT NULL | Ідентифікатор працівника |
| status | ENUM | NOT NULL, DEFAULT PENDING | Статус замовлення |
| totalAmount | DECIMAL(10,2) | NOT NULL, DEFAULT 0, CHECK (totalAmount >= 0) | Загальна сума замовлення |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT NOW() | Дата створення замовлення |
| updatedAt | TIMESTAMP | NOT NULL | Дата останнього оновлення |

Для поля `status` використовується перелічуваний тип `OrderStatus`, який містить значення `PENDING`, `IN_PROGRESS`, `COMPLETED` і `CANCELLED`.

### 3.6. Таблиця `order_items`

Зберігає перелік товарів, що входять до складу замовлень. Забезпечує зв'язок багато-до-багатьох між замовленнями та товарами.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор позиції |
| orderId | INTEGER | FK, NOT NULL | Ідентифікатор замовлення |
| productId | INTEGER | FK, NOT NULL | Ідентифікатор товару |
| quantity | INTEGER | NOT NULL, CHECK (quantity > 0) | Кількість товару |
| unitPrice | DECIMAL(10,2) | NOT NULL, CHECK (unitPrice >= 0) | Ціна одиниці товару |

Для пари полів `orderId` і `productId` встановлено складене обмеження `UNIQUE`, яке запобігає повторному додаванню одного товару до того самого замовлення окремими записами.

### 3.7. Таблиця `ingredients`

Містить інформацію про інгредієнти та їхні складські залишки.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор інгредієнта |
| name | VARCHAR(120) | UNIQUE, NOT NULL | Назва інгредієнта |
| unit | VARCHAR(20) | NOT NULL | Одиниця вимірювання |
| stockQuantity | DECIMAL(10,3) | NOT NULL, DEFAULT 0, CHECK (stockQuantity >= 0) | Поточний складський залишок |
| minimumStock | DECIMAL(10,3) | NOT NULL, DEFAULT 0, CHECK (minimumStock >= 0) | Мінімальний допустимий запас |
| updatedAt | TIMESTAMP | NOT NULL | Дата останнього оновлення |

### 3.8. Таблиця `product_ingredients`

Визначає склад товарів та кількість інгредієнтів, необхідних для їхнього приготування. Реалізує зв'язок багато-до-багатьох між товарами та інгредієнтами.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор запису |
| productId | INTEGER | FK, NOT NULL | Ідентифікатор товару |
| ingredientId | INTEGER | FK, NOT NULL | Ідентифікатор інгредієнта |
| quantity | DECIMAL(10,3) | NOT NULL, CHECK (quantity > 0) | Кількість інгредієнта для товару |

Для пари `productId` і `ingredientId` встановлено складене обмеження `UNIQUE`.

### 3.9. Таблиця `suppliers`

Зберігає інформацію про постачальників інгредієнтів.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор постачальника |
| name | VARCHAR(120) | NOT NULL | Назва постачальника |
| email | VARCHAR(150) | UNIQUE, NULL | Електронна пошта |
| phone | VARCHAR(20) | NULL | Номер телефону |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT NOW() | Дата створення запису |

### 3.10. Таблиця `deliveries`

Містить інформацію про поставки від постачальників та працівників, відповідальних за їх оформлення.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор поставки |
| supplierId | INTEGER | FK, NOT NULL | Ідентифікатор постачальника |
| employeeId | INTEGER | FK, NOT NULL | Ідентифікатор відповідального працівника |
| status | ENUM | NOT NULL, DEFAULT PENDING | Статус поставки |
| deliveredAt | TIMESTAMP | NULL | Дата фактичного отримання |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT NOW() | Дата створення запису |

Для поля `status` використовується перелічуваний тип `DeliveryStatus` зі значеннями `PENDING`, `RECEIVED` і `CANCELLED`.

### 3.11. Таблиця `delivery_items`

Містить перелік інгредієнтів, отриманих у межах кожної поставки, їхню кількість та вартість.

| Поле | Тип даних | Обмеження | Призначення |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | Унікальний ідентифікатор позиції поставки |
| deliveryId | INTEGER | FK, NOT NULL | Ідентифікатор поставки |
| ingredientId | INTEGER | FK, NOT NULL | Ідентифікатор інгредієнта |
| quantity | DECIMAL(10,3) | NOT NULL, CHECK (quantity > 0) | Кількість інгредієнта |
| unitCost | DECIMAL(10,2) | NOT NULL, CHECK (unitCost >= 0) | Вартість одиниці інгредієнта |

Для пари `deliveryId` і `ingredientId` встановлено складене обмеження `UNIQUE`.

## 4. Зв'язки між таблицями

У базі даних використовуються такі основні зв'язки:

- `customers` — `orders`: один клієнт може мати багато замовлень. Поле `customerId` у таблиці `orders` є необов'язковим.
- `employees` — `orders`: один працівник може обробляти багато замовлень.
- `categories` — `products`: одна категорія може містити багато товарів.
- `orders` — `order_items`: одне замовлення може містити багато позицій.
- `products` — `order_items`: один товар може входити до багатьох замовлень.
- `products` — `product_ingredients`: один товар може містити декілька інгредієнтів.
- `ingredients` — `product_ingredients`: один інгредієнт може використовуватися в рецептах різних товарів.
- `suppliers` — `deliveries`: один постачальник може здійснювати багато поставок.
- `employees` — `deliveries`: один працівник може відповідати за багато поставок.
- `deliveries` — `delivery_items`: одна поставка може містити багато позицій.
- `ingredients` — `delivery_items`: один інгредієнт може входити до багатьох поставок.

Для реалізації зв'язків типу «багато до багатьох» використовуються проміжні таблиці `order_items`, `product_ingredients` і `delivery_items`.

## 5. Первинні та зовнішні ключі

У кожній таблиці використовується первинний ключ `id`, який забезпечує унікальну ідентифікацію запису.

Зовнішні ключі забезпечують зв'язок між таблицями та цілісність даних. Для них налаштовано таку поведінку під час видалення:

- `CASCADE` — видалення пов'язаних записів. Використовується для позицій замовлення, позицій поставки та складу товару.
- `RESTRICT` — заборона видалення запису, на який посилаються інші таблиці. Застосовується, зокрема, для товарів, інгредієнтів, працівників і постачальників.
- `SET NULL` — встановлення `NULL` у полі `customerId` замовлення, якщо відповідного клієнта видалено.

Такі правила дають змогу уникати некоректних посилань і зберігати історичні дані замовлень.

## 6. Обмеження цілісності даних

Для забезпечення правильності та узгодженості інформації використовуються такі види обмежень:

- `PRIMARY KEY` — унікальна ідентифікація кожного запису.
- `FOREIGN KEY` — забезпечення зв'язків між таблицями.
- `NOT NULL` — заборона збереження порожнього значення для обов'язкових полів.
- `UNIQUE` — заборона дублювання значень або комбінацій значень.
- `CHECK` — перевірка допустимості значень.

У базі даних створено 9 додаткових обмежень `CHECK`:

| Назва обмеження | Умова |
|---|---|
| products_price_check | Ціна товару має бути більшою за 0 |
| orders_total_amount_check | Загальна сума замовлення не може бути від'ємною |
| order_items_quantity_check | Кількість товару в замовленні має бути більшою за 0 |
| order_items_unit_price_check | Ціна одиниці товару не може бути від'ємною |
| ingredients_minimum_stock_check | Мінімальний запас інгредієнта не може бути від'ємним |
| ingredients_stock_quantity_check | Фактичний запас інгредієнта не може бути від'ємним |
| product_ingredients_quantity_check | Кількість інгредієнта в рецепті має бути більшою за 0 |
| delivery_items_quantity_check | Кількість інгредієнта в поставці має бути більшою за 0 |
| delivery_items_unit_cost_check | Вартість одиниці інгредієнта не може бути від'ємною |

Додатково застосовуються унікальні обмеження для електронної пошти клієнтів, працівників і постачальників, назв категорій та інгредієнтів, а також для пар зовнішніх ключів у проміжних таблицях.

## 7. Індекси

Для прискорення пошуку, фільтрації та з'єднання записів використовуються індекси.

Основні індекси, визначені в Prisma Schema:

| Таблиця | Поле або комбінація полів | Призначення |
|---|---|---|
| products | categoryId | Пошук товарів за категорією |
| products | isAvailable | Фільтрація товарів за доступністю |
| orders | customerId | Пошук замовлень клієнта |
| orders | employeeId | Пошук замовлень працівника |
| orders | status, createdAt | Фільтрація за статусом і датою |
| order_items | productId | Пошук замовлень, у яких використовується товар |
| product_ingredients | ingredientId | Пошук товарів за інгредієнтом |
| deliveries | supplierId | Пошук поставок постачальника |
| deliveries | employeeId | Пошук поставок за відповідальним працівником |
| delivery_items | ingredientId | Пошук поставок за інгредієнтом |

Крім того, PostgreSQL створює унікальні індекси для первинних ключів, унікальних полів і складених обмежень `UNIQUE`.

Індекси допомагають оптимізувати виконання запитів, що використовують фільтрацію та з'єднання таблиць. Водночас вони потребують додаткового місця та оновлення під час зміни даних.

## 8. Нормалізація

Структуру бази даних розроблено з урахуванням принципів нормалізації до третьої нормальної форми (3НФ).

**Перша нормальна форма (1НФ).** Усі поля містять атомарні значення, а повторювані групи даних винесені в окремі записи. Наприклад, товари одного замовлення зберігаються в таблиці `order_items`, а не в одному полі таблиці `orders`.

**Друга нормальна форма (2НФ).** Неключові атрибути залежать від усього первинного ключа. Для реалізації зв'язків типу «багато до багатьох» використовуються окремі таблиці `order_items`, `product_ingredients` і `delivery_items`, у яких кожен запис описує конкретну пару пов'язаних сутностей.

**Третя нормальна форма (3НФ).** Неключові атрибути залежать тільки від первинного ключа та не залежать транзитивно від інших неключових атрибутів. Наприклад, інформація про клієнтів, працівників, категорії та постачальників зберігається в окремих таблицях. В інших таблицях використовуються зовнішні ключі для посилання на ці записи.

Таким чином, нормалізація зменшує надлишковість даних, спрощує їх оновлення та допомагає уникати аномалій під час вставлення, зміни й видалення записів.

## 9. Обґрунтування структури бази даних

Під час проєктування бази даних сутності було розділено на окремі таблиці відповідно до їхнього призначення. Це дає змогу незалежно зберігати інформацію про клієнтів, працівників, товари, інгредієнти та постачальників.

Проміжні таблиці використовуються для зв'язків типу «багато до багатьох». Наприклад, `order_items` зберігає товари в замовленнях, `product_ingredients` описує рецептуру товарів, а `delivery_items` містить склад поставок.

Для грошових значень застосовується тип `DECIMAL`, що забезпечує точне зберігання десяткових чисел. Для кількості інгредієнтів використовується `DECIMAL(10,3)`, оскільки під час приготування можуть застосовуватися дробові значення.

Статуси замовлень і поставок реалізовані за допомогою перелічуваних типів `OrderStatus` і `DeliveryStatus`. Це обмежує можливі значення та забезпечує однакове представлення статусів у всіх записах.

## Висновок

У результаті було розроблено реляційну базу даних Coffee Shop Management, яка складається з 11 взаємопов'язаних таблиць. Структура містить необхідні первинні та зовнішні ключі, обмеження цілісності, індекси й реалізує принципи нормалізації до третьої нормальної форми.

ER-діаграма відображає зв'язки між основними сутностями, а розподіл інформації за окремими таблицями забезпечує зручність зберігання, пошуку та обробки даних. Обрана структура створює основу для функціонування системи управління кав'ярнею та її подальшого розвитку.