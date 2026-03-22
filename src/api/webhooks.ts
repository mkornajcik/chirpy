import { upgradeUserSubscription } from "../db/queries/users.js";
import type { Request, Response } from "express";
import { config } from "../config.js";
import { UnauthorizedError, NotFoundError } from "../errorMiddleware.js";
import { getAPIKey } from "../auth.js";

export async function handlerWebhook(req: Request, res: Response) {
  type parameters = {
    event: string;
    data: {
      userId: string;
    };
  };

  const APIKey = getAPIKey(req);

  if (APIKey !== config.api.polkaApiKey) throw new UnauthorizedError("Not authorized");

  const params: parameters = req.body;

  if (params.event !== "user.upgraded") return res.status(204).send();

  const upgradedUser = await upgradeUserSubscription(params.data.userId);

  if (!upgradedUser) throw new NotFoundError("User not found");

  res.status(204).send();
}
