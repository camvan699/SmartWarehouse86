import type { ErrorRequestHandler, Express } from "express";

declare const require: {
  (id: "express"): typeof import("express");
  (id: "./common/middleware/error-middleware"): {
    globalErrorHandler: ErrorRequestHandler;
  };
};
declare const exports: {
  app?: Express;
};

const express = require("express");
const { globalErrorHandler } = require("./common/middleware/error-middleware");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Luôn đặt globalErrorHandler cuối cùng để bắt lỗi từ tất cả route phía trên.
app.use(globalErrorHandler);

exports.app = app;
