const request = require("supertest");
const app = require("../app");
const prisma = require("../db");

describe("Products API", () => {
  let createdProductId;

  afterAll(async () => {
    if (createdProductId) {
      await prisma.product.delete({
        where: { id: createdProductId }
      }).catch(() => {});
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

  test("GET /api/products/:id should reject an invalid ID", async () => {
    const response = await request(app).get("/api/products/abc");

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid product ID");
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

  test("POST /api/products should reject a missing name", async () => {
    const response = await request(app)
      .post("/api/products")
      .send({
        price: 70,
        categoryId: 1
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Product name is required");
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

  test("POST /api/products should reject an invalid category ID", async () => {
    const response = await request(app)
      .post("/api/products")
      .send({
        name: "Invalid Category Coffee",
        price: 70,
        categoryId: 999999
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid category ID");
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

  test("PUT /api/products/:id should reject an empty update", async () => {
    const response = await request(app)
      .put(`/api/products/${createdProductId}`)
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("No fields provided for update");
  });

  test("PUT /api/products/:id should reject an invalid category ID", async () => {
    const response = await request(app)
      .put(`/api/products/${createdProductId}`)
      .send({
        categoryId: 999999
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid category ID");
  });

  test("PUT /api/products/:id should reject a nonexistent category", async () => {
    const response = await request(app)
      .put(`/api/products/${createdProductId}`)
      .send({
        categoryId: 999999
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid category ID");
  });

  test("PUT /api/products/:id should reject an invalid isAvailable value", async () => {
    const response = await request(app)
      .put(`/api/products/${createdProductId}`)
      .send({
        isAvailable: "yes"
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("isAvailable must be a boolean");
  });

  test("PUT /api/products/:id should return 404 for missing product", async () => {
    const response = await request(app)
      .put("/api/products/999999")
      .send({
        price: 80
      });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Product not found");
  });

  test("DELETE /api/products/:id should reject an invalid ID", async () => {
    const response = await request(app).delete("/api/products/abc");

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid product ID");
  });

  test("DELETE /api/products/:id should reject deletion of a product used in orders", async () => {
    const response = await request(app).delete("/api/products/1");

    expect(response.status).toBe(409);
    expect(response.body.error).toBe(
      "Cannot delete product because it is used in orders or recipes"
    );
  });

  test("DELETE /api/products/:id should return 404 for missing product", async () => {
    const response = await request(app).delete("/api/products/999999");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Product not found");
  });

  test("DELETE /api/products/:id should delete an unused product", async () => {
    const response = await request(app)
      .delete(`/api/products/${createdProductId}`);

    expect(response.status).toBe(204);

    const deletedProduct = await prisma.product.findUnique({
      where: { id: createdProductId }
    });

    expect(deletedProduct).toBeNull();

    createdProductId = null;
  });
});