import { describe, it, expect, beforeAll } from "vitest";
import { checkPasswordHash, hashPassword, makeJWT, validateJWT } from "../auth.js";
import { getBearerToken } from "../auth.js";

describe("Password Hashing", () => {
  const password1 = "correctPassword123!";
  const password2 = "anotherPassword456!";
  let hash1: string;
  let hash2: string;

  beforeAll(async () => {
    hash1 = await hashPassword(password1);
    hash2 = await hashPassword(password2);
  });

  it("should return true for the correct password", async () => {
    const result = await checkPasswordHash(password1, hash1);
    expect(result).toBe(true);
  });

  it("should return false for incorrect password", async () => {
    const result = await checkPasswordHash("wrongPassword", hash1);
    expect(result).toBe(false);
  });

  it("should return false for an invalid hash", async () => {
    const result = await checkPasswordHash(password1, "invalidhash");
    expect(result).toBe(false);
  });
});

describe("JWT Proccess", () => {
  const userId = "123Test";
  const expiresIn = 1000;
  const secret = "exampleSecret";

  let JWTresult: string;

  beforeAll(async () => {
    JWTresult = makeJWT(userId, expiresIn, secret);
  });

  it("should return valid JWT", async () => {
    const result = makeJWT(userId, expiresIn, secret);
    expect(result).toBe(JWTresult);
  });
});
