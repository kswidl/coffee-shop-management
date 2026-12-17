const prisma = require("../db");

async function getAllProducts(req, res, next) {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true
      },
      orderBy: {
        id: "asc"
      }
    });

    res.json(products);
  } catch (error) {
    next(error);
  }
}

async function getProductById(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        ingredients: {
          include: {
            ingredient: true
          }
        }
      }
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const { name, description, price, categoryId, isAvailable } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Product name is required" });
    }

    const parsedPrice = Number(price);
    const parsedCategoryId = Number(categoryId);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ error: "Price must be greater than zero" });
    }

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      return res.status(400).json({ error: "Valid category ID is required" });
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description || null,
        price: parsedPrice,
        categoryId: parsedCategoryId,
        ...(typeof isAvailable === "boolean" ? { isAvailable } : {})
      },
      include: {
        category: true
      }
    });

    res.status(201).json(product);
  } catch (error) {
    if (error.code === "P2003") {
      return res.status(400).json({ error: "Invalid category ID" });
    }

    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const { name, description, price, categoryId, isAvailable } = req.body;
    const data = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ error: "Product name cannot be empty" });
      }

      data.name = name.trim();
    }

    if (description !== undefined) {
      data.description = description;
    }

    if (price !== undefined) {
      const parsedPrice = Number(price);

      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        return res.status(400).json({ error: "Price must be greater than zero" });
      }

      data.price = parsedPrice;
    }

    if (categoryId !== undefined) {
      const parsedCategoryId = Number(categoryId);

      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
        return res.status(400).json({ error: "Invalid category ID" });
      }

      data.categoryId = parsedCategoryId;
    }

    if (isAvailable !== undefined) {
      if (typeof isAvailable !== "boolean") {
        return res.status(400).json({ error: "isAvailable must be a boolean" });
      }

      data.isAvailable = isAvailable;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: "No fields provided for update" });
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: {
        category: true
      }
    });

    res.json(product);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Product not found" });
    }

    if (error.code === "P2003") {
      return res.status(400).json({ error: "Invalid category ID" });
    }

    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const result = await prisma.$transaction(async (tx) => {
      const orderItem = await tx.orderItem.findFirst({
        where: { productId: id },
        select: { id: true }
      });

      const recipe = await tx.productIngredient.findFirst({
        where: { productId: id },
        select: { id: true }
      });

      if (orderItem || recipe) {
        return { blocked: true };
      }

      await tx.product.delete({
        where: { id }
      });

      return { blocked: false };
    });

    if (result.blocked) {
      return res.status(409).json({
        error: "Cannot delete product because it is used in orders or recipes"
      });
    }

    res.status(204).send();
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Product not found" });
    }

    next(error);
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};