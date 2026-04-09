import { recommendationAgent } from "../agent/recommendationAgent.js";
import { buildGlobalInsights, buildPeopleAlsoBuy } from "../services/catalogInsights.js";
import { readProducts, readUsers, writeUsers } from "../utils/fileDb.js";

function cartTotals(cartItems) {
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  return {
    subtotal: Number(subtotal.toFixed(2)),
    itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0)
  };
}

export async function updateCart(req, res) {
  const userId = req.headers["x-user-id"];
  const { productId, quantity = 1, action = "add" } = req.body;

  if (!userId) {
    return res.status(401).json({ message: "Login required." });
  }

  const users = await readUsers();
  const products = await readProducts();
  const user = users.find((entry) => String(entry.id) === String(userId));
  const product = products.find((entry) => String(entry.id) === String(productId));

  if (!user || !product) {
    return res.status(404).json({ message: "User or product not found." });
  }

  const existingItem = user.cart.find((item) => item.productId === product.id);

  if (action === "remove") {
    user.cart = user.cart.filter((item) => item.productId !== product.id);
  } else if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    user.cart.push({
      productId: product.id,
      quantity: Number(quantity),
      category: product.category
    });
  }

  user.behavior.events.push({
    productId: product.id,
    category: product.category,
    action: action === "remove" ? "cart_remove" : "cart_add",
    timestamp: new Date().toISOString()
  });

  await writeUsers(users);

  const insights = buildGlobalInsights(users, products);
  const result = await recommendationAgent(user, products, user.behavior, { insights });
  const cartItems = user.cart
    .map((item) => {
      const personalizedProduct = result.catalog.find(
        (entry) => entry.id === item.productId
      );

      if (!personalizedProduct) {
        return null;
      }

      return {
        productId: personalizedProduct.id,
        name: personalizedProduct.name,
        image: personalizedProduct.image,
        category: personalizedProduct.category,
        quantity: item.quantity,
        price: personalizedProduct.price,
        originalPrice: personalizedProduct.originalPrice,
        reason: personalizedProduct.reason
      };
    })
    .filter(Boolean);

  return res.json({
    message: "Cart updated.",
    cart: cartItems,
    totals: cartTotals(cartItems),
    recommendations: result.recommendations,
    agentMessage: result.agentMessage,
    suggestions: result.recommendations
      .filter((product) => !user.cart.some((item) => item.productId === product.id))
      .filter((product) =>
        cartItems.some((item) => {
          const cartProduct = result.catalog.find((entry) => entry.id === item.productId);
          return cartProduct
            ? buildPeopleAlsoBuy(cartProduct, result.catalog, 10).some((entry) => entry.id === product.id)
            : false;
        })
      )
      .slice(0, 4)
  });
}

export async function getCart(req, res) {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    return res.status(401).json({ message: "Login required." });
  }

  const users = await readUsers();
  const products = await readProducts();
  const user = users.find((entry) => String(entry.id) === String(userId));

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const insights = buildGlobalInsights(users, products);
  const result = await recommendationAgent(user, products, user.behavior, { insights });
  const cart = user.cart
    .map((item) => {
      const product = result.catalog.find((entry) => entry.id === item.productId);
      if (!product) {
        return null;
      }

      return {
        productId: product.id,
        name: product.name,
        image: product.image,
        category: product.category,
        quantity: item.quantity,
        price: product.price,
        originalPrice: product.originalPrice,
        reason: product.reason
      };
    })
    .filter(Boolean);

  return res.json({
    cart,
    totals: cartTotals(cart),
    suggestions: result.recommendations
      .filter((product) => !user.cart.some((item) => item.productId === product.id))
      .slice(0, 4)
  });
}
