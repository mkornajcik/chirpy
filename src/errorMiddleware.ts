import type { Request, Response, NextFunction } from "express";
import { respondWithError } from "./api/json.js";

export class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error(err.message);

  if (err instanceof BadRequestError) {
    let statusCode = 400;
    respondWithError(res, statusCode, err.message);
  } else if (err instanceof UnauthorizedError) {
    let statusCode = 401;
    respondWithError(res, statusCode, err.message);
  } else if (err instanceof ForbiddenError) {
    let statusCode = 403;
    respondWithError(res, statusCode, err.message);
  } else if (err instanceof NotFoundError) {
    let statusCode = 404;
    respondWithError(res, statusCode, err.message);
  } else {
    let statusCode = 500;
    let message = "Something went wrong on our end";
    respondWithError(res, statusCode, message);
  }
}
