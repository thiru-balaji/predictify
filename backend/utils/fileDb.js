import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../../data");

const filePathFor = (fileName) => path.join(dataDir, fileName);

export async function readJsonFile(fileName, fallback = []) {
  const fullPath = filePathFor(fileName);

  try {
    const content = await fs.readFile(fullPath, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") {
      return fallback;
    }

    throw error;
  }
}

export async function writeJsonFile(fileName, data) {
  const fullPath = filePathFor(fileName);
  await fs.writeFile(fullPath, JSON.stringify(data, null, 2), "utf8");
  return data;
}

export async function readUsers() {
  return readJsonFile("users.json", []);
}

export async function writeUsers(users) {
  return writeJsonFile("users.json", users);
}

export async function readProducts() {
  return readJsonFile("products.json", []);
}

export async function sanitizeUser(user) {
  if (!user) {
    return null;
  }

  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function getUserFromHeader(req) {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    return null;
  }

  const users = await readUsers();
  return users.find((entry) => String(entry.id) === String(userId)) ?? null;
}
