# Аналітичні SQL-запити

У цьому документі наведено SQL-запити для аналізу роботи кав'ярні. Запити дозволяють переглядати доступні товари, оцінювати популярність продукції, аналізувати продажі та роботу працівників, досліджувати витрати клієнтів і контролювати запаси інгредієнтів.

Усі запити розраховані на PostgreSQL та відповідають структурі бази даних Coffee Shop Management. Для кожного запиту наведено бізнес-питання, SQL-код, пояснення логіки виконання та приклад результату, отриманого під час перевірки.

## 1. Перегляд доступних товарів

**Бізнес-питання:** Які товари зараз доступні для замовлення та до яких категорій вони належать?

**SQL-запит:**

```sql
SELECT
    p.id,
    p.name,
    p.price,
    c.name AS category
FROM products p
JOIN categories c ON c.id = p."categoryId"
WHERE p."isAvailable" = TRUE
ORDER BY p.name;
```

**Пояснення:**

Запит об'єднує таблиці `products` та `categories` за допомогою `JOIN`. Умова `WHERE` відбирає лише доступні товари, а `ORDER BY` сортує результат за назвою товару в алфавітному порядку.

**Приклад результату:**

| ID | Товар | Ціна | Категорія |
|---:|---|---:|---|
| 5 | Cappuccino | 85.00 | Coffee |
| 2 | Cheesecake | 110.00 | Desserts |
| 6 | Croissant | 75.00 | Desserts |
| 1 | Espresso | 65.00 | Coffee |
| 4 | Green Tea | 60.00 | Tea |
| 3 | Latte | 95.00 | Coffee |

## 2. Перегляд останніх замовлень

**Бізнес-питання:** Які останні замовлення були оформлені, який їхній статус, сума та хто з працівників їх обробляє?

**SQL-запит:**

```sql
SELECT
    o.id,
    o.status,
    o."totalAmount",
    o."createdAt",
    e."firstName" || ' ' || e."lastName" AS employee
FROM orders o
JOIN employees e ON e.id = o."employeeId"
WHERE o.status <> 'CANCELLED'
ORDER BY o."createdAt" DESC
LIMIT 10;
```

**Пояснення:**

Запит об'єднує таблиці `orders` та `employees`, щоб отримати інформацію про замовлення та відповідальних працівників. Умова `WHERE` виключає скасовані замовлення. Сортування за датою створення у спадному порядку дозволяє переглядати найновіші замовлення першими. `LIMIT 10` обмежує кількість результатів десятьма записами.

**Приклад результату:**

| ID | Статус | Сума | Дата створення | Працівник |
|---:|---|---:|---|---|
| 5 | PENDING | 190.00 | 2026-12-15 23:33:11.221 | Maria Koval |
| 4 | PENDING | 305.00 | 2026-12-15 23:33:11.213 | Andrii Tkachenko |
| 3 | COMPLETED | 230.00 | 2026-12-15 23:33:11.204 | Maria Koval |
| 2 | COMPLETED | 160.00 | 2026-12-15 23:33:11.197 | Iryna Petrenko |
| 1 | COMPLETED | 245.00 | 2026-12-15 23:33:11.160 | Iryna Petrenko |

## 3. Загальна статистика завершених замовлень

**Бізнес-питання:** Скільки замовлень було успішно виконано, яку загальну суму отримала кав'ярня та яка середня вартість одного замовлення?

**SQL-запит:**

```sql
SELECT
    COUNT(*) AS completed_orders,
    SUM("totalAmount") AS total_revenue,
    ROUND(AVG("totalAmount"), 2) AS average_order_amount
FROM orders
WHERE status = 'COMPLETED';
```

**Пояснення:**

Запит використовує агрегатні функції `COUNT()`, `SUM()` та `AVG()`. Вони визначають кількість завершених замовлень, загальну суму їхньої вартості та середню суму одного замовлення. Функція `ROUND()` округлює середнє значення до двох знаків після коми. Умова `WHERE` враховує лише замовлення зі статусом `COMPLETED`.

**Приклад результату:**

| Завершені замовлення | Загальна виручка | Середня сума замовлення |
|---:|---:|---:|
| 3 | 635.00 | 211.67 |

## 4. Аналіз продажів за категоріями

**Бізнес-питання:** Які категорії товарів приносять найбільшу виручку та скільки одиниць товару кожної категорії було продано?

**SQL-запит:**

