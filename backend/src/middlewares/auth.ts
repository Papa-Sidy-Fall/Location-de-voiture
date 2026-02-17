import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/app-error.js";

interface TokenPayload {
  role?: unknown;
}

const JWT_SECRET = process.env.JWT_SECRET ?? "development-secret-change-me";

const parseBearerToken = (authorizationHeader: string | undefined): string => {
  if (!authorizationHeader || authorizationHeader.trim().length === 0) {
    throw new AppError("Authentication required", 401);
  }

  const [scheme, token] = authorizationHeader.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token || token.trim().length === 0) {
    throw new AppError("Invalid authorization header format", 401);
  }

  return token;
};

const getRoleFromToken = (token: string): string => {
  let decoded: string | jwt.JwtPayload;

  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  if (typeof decoded !== "object" || decoded === null) {
    throw new AppError("Invalid token payload", 401);
  }

  const role = (decoded as TokenPayload).role;

  if (typeof role !== "string" || role.trim().length === 0) {
    throw new AppError("Invalid token payload", 401);
  }

  return role.trim().toLowerCase();
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  const token = parseBearerToken(req.headers.authorization);
  const role = getRoleFromToken(token);

  if (role !== "admin") {
    throw new AppError("Admin access required", 403);
  }

  next();
};
