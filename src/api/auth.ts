import type { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { config } from "../config.js";
import { UnauthorizedError } from "../errorMiddleware.js";
import { getBearerToken, makeJWT } from "../auth.js";
import { revokeRefreshToken, getUserFromRefreshToken } from "../db/queries/refresh.js";

export async function handlerRefreshToken(req: Request, res: Response) {
  const token = getBearerToken(req);

  const user = await getUserFromRefreshToken(token);
  if (!user) throw new UnauthorizedError("Invalid token");
  const JWT = makeJWT(user.user.id, config.jwt.defaultDuration, config.jwt.JWTSecret);

  respondWithJSON(res, 200, { token: JWT });
}

export async function handlerRevokeToken(req: Request, res: Response) {
  const token = getBearerToken(req);

  await revokeRefreshToken(token);

  res.status(204).send();
}
