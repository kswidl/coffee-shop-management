# Аналітичні SQL-запити

У цьому документі наведено SQL-запити для аналізу роботи кав'ярні. Запити дозволяють переглядати продажі, оцінювати популярність товарів, аналізувати роботу працівників і контролювати запаси інгредієнтів.

Усі запити розраховані на PostgreSQL та відповідають структурі бази даних Coffee Shop Management.

## 1. Перегляд доступних товарів

Запит повертає список товарів, які зараз доступні для замовлення, разом із назвами їхніх категорій.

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

## 2. Перегляд останніх замовлень

Запит показує останні замовлення, їхній статус, загальну суму та ім'я працівника, який їх обробляє.

```sql
SELECT
    o.id AS order_id,
    o.status,
    o."totalAmount",
    o."createdAt",
    e."firstName" || ' ' || e."lastName" AS employee
FROM orders o
JOIN employees e ON e.id = o."employeeId"
ORDER BY o."createdAt" DESC
LIMIT 10;
```

## 3. Загальна статистика замовлень

За допомогою агрегатних функцій COUNT, SUM та AVG можна отримати кількість замовлень, загальну суму та середню вартість замовлення.

```sql
SELECT
    COUNT(*) AS total_orders,
    SUM("totalAmount") AS total_revenue,
    ROUND(AVG("totalAmount"), 2) AS average_order_amount
FROM orders
WHERE status = 'COMPLETED';
```

## 4. Аналіз продажів за категоріями

Запит об'єднує чотири таблиці: categories, products, order_items та orders. Він показує кількість проданих одиниць і суму продажів для кожної категорії.

```sql
SELECT
    c.name AS category,
    SUM(oi.quantity) AS products_sold,
    SUM(oi.quantity * oi."unitPrice") AS sales_amount
FROM categories c
JOIN products p ON p."categoryId" = c.id
JOIN order_items oi ON oi."productId" = p.id
JOIN orders o ON o.id = oi."orderId"
WHERE o.status = 'COMPLETED'
GROUP BY c.id, c.name
ORDER BY sales_amount DESC;
```

## 5. Працівники з найбільшою кількістю виконаних замовлень

Запит групує замовлення за працівниками та використовує HAVING, щоб показати лише тих, хто виконав більше одного замовлення.

```sql
SELECT
    e.id,
    e."firstName" || ' ' || e."lastName" AS employee,
    COUNT(o.id) AS completed_orders,
    SUM(o."totalAmount") AS total_sales
FROM employees e
JOIN orders o ON o."employeeId" = e.id
WHERE o.status = 'COMPLETED'
GROUP BY e.id, e."firstName", e."lastName"
HAVING COUNT(o.id) > 1
ORDER BY completed_orders DESC;
```

## 6. Аналіз клієнтів за сумою покупок

За допомогою CTE визначається загальна сума завершених замовлень кожного клієнта. У результаті відображаються клієнти, сума покупок яких перевищує середню суму покупок серед усіх клієнтів із завершеними замовленнями.

```sql
WITH customer_sales AS (
    SELECT
        c.id,
        c.name,
        SUM(o."totalAmount") AS total_spent
    FROM customers c
    JOIN orders o ON o."customerId" = c.id
    WHERE o.status = 'COMPLETED'
    GROUP BY c.id, c.name
)
SELECT
    name,
    total_spent
FROM customer_sales
WHERE total_spent > (
    SELECT AVG(total_spent)
    FROM customer_sales
)
ORDER BY total_spent DESC;
```

## 7. Рейтинг популярності товарів

Оконна функція RANK() визначає місце кожного товару за кількістю проданих одиниць. Результат допомагає визначити найпопулярніші позиції меню.

```sql
SELECT
    p.name AS product,
    SUM(oi.quantity) AS total_sold,
    RANK() OVER (
        ORDER BY SUM(oi.quantity) DESC
    ) AS sales_rank
FROM products p
JOIN order_items oi ON oi."productId" = p.id
JOIN orders o ON o.id = oi."orderId"
WHERE o.status = 'COMPLETED'
GROUP BY p.id, p.name
ORDER BY sales_rank, product;
```

## 8. Контроль залишків інгредієнтів

Запит порівнює поточну кількість кожного інгредієнта з мінімальним запасом. Це дозволяє визначити продукти, які потребують поповнення.

```sql
SELECT
    name,
    "stockQuantity",
    "minimumStock",
    unit,
    CASE
        WHEN "stockQuantity" <= "minimumStock"
            THEN 'Потрібне поповнення'
        ELSE 'Запас достатній'
    END AS stock_status
FROM ingredients
ORDER BY "stockQuantity" - "minimumStock";
```

## 9. Аналіз поставок

Запит показує інформацію про поставки, постачальників, працівників та отримані інгредієнти. Також обчислюється загальна вартість кожної поставки.

```sql
SELECT
    d.id AS delivery_id,
    s.name AS supplier,
    e."firstName" || ' ' || e."lastName" AS employee,
    d.status,
    SUM(di.quantity * di."unitCost") AS delivery_cost
FROM deliveries d
JOIN suppliers s ON s.id = d."supplierId"
JOIN employees e ON e.id = d."employeeId"
JOIN delivery_items di ON di."deliveryId" = d.id
JOIN ingredients i ON i.id = di."ingredientId"
GROUP BY
    d.id,
    s.name,
    e."firstName",
    e."lastName",
    d.status
ORDER BY d."createdAt" DESC;
```

## Висновок

Розроблені SQL-запити охоплюють основні сценарії аналізу діяльності кав'ярні. Використано прості вибірки, агрегатні функції, групування даних, фільтрацію за допомогою HAVING, об'єднання кількох таблиць, підзапит, CTE та оконну функцію. Це дозволяє отримувати інформацію про продажі, клієнтів, працівників, поставки та залишки інгредієнтів.