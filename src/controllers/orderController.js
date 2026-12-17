const { Prisma, OrderStatus } = require("@prisma/client");
const prisma = require("../db");

const allowedStatuses = Object.values(OrderStatus);

async function getAllOrders(req, res, next) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { id: "desc" }
    });

    res.json(orders);
  } catch (error) {
    next(error);
  }
}

async function getOrderById(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const order = await prisma.order.findUnique({
      where: { id }
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const items = await prisma.orderItem.findMany({
      where: { orderId: id },
      include: { product: true }
    });

    res.json({ ...order, items });
  } catch (error) {
    next(error);
  }
}

async function createOrder(req, res, next) {
  try {
    const { customerId, employeeId, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: "Order must contain at least one product"
      });
    }

    if (
      customerId !== undefined &&
      (!Number.isInteger(Number(customerId)) || Number(customerId) <= 0)
    ) {
      return res.status(400).json({ error: "Invalid customer ID" });
    }

    if (
      employeeId === undefined ||
      employeeId === null ||
      employeeId === ""
    ) {
      return res.status(400).json({
        error: "Employee ID is required"
      });
    }

    if (
      !Number.isInteger(Number(employeeId)) ||
      Number(employeeId) <= 0
    ) {
      return res.status(400).json({ error: "Invalid employee ID" });
    }

    const quantities = new Map();

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          error: "Each item must have a valid product ID and positive quantity"
        });
      }

      quantities.set(
        productId,
        (quantities.get(productId) || 0) + quantity
      );
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const productIds = [...quantities.keys()];

        const products = await tx.product.findMany({
          where: { id: { in: productIds } },
          include: {
            ingredients: {
              include: { ingredient: true }
            }
          }
        });

        if (products.length !== productIds.length) {
          throw new Error("PRODUCT_NOT_FOUND");
        }

        const productMap = new Map(
          products.map((product) => [product.id, product])
        );

        let totalAmount = new Prisma.Decimal(0);
        const orderItems = [];
        const requiredIngredients = new Map();

        for (const [productId, quantity] of quantities) {
          const product = productMap.get(productId);

          if (!product.isAvailable) {
            throw new Error("PRODUCT_UNAVAILABLE");
          }

          const unitPrice = new Prisma.Decimal(product.price);

          totalAmount = totalAmount.add(
            unitPrice.mul(quantity)
          );

          orderItems.push({
            productId,
            quantity,
            unitPrice
          });

          for (const recipe of product.ingredients) {
            const ingredientId = recipe.ingredientId;
            const required = new Prisma.Decimal(recipe.quantity)
              .mul(quantity);

            const current = requiredIngredients.get(ingredientId)
              || new Prisma.Decimal(0);

            requiredIngredients.set(
              ingredientId,
              current.add(required)
            );
          }
        }

        // Check and decrease ingredient stock.
        const sortedIngredients = [...requiredIngredients.entries()]
          .sort(([idA], [idB]) => idA - idB);

        for (const [ingredientId, requiredQuantity] of sortedIngredients) {
          const update = await tx.ingredient.updateMany({
            where: {
              id: ingredientId,
              stockQuantity: { gte: requiredQuantity }
            },
            data: {
              stockQuantity: { decrement: requiredQuantity }
            }
          });

          if (update.count !== 1) {
            throw new Error("INSUFFICIENT_STOCK");
          }
        }

        const order = await tx.order.create({
          data: {
            ...(customerId !== undefined
              ? { customerId: Number(customerId) }
              : {}),
            employeeId: Number(employeeId),
            totalAmount
          }
        });

        await tx.orderItem.createMany({
          data: orderItems.map((item) => ({
            ...item,
            orderId: order.id
          }))
        });

        const savedItems = await tx.orderItem.findMany({
          where: { orderId: order.id },
          include: { product: true }
        });

        return { ...order, items: savedItems };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable
      }
    );

    res.status(201).json(result);
  } catch (error) {
    if (error.message === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({ error: "Product not found" });
    }

    if (error.message === "PRODUCT_UNAVAILABLE") {
      return res.status(409).json({ error: "Product is unavailable" });
    }

    if (error.message === "INSUFFICIENT_STOCK") {
      return res.status(409).json({
        error: "Insufficient ingredient stock"
      });
    }

    if (error.code === "P2034") {
      return res.status(409).json({
        error: "Order conflict. Please try again"
      });
    }

    if (error.code === "P2003") {
      return res.status(400).json({
        error: "Invalid customer or employee ID"
      });
    }

    next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status, expectedUpdatedAt } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid order status",
        allowedStatuses
      });
    }

    if (
      typeof expectedUpdatedAt !== "string" ||
      Number.isNaN(Date.parse(expectedUpdatedAt))
    ) {
      return res.status(400).json({
        error: "Valid expectedUpdatedAt is required"
      });
    }

    const result = await prisma.order.updateMany({
      where: {
        id,
        updatedAt: new Date(expectedUpdatedAt)
      },
      data: { status }
    });

    if (result.count === 0) {
      const existingOrder = await prisma.order.findUnique({
        where: { id }
      });

      if (!existingOrder) {
        return res.status(404).json({ error: "Order not found" });
      }

      return res.status(409).json({
        error: "Order has been modified. Please refresh and try again."
      });
    }

    const updatedOrder = await prisma.order.findUnique({
      where: { id }
    });

    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus
};