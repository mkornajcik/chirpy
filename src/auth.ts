import { hash, verify } from "argon2";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { BadRequestError, ForbiddenError, UnauthorizedError } from "./errorMiddleware.js";
import type { Request } from "express";
import { randomBytes } from "node:crypto";

type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

const issuer = "chirpy";

export async function hashPassword(password: string) {
  try {
    const hashedPassword = await hash(password);
    return hashedPassword;
  } catch (error) {
    throw new Error("Error hashing password");
  }
}

export async function checkPasswordHash(password: string, hash: string) {
  try {
    return await verify(hash, password);
  } catch (error) {
    return false;
  }
}

export function makeJWT(userID: string, expiresIn: number, secret: string): string {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + expiresIn;
  const payload: payload = {
    iss: "chirpy",
    sub: userID,
    iat: issuedAt,
    exp: expiresAt,
  };
  return jwt.sign(payload, secret, { algorithm: "HS256" });
}

export function validateJWT(tokenString: string, secret: string) {
  let decoded: payload;
  try {
    decoded = jwt.verify(tokenString, secret) as JwtPayload;
  } catch (e) {
    throw new UnauthorizedError("Invalid token");
  }

  if (decoded.iss !== issuer) {
    throw new UnauthorizedError("Invalid issuer");
  }

  if (!decoded.sub) {
    throw new UnauthorizedError("No user ID in token");
  }

  return decoded.sub;
}

export function getBearerToken(req: Request): string {
  const authorization = req.get("Authorization");

  if (!authorization) {
    throw new UnauthorizedError("Invalid authorization header");
  }
  const token = authorization.split(" ")[1];
  return token;
}

export function makeRefreshToken() {
  const token = randomBytes(256);
  const stringToken = token.toString("hex");
  return stringToken;
}

export function getAPIKey(req: Request) {
  const authorization = req.get("Authorization");

  if (!authorization) {
    throw new UnauthorizedError("Invalid authorization header");
  }

  const token = authorization.split(" ")[1];
  return token;
}
