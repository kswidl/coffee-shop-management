ALTER TABLE "products"
ADD CONSTRAINT "products_price_check"
CHECK ("price" > 0);

ALTER TABLE "orders"
ADD CONSTRAINT "orders_total_amount_check"
CHECK ("totalAmount" >= 0);

ALTER TABLE "order_items"
ADD CONSTRAINT "order_items_quantity_check"
CHECK ("quantity" > 0);

ALTER TABLE "order_items"
ADD CONSTRAINT "order_items_unit_price_check"
CHECK ("unitPrice" >= 0);

ALTER TABLE "ingredients"
ADD CONSTRAINT "ingredients_stock_quantity_check"
CHECK ("stockQuantity" >= 0);

ALTER TABLE "ingredients"
ADD CONSTRAINT "ingredients_minimum_stock_check"
CHECK ("minimumStock" >= 0);

ALTER TABLE "product_ingredients"
ADD CONSTRAINT "product_ingredients_quantity_check"
CHECK ("quantity" > 0);

ALTER TABLE "delivery_items"
ADD CONSTRAINT "delivery_items_quantity_check"
CHECK ("quantity" > 0);

ALTER TABLE "delivery_items"
ADD CONSTRAINT "delivery_items_unit_cost_check"
CHECK ("unitCost" >= 0);