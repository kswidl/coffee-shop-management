const request = require("supertest");
const app = require("../app");
const prisma = require("../db");

describe("Orders API", () => {
  let createdOrderId;
  let initialCoffeeStock;

  afterAll(async () => {
    if (createdOrderId) {
      await prisma.orderItem.deleteMany({
        where: { orderId: createdOrderId }
      });

      await prisma.order.delete({
        where: { id: createdOrderId }
      });
    }

    if (initialCoffeeStock !== undefined) {
      await prisma.ingredient.update({
        where: { name: "Coffee beans" },
        data: { stockQuantity: initialCoffeeStock }
      });
    }

    await prisma.$disconnect();
  });

  test("GET /api/orders should return all orders", async () => {
    const response = await request(app).get("/api/orders");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test("GET /api/orders/:id should return an order", async () => {
    const response = await request(app).get("/api/orders/1");

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(1);
    expect(response.body.items).toBeDefined();
  });

  test("POST /api/orders should create an order and decrease ingredient stock", async () => {
    const coffee = await prisma.ingredient.findUnique({
      where: { name: "Coffee beans" }
    });

    initialCoffeeStock = coffee.stockQuantity;

    const response = await request(app)
      .post("/api/orders")
      .send({
        customerId: 1,
        employeeId: 1,
        items: [{ productId: 1, quantity: 2 }]
      });

    expect(response.status).toBe(201);

    createdOrderId = response.body.id;

    expect(response.body.totalAmount).toBe("130");
    expect(response.body.items).toHaveLength(1);

    const updatedCoffee = await prisma.ingredient.findUnique({
      where: { id: coffee.id }
    });

    expect(Number(updatedCoffee.stockQuantity)).toBeCloseTo(
      Number(initialCoffeeStock) - 0.036,
      6
    );
  });

  test("POST /api/orders should reject an empty order", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({ items: [] });

    expect(response.status).toBe(400);
  });

  test("POST /api/orders should reject a missing employee ID", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        customerId: 1,
        items: [{ productId: 1, quantity: 1 }]
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Employee ID is required");
  });

  test("POST /api/orders should reject a nonexistent product", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        employeeId: 1,
        items: [{ productId: 999999, quantity: 1 }]
      });

    expect(response.status).toBe(404);
  });

  test("POST /api/orders should reject insufficient ingredient stock and rollback transaction", async () => {
    const initialOrdersCount = await prisma.order.count();

    const initialIngredients = await prisma.ingredient.findMany({
      select: {
        id: true,
        stockQuantity: true
      },
      orderBy: {
        id: "asc"
      }
    });

    const response = await request(app)
      .post("/api/orders")
      .send({
        employeeId: 1,
        items: [{ productId: 1, quantity: 1000000 }]
      });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Insufficient ingredient stock");

    const finalOrdersCount = await prisma.order.count();

    const finalIngredients = await prisma.ingredient.findMany({
      select: {
        id: true,
        stockQuantity: true
      },
      orderBy: {
        id: "asc"
      }
    });

    expect(finalOrdersCount).toBe(initialOrdersCount);
    expect(finalIngredients).toEqual(initialIngredients);
  });

  test("POST /api/orders should reject a nonexistent customer", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        customerId: 999999,
        employeeId: 1,
        items: [{ productId: 1, quantity: 1 }]
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid customer or employee ID");
  });

  test("POST /api/orders should reject a nonexistent employee", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        customerId: 1,
        employeeId: 999999,
        items: [{ productId: 1, quantity: 1 }]
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid customer or employee ID");
  });

  test("PATCH /api/orders/:id/status should update order status", async () => {
    const order = await prisma.order.findUnique({
      where: { id: createdOrderId }
    });

    const response = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .send({
        status: "IN_PROGRESS",
        expectedUpdatedAt: order.updatedAt.toISOString()
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("IN_PROGRESS");
  });

  test("PATCH /api/orders/:id/status should reject outdated data", async () => {
    const response = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .send({
        status: "COMPLETED",
        expectedUpdatedAt: "2020-01-01T00:00:00.000Z"
      });

    expect(response.status).toBe(409);
  });

  test("PATCH /api/orders/:id/status should reject an invalid status", async () => {
    const response = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .send({
        status: "UNKNOWN",
        expectedUpdatedAt: new Date().toISOString()
      });

    expect(response.status).toBe(400);
  });
});