```sql
SELECT
    c.name AS category,
    SUM(oi.quantity) AS items_sold,
    ROUND(SUM(oi.quantity * oi."unitPrice"), 2) AS total_sales
FROM categories c
JOIN products p ON p."categoryId" = c.id
JOIN order_items oi ON oi."productId" = p.id
JOIN orders o ON o.id = oi."orderId"
WHERE o.status = 'COMPLETED'
GROUP BY c.id, c.name
ORDER BY total_sales DESC;
```

**Пояснення:**

Запит об'єднує чотири таблиці: `categories`, `products`, `order_items` та `orders`. За допомогою `SUM()` обчислюється загальна кількість проданих одиниць і сума продажів для кожної категорії. `GROUP BY` групує результати за категоріями, а `ORDER BY` сортує їх за сумою продажів у спадному порядку. До розрахунку включаються лише завершені замовлення.

**Приклад результату:**

| Категорія | Продано одиниць | Сума продажів |
|---|---:|---:|
| Coffee | 4 | 330.00 |
| Desserts | 2 | 185.00 |
| Tea | 2 | 120.00 |

## 5. Працівники з найбільшою кількістю виконаних замовлень

**Бізнес-питання:** Які працівники виконали більше одного замовлення та яку загальну суму становлять ці замовлення?

**SQL-запит:**

```sql
SELECT
    e.id,
    e."firstName" || ' ' || e."lastName" AS employee_name,
    COUNT(o.id) AS completed_orders,
    ROUND(SUM(o."totalAmount"), 2) AS total_revenue
FROM employees e
JOIN orders o ON o."employeeId" = e.id
WHERE o.status = 'COMPLETED'
GROUP BY e.id, e."firstName", e."lastName"
HAVING COUNT(o.id) > 1
ORDER BY total_revenue DESC;
```

**Пояснення:**

Запит об'єднує таблиці `employees` та `orders`, щоб пов'язати працівників із виконаними ними замовленнями. `GROUP BY` групує замовлення за працівниками, а `COUNT()` та `SUM()` визначають кількість замовлень і загальну суму продажів. Умова `HAVING COUNT(o.id) > 1` залишає лише працівників, які виконали більше одного замовлення. Результат сортується за загальною виручкою у спадному порядку.

**Приклад результату:**

| ID | Працівник | Завершені замовлення | Загальна виручка |
|---:|---|---:|---:|
| 1 | Iryna Petrenko | 2 | 405.00 |

## 6. Аналіз клієнтів за сумою покупок

**Бізнес-питання:** Які клієнти витратили на завершені замовлення більше, ніж середній показник витрат серед клієнтів із завершеними замовленнями?

**SQL-запит:**

```sql
WITH customer_spending AS (
    SELECT
        c.id,
        c.name AS customer_name,
        SUM(o."totalAmount") AS total_spent
    FROM customers c
    JOIN orders o ON o."customerId" = c.id
    WHERE o.status = 'COMPLETED'
    GROUP BY c.id, c.name
)
SELECT
    customer_name,
    ROUND(total_spent, 2) AS total_spent
FROM customer_spending
WHERE total_spent > (
    SELECT AVG(total_spent)
    FROM customer_spending
)
ORDER BY total_spent DESC;
```

**Пояснення:**

Запит використовує CTE (Common Table Expression), створений за допомогою `WITH`. Спочатку формується тимчасовий набір `customer_spending`, у якому обчислюється загальна сума завершених замовлень кожного клієнта. Підзапит визначає середню суму витрат серед клієнтів, які мають завершені замовлення. Основний запит відбирає клієнтів, чиї витрати перевищують це середнє значення, та сортує їх за сумою витрат у спадному порядку.

**Приклад результату:**

| Клієнт | Загальна сума покупок |
|---|---:|
| Anna Kovalenko | 245.00 |
| Sofia Melnyk | 230.00 |

## 7. Рейтинг популярності товарів

**Бізнес-питання:** Які товари найчастіше замовляють клієнти та яке місце вони посідають за кількістю продажів?

**SQL-запит:**

```sql
SELECT
    p.name AS product_name,
    SUM(oi.quantity) AS total_sold,
    RANK() OVER (ORDER BY SUM(oi.quantity) DESC) AS popularity_rank
FROM products p
JOIN order_items oi ON oi."productId" = p.id
JOIN orders o ON o.id = oi."orderId"
WHERE o.status = 'COMPLETED'
GROUP BY p.id, p.name
ORDER BY popularity_rank, product_name;
```

**Пояснення:**

Запит об'єднує таблиці `products`, `order_items` та `orders`. За допомогою `SUM()` обчислюється загальна кількість проданих одиниць кожного товару. Оконна функція `RANK()` визначає місце товару в рейтингу за кількістю продажів у спадному порядку. Якщо декілька товарів мають однакову кількість продажів, вони отримують однаковий ранг. У результат потрапляють лише товари, які брали участь у завершених замовленнях.

**Приклад результату:**

| Товар | Продано одиниць | Місце в рейтингу |
|---|---:|---:|
| Cappuccino | 2 | 1 |
| Green Tea | 2 | 1 |
| Cheesecake | 1 | 3 |
| Croissant | 1 | 3 |
| Espresso | 1 | 3 |
| Latte | 1 | 3 |

## 8. Контроль залишків інгредієнтів

**Бізнес-питання:** Які інгредієнти потребують поповнення, а яких достатньо для подальшої роботи кав'ярні?

**SQL-запит:**

```sql
SELECT
    id,
    name AS ingredient,
    "stockQuantity",
    "minimumStock",
    CASE
        WHEN "stockQuantity" <= "minimumStock" THEN 'Needs replenishment'
        ELSE 'Sufficient stock'
    END AS stock_status
FROM ingredients
ORDER BY
    ("stockQuantity" <= "minimumStock") DESC,
    name;
```

**Пояснення:**

Запит перевіряє залишки інгредієнтів у таблиці `ingredients`. Конструкція `CASE` порівнює поточну кількість кожного інгредієнта з його мінімальним запасом. Якщо кількість дорівнює мінімальному значенню або є меншою за нього, встановлюється статус `Needs replenishment`. В інших випадках відображається `Sufficient stock`. Сортування спочатку показує інгредієнти, які потребують поповнення, а потім решту за назвою.

**Приклад результату:**

| ID | Інгредієнт | Поточний запас | Мінімальний запас | Статус |
|---:|---|---:|---:|---|
| 5 | Butter | 5.000 | 1.000 | Sufficient stock |
| 2 | Coffee beans | 15.000 | 3.000 | Sufficient stock |
| 1 | Cream cheese | 6.000 | 1.000 | Sufficient stock |
| 3 | Flour | 10.000 | 2.000 | Sufficient stock |
| 6 | Green tea leaves | 4.000 | 1.000 | Sufficient stock |
| 4 | Milk | 25.000 | 5.000 | Sufficient stock |

## 9. Аналіз поставок

**Бізнес-питання:** Яку загальну вартість мають поставки від кожного постачальника та скільки поставок припадає на кожен статус?

**SQL-запит:**

```sql
SELECT
    s.name AS supplier,
    d.status AS delivery_status,
    COUNT(DISTINCT d.id) AS deliveries_count,
    ROUND(SUM(di.quantity * di."unitCost"), 2) AS total_delivery_cost
FROM suppliers s
JOIN deliveries d ON d."supplierId" = s.id
JOIN delivery_items di ON di."deliveryId" = d.id
JOIN ingredients i ON i.id = di."ingredientId"
JOIN employees e ON e.id = d."employeeId"
GROUP BY s.id, s.name, d.status
ORDER BY s.name, d.status;
```

**Пояснення:**

Запит об'єднує п'ять таблиць: `suppliers`, `deliveries`, `delivery_items`, `ingredients` та `employees`. Це дозволяє пов'язати поставки з постачальниками, їхніми складовими, інгредієнтами та відповідальними працівниками. За допомогою `COUNT(DISTINCT d.id)` визначається кількість поставок, а `SUM()` обчислює їхню загальну вартість на основі кількості інгредієнтів та ціни за одиницю. `GROUP BY` групує результати за постачальниками та статусами поставок.

**Приклад результату:**

| Постачальник | Статус поставки | Кількість поставок | Загальна вартість |
|---|---|---:|---:|
| Bakery Supply | PENDING | 1 | 365.00 |
| Coffee Trade | RECEIVED | 1 | 2100.00 |
| Fresh Dairy | PENDING | 1 | 780.00 |

## Висновок

Розроблені SQL-запити охоплюють основні сценарії аналізу діяльності кав'ярні. Під час роботи використано прості вибірки з фільтрацією, об'єднання таблиць за допомогою `JOIN`, сортування та обмеження кількості результатів, агрегатні функції, групування даних, умову `HAVING`, підзапит, CTE, конструкцію `CASE` та оконну функцію `RANK()`.

Запити дозволяють отримувати інформацію про доступні товари, замовлення, продажі, клієнтів, працівників, поставки та залишки інгредієнтів. Усі наведені приклади результатів отримано під час виконання запитів у PostgreSQL на базі даних Coffee Shop Management.