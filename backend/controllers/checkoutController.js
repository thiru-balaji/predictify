import { readUsers, writeUsers } from "../utils/fileDb.js";

export async function checkout(req, res) {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    return res.status(401).json({ message: "Login required." });
  }

  const users = await readUsers();
  const user = users.find((entry) => String(entry.id) === String(userId));

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const clearedCount = (user.cart ?? []).length;
  user.cart = [];

  user.behavior.events.push({
    action: "purchase_intent",
    timestamp: new Date().toISOString()
  });

  await writeUsers(users);

  return res.json({
    message: "Payment simulated successfully.",
    clearedCount
  });
}

