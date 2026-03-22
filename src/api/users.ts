import { createUser, deleteUsers, loginUser, updateUser } from "../db/queries/users.js";
import type { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { config } from "../config.js";
import { ForbiddenError, BadRequestError, UnauthorizedError } from "../errorMiddleware.js";
import { checkPasswordHash, getBearerToken, hashPassword, makeJWT, makeRefreshToken, validateJWT } from "../auth.js";
import { NewUser } from "../db/schema.js";
import { saveRefreshToken } from "../db/queries/refresh.js";

export type UserInfo = Omit<NewUser, "hashedPassword">;

export async function handlerCreateUser(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email) {
    throw new BadRequestError("Missing email");
  }

  if (!password) {
    throw new BadRequestError("Missing password");
  }

  try {
    const hashedPassword = await hashPassword(password);
    const createdUser = await createUser({ email, hashedPassword });
    respondWithJSON(res, 201, {
      id: createdUser.id,
      email: createdUser.email,
      createdAt: createdUser.createdAt,
      updatedAt: createdUser.updatedAt,
      isChirpyRed: createdUser.isChirpyRed,
    } satisfies UserInfo);
  } catch (error) {
    throw new Error("Error creating user");
  }
}

export async function handlerLoginUser(req: Request, res: Response) {
  type parameters = {
    password: string;
    email: string;
  };

  const params: parameters = req.body;

  if (!params.email) {
    throw new BadRequestError("Missing email");
  }

  if (!params.password) {
    throw new BadRequestError("Missing password");
  }

  try {
    const user = await loginUser(params.email);
    const isCorrect = await checkPasswordHash(params.password, user.hashedPassword);
    if (!isCorrect || !user) {
      throw new UnauthorizedError("Incorrect email or password");
    }

    const accessToken = makeJWT(user.id, config.jwt.defaultDuration, config.jwt.JWTSecret);
    const refreshToken = makeRefreshToken();
    const refreshTokenExpire = new Date();
    refreshTokenExpire.setDate(refreshTokenExpire.getDate() + 60);

    await saveRefreshToken(refreshToken, user.id, refreshTokenExpire);

    respondWithJSON(res, 200, {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      token: accessToken,
      refreshToken: refreshToken,
      isChirpyRed: user.isChirpyRed,
    });
  } catch (error) {
    throw error;
  }
}

export async function handlerDeleteUsers(req: Request, res: Response) {
  if (config.api.platform !== "dev") {
    throw new ForbiddenError("Reset is only allowed in dev environment");
  }

  try {
    const user = await deleteUsers();
    respondWithJSON(res, 200, {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      isChirpyRed: user.isChirpyRed,
    } satisfies UserInfo);
  } catch (err) {
    throw new Error("Error deleting users");
  }
}

export async function handlerUpdateUser(req: Request, res: Response) {
  type parameters = {
    password: string;
    email: string;
  };

  const params: parameters = req.body;

  const token = getBearerToken(req);

  if (!params.password && !params.email) {
    throw new UnauthorizedError("Expected password or email");
  }

  const hashedPassword = await hashPassword(params.password);
  const user = validateJWT(token, config.jwt.JWTSecret);

  if (!user) throw new UnauthorizedError("Invalid token");

  const updatedUser = await updateUser(hashedPassword, params.email, user);

  respondWithJSON(res, 200, {
    id: updatedUser.id,
    createdAt: updatedUser.createdAt,
    updatedAt: updatedUser.updatedAt,
    email: updatedUser.email,
    isChirpyRed: updatedUser.isChirpyRed,
  } satisfies UserInfo);
}
