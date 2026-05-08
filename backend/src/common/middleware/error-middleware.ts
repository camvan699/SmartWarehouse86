import type { ErrorRequestHandler } from "express";

declare const require: (id: "../errors/app-error") => typeof import("../errors/app-error");
declare const exports: {
  globalErrorHandler?: ErrorRequestHandler;
};

const AppError = require("../errors/app-error");

type ErrorPayload = {
  success: false;
  error: {
    code: number;
    message: string;
  };
};

type PrismaErrorLike = {
  code: string;
  meta?: unknown;
};

const buildErrorPayload = (statusCode: number, message: string): ErrorPayload => ({
  success: false,
  error: {
    code: statusCode,
    message,
  },
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isPrismaError = (error: unknown): error is PrismaErrorLike =>
  isRecord(error) && typeof error.code === "string" && error.code.startsWith("P");

const mapPrismaError = (error: PrismaErrorLike): InstanceType<typeof AppError> => {
  if (error.code === "P2002") {
    return new AppError("Dữ liệu đã tồn tại, vui lòng kiểm tra lại trường bị trùng.", 409);
  }

  return new AppError("Lỗi dữ liệu, vui lòng kiểm tra lại yêu cầu.", 400);
};

const normalizeError = (error: unknown): InstanceType<typeof AppError> => {
  if (error instanceof AppError) {
    return error;
  }

  if (isPrismaError(error)) {
    return mapPrismaError(error);
  }

  return new AppError("Đã xảy ra lỗi hệ thống.", 500);
};

const globalErrorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const appError = normalizeError(error);

  // Chuẩn hóa mọi lỗi về cùng định dạng response của backend.
  response
    .status(appError.statusCode)
    .json(buildErrorPayload(appError.statusCode, appError.message));
};

exports.globalErrorHandler = globalErrorHandler;
