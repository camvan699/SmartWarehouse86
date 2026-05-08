import type { NextFunction, Request, RequestHandler, Response, Router } from "express";

declare const require: (id: string) => unknown;
declare const exports: {
  catalogRouter?: Router;
};

type CatalogServiceApi = {
  listCatalogStandards: (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => Promise<unknown>;
  importCatalogStandardsFromExcel: (
    source: string | ArrayBuffer | Uint8Array,
    actorId?: string | null,
  ) => Promise<unknown>;
  createCatalogExtension: (input: {
    standardId: string;
    name: string;
    unit: string;
    itemTypeTag: string;
    initialPrice: string | number;
    specNotes?: string | null;
    createdById: string;
  }) => Promise<unknown>;
};

type ResponseSender = <TData>(
  response: Response,
  data: TData,
  message?: string,
  statusCode?: number,
) => Response;

type RequestWithUser = Request & {
  user?: {
    id: string;
    role: string;
  };
};

type AppErrorCtor = new (message: string, statusCode: number) => Error;

const express = require("express") as typeof import("express");
const { protect } = require("../auth/auth-middleware") as {
  protect: RequestHandler;
};
const { sendSuccess } = require("../../common/response/success-response") as {
  sendSuccess: ResponseSender;
};
const AppError = require("../../common/errors/app-error") as AppErrorCtor;
const catalogService = require("./catalog.service") as CatalogServiceApi;

const catalogRouter: Router = express.Router();

const restrictTo = (...roles: string[]): RequestHandler => {
  return (request: Request, _response: Response, next: NextFunction) => {
    const user = (request as RequestWithUser).user;

    if (user === undefined || !roles.includes(user.role)) {
      return next(new AppError("Bạn không có quyền thực hiện thao tác này.", 403));
    }

    return next();
  };
};

catalogRouter.get("/standards", async (request, response, next) => {
  try {
    const page = request.query.page === undefined ? undefined : Number(request.query.page);
    const limit = request.query.limit === undefined ? undefined : Number(request.query.limit);
    const search = typeof request.query.search === "string" ? request.query.search : undefined;

    const params: {
      page?: number;
      limit?: number;
      search?: string;
    } = {};

    if (page !== undefined && Number.isFinite(page)) {
      params.page = page;
    }

    if (limit !== undefined && Number.isFinite(limit)) {
      params.limit = limit;
    }

    if (search !== undefined) {
      params.search = search;
    }

    const result = await catalogService.listCatalogStandards(params);

    return sendSuccess(response, result, "Lấy danh sách mã chuẩn thành công");
  } catch (error) {
    return next(error);
  }
});

catalogRouter.post(
  "/standards/import",
  protect,
  restrictTo("ADMIN"),
  async (request, response, next) => {
    try {
      const body = request.body as {
        filePath?: string;
      };

      if (typeof body.filePath !== "string" || body.filePath.trim().length === 0) {
        throw new AppError("filePath là bắt buộc để import Excel.", 400);
      }

      const result = await catalogService.importCatalogStandardsFromExcel(
        body.filePath,
        (request as RequestWithUser).user?.id ?? null,
      );

      return sendSuccess(response, result, "Import mã chuẩn thành công");
    } catch (error) {
      return next(error);
    }
  },
);

catalogRouter.post("/extensions", protect, restrictTo("ADMIN"), async (request, response, next) => {
  try {
    const body = request.body as {
      standardId?: string;
      name?: string;
      unit?: string;
      itemTypeTag?: string;
      initialPrice?: string | number;
      specNotes?: string | null;
    };

    const result = await catalogService.createCatalogExtension({
      standardId: body.standardId ?? "",
      name: body.name ?? "",
      unit: body.unit ?? "",
      itemTypeTag: body.itemTypeTag ?? "",
      initialPrice: body.initialPrice ?? "",
      specNotes: body.specNotes ?? null,
      createdById: (request as RequestWithUser).user?.id ?? "",
    });

    return sendSuccess(response, result, "Tạo mã mở rộng thành công", 201);
  } catch (error) {
    return next(error);
  }
});

exports.catalogRouter = catalogRouter;
