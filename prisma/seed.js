const { PrismaClient, Prisma } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding coffee shop database...");

  await prisma.deliveryItem.deleteMany();
  await prisma.delivery.deleteMany();
  await prisma.productIngredient.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.ingredient.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.category.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.customer.deleteMany();

  // Customers
  const customers = await Promise.all([
    prisma.customer.create({
      data: { name: "Anna Kovalenko", email: "anna@example.com", phone: "+380501111111" }
    }),
    prisma.customer.create({
      data: { name: "Max Ivanenko", email: "max@example.com", phone: "+380502222222" }
    }),
    prisma.customer.create({
      data: { name: "Sofia Melnyk", email: "sofia@example.com", phone: "+380503333333" }
    }),
    prisma.customer.create({
      data: { name: "Danylo Shevchenko", email: "danylo@example.com", phone: "+380504444444" }
    }),
    prisma.customer.create({
      data: { name: "Olena Bondar", email: "olena@example.com", phone: "+380505555555" }
    })
  ]);

  // Employees
  const employees = await Promise.all([
    prisma.employee.create({
      data: { firstName: "Iryna", lastName: "Petrenko", email: "iryna@coffee.local", position: "Barista" }
    }),
    prisma.employee.create({
      data: { firstName: "Andrii", lastName: "Tkachenko", email: "andrii@coffee.local", position: "Manager" }
    }),
    prisma.employee.create({
      data: { firstName: "Maria", lastName: "Koval", email: "maria@coffee.local", position: "Barista" }
    })
  ]);

  // Categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "Coffee", description: "Hot and cold coffee drinks" } }),
    prisma.category.create({ data: { name: "Tea", description: "Tea and herbal drinks" } }),
    prisma.category.create({ data: { name: "Desserts", description: "Cakes and pastries" } })
  ]);

  // Products
  const products = await Promise.all([
    prisma.product.create({
      data: { name: "Espresso", price: new Prisma.Decimal("65.00"), categoryId: categories[0].id }
    }),
    prisma.product.create({
      data: { name: "Cappuccino", price: new Prisma.Decimal("85.00"), categoryId: categories[0].id }
    }),
    prisma.product.create({
      data: { name: "Latte", price: new Prisma.Decimal("95.00"), categoryId: categories[0].id }
    }),
    prisma.product.create({
      data: { name: "Green Tea", price: new Prisma.Decimal("60.00"), categoryId: categories[1].id }
    }),
    prisma.product.create({
      data: { name: "Cheesecake", price: new Prisma.Decimal("110.00"), categoryId: categories[2].id }
    }),
    prisma.product.create({
      data: { name: "Croissant", price: new Prisma.Decimal("75.00"), categoryId: categories[2].id }
    })
  ]);

  // Ingredients
  const ingredients = await Promise.all([
    prisma.ingredient.create({
      data: { name: "Coffee beans", unit: "kg", stockQuantity: new Prisma.Decimal("15.000"), minimumStock: new Prisma.Decimal("3.000") }
    }),
    prisma.ingredient.create({
      data: { name: "Milk", unit: "l", stockQuantity: new Prisma.Decimal("25.000"), minimumStock: new Prisma.Decimal("5.000") }
    }),
    prisma.ingredient.create({
      data: { name: "Green tea leaves", unit: "kg", stockQuantity: new Prisma.Decimal("4.000"), minimumStock: new Prisma.Decimal("1.000") }
    }),
    prisma.ingredient.create({
      data: { name: "Flour", unit: "kg", stockQuantity: new Prisma.Decimal("10.000"), minimumStock: new Prisma.Decimal("2.000") }
    }),
    prisma.ingredient.create({
      data: { name: "Cream cheese", unit: "kg", stockQuantity: new Prisma.Decimal("6.000"), minimumStock: new Prisma.Decimal("1.000") }
    }),
    prisma.ingredient.create({
      data: { name: "Butter", unit: "kg", stockQuantity: new Prisma.Decimal("5.000"), minimumStock: new Prisma.Decimal("1.000") }
    })
  ]);

  // Product recipes
  const recipes = [
    [products[0], ingredients[0], "0.018"],
    [products[1], ingredients[0], "0.018"],
    [products[1], ingredients[1], "0.150"],
    [products[2], ingredients[0], "0.018"],
    [products[2], ingredients[1], "0.200"],
    [products[3], ingredients[2], "0.005"],
    [products[4], ingredients[4], "0.120"],
    [products[4], ingredients[5], "0.030"],
    [products[5], ingredients[3], "0.100"],
    [products[5], ingredients[5], "0.025"]
  ];

  for (const [product, ingredient, quantity] of recipes) {
    await prisma.productIngredient.create({
      data: {
        productId: product.id,
        ingredientId: ingredient.id,
        quantity: new Prisma.Decimal(quantity)
      }
    });
  }

  // Orders and order items
  const orderData = [
    { customer: customers[0], employee: employees[0], items: [[products[1], 2], [products[5], 1]] },
    { customer: customers[1], employee: employees[0], items: [[products[0], 1], [products[2], 1]] },
    { customer: customers[2], employee: employees[2], items: [[products[3], 2], [products[4], 1]] },
    { customer: customers[3], employee: employees[1], items: [[products[1], 1], [products[4], 2]] },
    { customer: customers[4], employee: employees[2], items: [[products[2], 2]] }
  ];

  for (const [index, entry] of orderData.entries()) {
    const total = entry.items.reduce(
      (sum, [product, quantity]) => sum + Number(product.price) * quantity,
      0
    );

    await prisma.order.create({
      data: {
        customerId: entry.customer.id,
        employeeId: entry.employee.id,
        status: index < 3 ? "COMPLETED" : "PENDING",
        totalAmount: new Prisma.Decimal(total.toFixed(2)),
        items: {
          create: entry.items.map(([product, quantity]) => ({
            productId: product.id,
            quantity,
            unitPrice: product.price
          }))
        }
      }
    });
  }

  // Suppliers
  const suppliers = await Promise.all([
    prisma.supplier.create({
      data: { name: "Coffee Trade", email: "coffee@supplier.local", phone: "+380671111111" }
    }),
    prisma.supplier.create({
      data: { name: "Fresh Dairy", email: "dairy@supplier.local", phone: "+380672222222" }
    }),
    prisma.supplier.create({
      data: { name: "Bakery Supply", email: "bakery@supplier.local", phone: "+380673333333" }
    })
  ]);

  // Deliveries and delivery items
  const deliveryData = [
    { supplier: suppliers[0], employee: employees[1], items: [[ingredients[0], "5.000", "420.00"]] },
    { supplier: suppliers[1], employee: employees[1], items: [[ingredients[1], "10.000", "42.00"], [ingredients[4], "2.000", "180.00"]] },
    { supplier: suppliers[2], employee: employees[1], items: [[ingredients[3], "5.000", "35.00"], [ingredients[5], "2.000", "95.00"]] }
  ];

  for (const [index, entry] of deliveryData.entries()) {
    await prisma.delivery.create({
      data: {
        supplierId: entry.supplier.id,
        employeeId: entry.employee.id,
        status: index === 0 ? "RECEIVED" : "PENDING",
        deliveredAt: index === 0 ? new Date() : null,
        items: {
          create: entry.items.map(([ingredient, quantity, unitCost]) => ({
            ingredientId: ingredient.id,
            quantity: new Prisma.Decimal(quantity),
            unitCost: new Prisma.Decimal(unitCost)
          }))
        }
      }
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });