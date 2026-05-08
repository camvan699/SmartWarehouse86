import type { PrismaClient, User } from "@prisma/client";

declare const require: {
  (id: "bcrypt"): typeof import("bcrypt");
  (id: "jsonwebtoken"): typeof import("jsonwebtoken");
  (id: "../../common/errors/app-error"): typeof import("../../common/errors/app-error");
  (id: "../../config/database"): {
    prisma: PrismaClient;
  };
};
declare const exports: {
  login?: typeof login;
};
declare const process: {
  env: {
    JWT_ACCESS_SECRET?: string;
    JWT_REFRESH_SECRET?: string;
    JWT_SECRET?: string;
  };
};

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const AppError = require("../../common/errors/app-error");
const { prisma } = require("../../config/database");

type LoginInput = {
  username: string;
  password: string;
};

type AuthUser = {
  id: string;
  username: string;
  fullName: string;
  role: string;
};

type LoginResult = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
};

const buildAuthUser = (user: User): AuthUser => ({
  id: user.id,
  username: user.username,
  fullName: user.fullName,
  role: user.role,
});

const getAccessSecret = (): string => {
  const secret = process.env.JWT_ACCESS_SECRET ?? process.env.JWT_SECRET;

  if (secret === undefined || secret.length === 0) {
    throw new AppError("Thiếu cấu hình JWT access secret.", 500);
  }

  return secret;
};

const getRefreshSecret = (): string => {
  const secret = process.env.JWT_REFRESH_SECRET ?? process.env.JWT_SECRET;

  if (secret === undefined || secret.length === 0) {
    throw new AppError("Thiếu cấu hình JWT refresh secret.", 500);
  }

  return secret;
};

const createAccessToken = (user: AuthUser): string =>
  jwt.sign(
    {
      sub: user.id,
      username: user.username,
      role: user.role,
      tokenType: "access",
    },
    getAccessSecret(),
    { expiresIn: "8h" },
  );

const createRefreshToken = (user: AuthUser): string =>
  jwt.sign(
    {
      sub: user.id,
      tokenType: "refresh",
    },
    getRefreshSecret(),
    { expiresIn: "7d" },
  );

const login = async ({ username, password }: LoginInput): Promise<LoginResult> => {
  const user = await prisma.user.findUnique({
    where: {
      username,
    },
  });

  if (user === null || !user.isActive) {
    throw new AppError("Tên đăng nhập hoặc mật khẩu không đúng.", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError("Tên đăng nhập hoặc mật khẩu không đúng.", 401);
  }

  const authUser = buildAuthUser(user);

  return {
    user: authUser,
    accessToken: createAccessToken(authUser),
    refreshToken: createRefreshToken(authUser),
  };
};

exports.login = login;
