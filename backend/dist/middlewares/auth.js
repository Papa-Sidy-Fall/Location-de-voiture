import jwt from "jsonwebtoken";
import { AppError } from "../utils/app-error.js";
const JWT_SECRET = process.env.JWT_SECRET ?? "development-secret-change-me";
const parseBearerToken = (authorizationHeader) => {
    if (!authorizationHeader || authorizationHeader.trim().length === 0) {
        throw new AppError("Authentication required", 401);
    }
    const [scheme, token] = authorizationHeader.split(" ");
    if (scheme?.toLowerCase() !== "bearer" || !token || token.trim().length === 0) {
        throw new AppError("Invalid authorization header format", 401);
    }
    return token;
};
const getRoleFromToken = (token) => {
    let decoded;
    try {
        decoded = jwt.verify(token, JWT_SECRET);
    }
    catch {
        throw new AppError("Invalid or expired token", 401);
    }
    if (typeof decoded !== "object" || decoded === null) {
        throw new AppError("Invalid token payload", 401);
    }
    const role = decoded.role;
    if (typeof role !== "string" || role.trim().length === 0) {
        throw new AppError("Invalid token payload", 401);
    }
    return role.trim().toLowerCase();
};
export const requireAdmin = (req, _res, next) => {
    const token = parseBearerToken(req.headers.authorization);
    const role = getRoleFromToken(token);
    if (role !== "admin") {
        throw new AppError("Admin access required", 403);
    }
    next();
};
//# sourceMappingURL=auth.js.map