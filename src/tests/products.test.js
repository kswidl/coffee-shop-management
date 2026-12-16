const request = require("supertest");
const app = require("../app");
const prisma = require("../db");

describe("Products API", () => {
  let createdProductId;

  afterAll(async () => {
    if (createdProductId) {
      await prisma.product.delete({
        where: { id: createdProductId }
      });
    }

    await prisma.$disconnect();
  });

  test("GET /api/products should return all products", async () => {
    const response = await request(app).get("/api/products");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test("GET /api/products/:id should return a product", async () => {
    const response = await request(app).get("/api/products/1");

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Espresso");
    expect(response.body.category).toBeDefined();
  });

  test("GET /api/products/:id should return 404 for missing product", async () => {
    const response = await request(app).get("/api/products/999999");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Product not found");
  });

  test("POST /api/products should create a product", async () => {
    const response = await request(app)
      .post("/api/products")
      .send({
        name: "Test Coffee",
        description: "Product created during integration testing",
        price: 70,
        categoryId: 1,
        isAvailable: true
      });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Test Coffee");

    createdProductId = response.body.id;
  });

  test("POST /api/products should reject invalid price", async () => {
    const response = await request(app)
      .post("/api/products")
      .send({
        name: "Invalid Coffee",
        price: -10,
        categoryId: 1
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Price must be greater than zero");
  });

  test("PUT /api/products/:id should update a product", async () => {
    const response = await request(app)
      .put(`/api/products/${createdProductId}`)
      .send({
        price: 80
      });

    expect(response.status).toBe(200);
    expect(response.body.price).toBe("80");
  });

  test("DELETE /api/products/:id should reject deletion of a product used in orders", async () => {
    const response = await request(app).delete("/api/products/1");

    expect(response.status).toBe(409);
    expect(response.body.error).toBe(
      "Cannot delete product because it is used in orders or recipes"
    );
  });
});