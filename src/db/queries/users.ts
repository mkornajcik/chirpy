import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewUser, users } from "../schema.js";

export async function createUser(user: NewUser) {
  const [result] = await db.insert(users).values(user).onConflictDoNothing().returning();
  return result;
}

export async function deleteUsers() {
  const [result] = await db.delete(users).returning();
  return result;
}

export async function loginUser(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user;
}

export async function updateUser(password: string, email: string, userId: string) {
  const [result] = await db
    .update(users)
    .set({ hashedPassword: password, email: email })
    .where(eq(users.id, userId))
    .returning();
  return result;
}

export async function upgradeUserSubscription(userId: string) {
  const [result] = await db.update(users).set({ isChirpyRed: true }).where(eq(users.id, userId)).returning();
  return result;
}
