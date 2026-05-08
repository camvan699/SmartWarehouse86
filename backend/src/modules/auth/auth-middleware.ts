import type { PrismaClient } from "@prisma/client";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { JwtPayload } from "jsonwebtoken";

declare const require: {
  (id: "jsonwebtoken"): typeof import("jsonwebtoken");
  (id: "../../common/errors/app-error"): typeof import("../../common/errors/app-error");
  (id: "../../config/database"): {
    prisma: PrismaClient;
  };
};
declare const exports: {
  protect?: RequestHandler;
};
declare const process: {
  env: {
    JWT_ACCESS_SECRET?: string;
    JWT_SECRET?: string;
  };
};

const jwt = require("jsonwebtoken");
const AppError = require("../../common/errors/app-error");
const { prisma } = require("../../config/database");

type AuthenticatedUser = {
  id: string;
  username: string;
  fullName: string;
  role: string;
};

type RequestWithUser = Request & {
  user?: AuthenticatedUser;
};

const getAccessSecret = (): string => {
  const secret = process.env.JWT_ACCESS_SECRET ?? process.env.JWT_SECRET;

  if (secret === undefined || secret.length === 0) {
    throw new AppError("Thiếu cấu hình JWT access secret.", 500);
  }

  return secret;
};

const getBearerToken = (request: Request): string => {
  const authorization = request.header("authorization");

  if (authorization === undefined || !authorization.startsWith("Bearer ")) {
    throw new AppError("Bạn cần đăng nhập để truy cập tài nguyên này.", 401);
  }

  return authorization.slice("Bearer ".length).trim();
};

const isJwtPayload = (payload: string | JwtPayload): payload is JwtPayload =>
  typeof payload !== "string";

const getUserIdFromPayload = (payload: string | JwtPayload): string => {
  if (!isJwtPayload(payload) || typeof payload.sub !== "string") {
    throw new AppError("Token không hợp lệ.", 401);
  }

  return payload.sub;
};

const verifyAccessToken = (token: string): string => {
  try {
    const payload = jwt.verify(token, getAccessSecret());

    return getUserIdFromPayload(payload);
  } catch {
    throw new AppError("Token không hợp lệ hoặc đã hết hạn.", 401);
  }
};

const protect: RequestHandler = async (
  request: Request,
  _response: Response,
  next: NextFunction,
) => {
  const token = getBearerToken(request);
  const userId = verifyAccessToken(token);

  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      isActive: true,
    },
    select: {
      id: true,
      username: true,
      fullName: true,
      role: true,
    },
  });

  if (user === null) {
    throw new AppError("Người dùng không tồn tại hoặc đã bị vô hiệu hóa.", 401);
  }

  (request as RequestWithUser).user = user;

  next();
};

exports.protect = protect;
