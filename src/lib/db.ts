import fs from "fs";
import path from "path";
import { hashPassword } from "./auth";
import type { Person } from "@/data/familyData";

const DB_PATH = path.join(process.cwd(), "data", "users.json");
const FAMILY_PATH = path.join(process.cwd(), "data", "family.json");

// ─── User store ────────────────────────────────────────────────────────────

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  role: "user" | "admin";
  personId?: string; // linked person node in global family tree
  familyData: Person[]; // kept for backward compat (unused after migration)
  createdAt: string;
}

export interface SafeUser {
  id: string;
  username: string;
  email: string;
  role: "user" | "admin";
  personId?: string;
  familyCount: number;
  createdAt: string;
}

function ensureDb(): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ users: [] }, null, 2));
  }
}

export function getUsers(): User[] {
  ensureDb();
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw).users ?? [];
  } catch {
    return [];
  }
}

export function saveUsers(users: User[]): void {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify({ users }, null, 2));
}

export function getUserById(id: string): User | null {
  return getUsers().find((u) => u.id === id) ?? null;
}

export function getUserByUsername(username: string): User | null {
  return (
    getUsers().find(
      (u) => u.username.toLowerCase() === username.toLowerCase(),
    ) ?? null
  );
}

export function getUserByEmail(email: string): User | null {
  return (
    getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase()) ??
    null
  );
}

export function createUser(data: {
  username: string;
  email: string;
  password: string;
  role?: "user" | "admin";
}): User {
  const users = getUsers();
  const user: User = {
    id: Date.now().toString(),
    username: data.username,
    email: data.email,
    password: data.password,
    role: data.role ?? "user",
    familyData: [],
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  return user;
}

export function updateUserPersonId(userId: string, personId: string): boolean {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return false;
  users[idx].personId = personId;
  saveUsers(users);
  return true;
}

export function updateUserFamily(
  userId: string,
  familyData: Person[],
): boolean {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return false;
  users[idx].familyData = familyData;
  saveUsers(users);
  return true;
}

export function deleteUser(id: string): boolean {
  const users = getUsers();
  const filtered = users.filter((u) => u.id !== id);
  if (filtered.length === users.length) return false;
  saveUsers(filtered);
  return true;
}

export function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    personId: user.personId,
    familyCount: getGlobalFamily().filter(
      (p) => p.userId === user.id || user.personId === p.id,
    ).length,
    createdAt: user.createdAt,
  };
}

/** Creates default admin on first run if no users exist */
export async function seedAdmin(): Promise<void> {
  const users = getUsers();
  if (users.length === 0) {
    const hashed = await hashPassword("admin123");
    createUser({
      username: "admin",
      email: "admin@familytree.local",
      password: hashed,
      role: "admin",
    });
  }
}

// ─── Global family tree ────────────────────────────────────────────────────

function ensureFamily(): void {
  const dir = path.dirname(FAMILY_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(FAMILY_PATH)) {
    fs.writeFileSync(FAMILY_PATH, JSON.stringify({ people: [] }, null, 2));
  }
}

export function getGlobalFamily(): Person[] {
  ensureFamily();
  try {
    const raw = fs.readFileSync(FAMILY_PATH, "utf-8");
    return JSON.parse(raw).people ?? [];
  } catch {
    return [];
  }
}

export function saveGlobalFamily(people: Person[]): void {
  ensureFamily();
  fs.writeFileSync(FAMILY_PATH, JSON.stringify({ people }, null, 2));
}

export function addPersonToFamily(person: Person): void {
  const people = getGlobalFamily();
  people.push(person);
  saveGlobalFamily(people);
}

export function updatePersonInFamily(updated: Person): boolean {
  const people = getGlobalFamily();
  const idx = people.findIndex((p) => p.id === updated.id);
  if (idx === -1) return false;
  people[idx] = updated;
  saveGlobalFamily(people);
  return true;
}
