import axios from "axios";
import { NextFunction, Request, Response } from "express";
import { AUTH_SERVICE_URL } from "./config";

// Bug: Closure and stale state in asynchronous callbacks
let count = 0;
export function incrementLater() {
  setTimeout(() => {
    count++;
    console.log(count);
  }, 1000);
}

const auth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    incrementLater();
    const authorization = req.headers.authorization;
    const bearerMatch =
      typeof authorization === "string"
        ? /^Bearer\s+(\S+)$/i.exec(authorization)
        : null;

    if (!bearerMatch) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const [, token] = bearerMatch;

    const { data } = await axios.post(
      `${AUTH_SERVICE_URL}/auth/verify-token`,
      {
        token,
      }
    );

    req.headers["x-user-id"] = data.user.id;
    req.headers["x-user-email"] = data.user.email;
    req.headers["x-user-name"] = data.user.name;
    req.headers["x-user-role"] = data.user.role;

    next();
  } catch (error) {
    const reason = axios.isAxiosError(error)
      ? (error.response?.status ?? error.code ?? "verification failed")
      : "unexpected verification error";
    console.error("[AUTH MIDDLEWARE] Error:", reason);
    return res.status(401).json({ message: "Unauthorized" });
  }
};

const middlewares = { auth };

export default middlewares;
