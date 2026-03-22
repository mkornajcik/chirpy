import type { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { createChirp, deleteChirp, getAllChirps, getChirp, getChirpsByAuthor } from "../db/queries/chirps.js";
import { BadRequestError, ForbiddenError, NotFoundError, UnauthorizedError } from "../errorMiddleware.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";

export async function handlerGetAllChirps(req: Request, res: Response) {
  let authorId = "";
  let authorIdQuery = req.query.authorId;
  if (typeof authorIdQuery === "string") {
    authorId = authorIdQuery;
  }

  let sort = "asc";
  let sortQuery = req.query.sort;
  if (typeof sortQuery === "string") {
    sort = sortQuery;
  }

  const chirps = authorId ? await getChirpsByAuthor(authorId) : await getAllChirps();

  if (sort === "desc") {
    chirps.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } else {
    chirps.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  respondWithJSON(res, 200, chirps);
}

export async function handlerGetChirp(req: Request, res: Response) {
  const chirpId = req.params.chirpId;

  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }

  const chirp = await getChirp(chirpId);
  if (!chirp) {
    throw new NotFoundError(`Chirp with chirpId: ${chirpId} not found`);
  }

  respondWithJSON(res, 200, chirp);
}

export async function handlerChirpsCreate(req: Request, res: Response) {
  type parameters = {
    body: string;
  };

  const token = getBearerToken(req);
  const userId = validateJWT(token, config.jwt.JWTSecret);

  const params: parameters = req.body;

  const cleaned = validateChirp(params.body);
  const chirp = await createChirp({ body: cleaned, userId: userId });

  respondWithJSON(res, 201, chirp);
}

export async function handlerDeleteChirp(req: Request, res: Response) {
  const chirpId = req.params.chirpId;

  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }

  const token = getBearerToken(req);
  const user = validateJWT(token, config.jwt.JWTSecret);

  if (!user) throw new UnauthorizedError("Invalid token");

  const chirp = await getChirp(chirpId);

  if (chirp.userId !== user) throw new ForbiddenError("Not authorized");

  const deletedChirp = await deleteChirp(chirpId);

  if (!deletedChirp) throw new NotFoundError("Chirp not found");

  res.status(204).send();
}

function validateChirp(body: string) {
  const maxChirpLength = 140;
  if (body.length > maxChirpLength) {
    throw new BadRequestError(`Chirp is too long. Max length is ${maxChirpLength}`);
  }

  const badWords = ["kerfuffle", "sharbert", "fornax"];
  return getCleanedBody(body, badWords);
}

function getCleanedBody(body: string, badWords: string[]) {
  const words = body.split(" ");

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const loweredWord = word.toLowerCase();
    if (badWords.includes(loweredWord)) {
      words[i] = "****";
    }
  }

  const cleaned = words.join(" ");
  return cleaned;
}
