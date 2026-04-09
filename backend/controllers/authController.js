import { readUsers, sanitizeUser, writeUsers } from "../utils/fileDb.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

const isBcryptHash = (hash) => typeof hash === "string" && hash.startsWith("$2");

async function verifyPassword(password, passwordHash) {
  if (!passwordHash) {
    return false;
  }

  // Migration support: older users used sha256; if it matches, upgrade to bcrypt.
  if (!isBcryptHash(passwordHash)) {
    return sha256(password) === passwordHash;
  }

  return bcrypt.compare(password, passwordHash);
}

export async function signup(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const users = await readUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = users.find((user) => user.email === normalizedEmail);

  if (existingUser) {
    return res.status(409).json({ message: "An account with that email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const nextUser = {
    id: Date.now(),
    name: normalizedEmail.split("@")[0] || "Shopper",
    email: normalizedEmail,
    passwordHash,
    budget: {
      min: 0,
      max: 0
    },
    preferences: {
      categories: [],
      tags: []
    },
    cart: [],
    behavior: {
      events: []
    },
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString()
  };

  users.push(nextUser);
  await writeUsers(users);

  return res.status(201).json({
    message: "Signup successful.",
    user: await sanitizeUser(nextUser)
  });
}

export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const users = await readUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find((entry) => entry.email === normalizedEmail);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Wrong password." });
  }

  // Upgrade sha256 users to bcrypt after first successful login.
  if (!isBcryptHash(user.passwordHash)) {
    user.passwordHash = await bcrypt.hash(password, 10);
  }

  user.lastLoginAt = new Date().toISOString();
  user.behavior.events.push({
    action: "login",
    timestamp: new Date().toISOString()
  });

  await writeUsers(users);

  return res.json({
    message: "Login successful.",
    user: await sanitizeUser(user)
  });
}
