import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { PrismaClient as PrismaClientType } from "@prisma/client";

declare const require: {
  (id: "../../config/database"): {
    prisma: PrismaClientType;
  };
};
declare const exports: {
  auditLogger?: RequestHandler;
};

const { prisma } = require("../../config/database");

type AuditMetadata = {
  actionType?: string;
  entityType?: string;
  entityId?: string;
  oldValue?: unknown;
  newValue?: unknown;
};

type AuditData = {
  actorId: string | null;
  actionType: string;
  entityType: string;
  entityId: string | null;
  oldValueJson: string | null;
  newValueJson: string | null;
  requestId: string | null;
};

const auditedMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const stringifyJson = (value: unknown): string | null => {
  if (value === undefined) {
    return null;
  }

  return JSON.stringify(value);
};

const getActorId = (request: Request): string | null => {
  const user = isRecord(request) ? request.user : undefined;

  if (!isRecord(user) || typeof user.id !== "string") {
    return null;
  }

  return user.id;
};

const getRequestId = (request: Request): string | null => {
  const requestId = request.header("x-request-id");

  return requestId ?? null;
};

const getEntityId = (request: Request, metadata: AuditMetadata): string | null => {
  if (metadata.entityId !== undefined) {
    return metadata.entityId;
  }

  if (typeof request.params.id === "string") {
    return request.params.id;
  }

  return null;
};

const getAuditMetadata = (response: Response): AuditMetadata => {
  const locals = response.locals as Record<string, unknown>;

  if (!isRecord(locals.audit)) {
    return {};
  }

  const metadata: AuditMetadata = {};

  if (typeof locals.audit.actionType === "string") {
    metadata.actionType = locals.audit.actionType;
  }

  if (typeof locals.audit.entityType === "string") {
    metadata.entityType = locals.audit.entityType;
  }

  if (typeof locals.audit.entityId === "string") {
    metadata.entityId = locals.audit.entityId;
  }

  if ("oldValue" in locals.audit) {
    metadata.oldValue = locals.audit.oldValue;
  }

  if ("newValue" in locals.audit) {
    metadata.newValue = locals.audit.newValue;
  }

  return metadata;
};

const buildActionType = (request: Request, metadata: AuditMetadata): string => {
  if (metadata.actionType !== undefined) {
    return metadata.actionType;
  }

  return `${request.method}_${request.path}`.toUpperCase();
};

const buildEntityType = (request: Request, metadata: AuditMetadata): string => {
  if (metadata.entityType !== undefined) {
    return metadata.entityType;
  }

  const firstPathSegment = request.path.split("/").filter(Boolean)[0];

  return firstPathSegment?.toUpperCase() ?? "UNKNOWN";
};

const buildAuditData = (request: Request, response: Response): AuditData => {
  const metadata = getAuditMetadata(response);

  return {
    actorId: getActorId(request),
    actionType: buildActionType(request, metadata),
    entityType: buildEntityType(request, metadata),
    entityId: getEntityId(request, metadata),
    oldValueJson: stringifyJson(metadata.oldValue),
    newValueJson: stringifyJson(metadata.newValue ?? request.body),
    requestId: getRequestId(request),
  };
};

const shouldAudit = (request: Request, response: Response): boolean =>
  auditedMethods.has(request.method) && response.statusCode < 500;

const writeAuditLog = async (auditData: AuditData): Promise<void> => {
  await prisma.$transaction([
    prisma.auditLog.create({
      data: auditData,
    }),
  ]);
};

const auditLogger: RequestHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  response.on("finish", () => {
    if (!shouldAudit(request, response)) {
      return;
    }

    const auditData = buildAuditData(request, response);

    void writeAuditLog(auditData).catch(() => {
      // Không ném lỗi audit sau khi response đã hoàn tất để tránh ảnh hưởng luồng chính.
    });
  });

  next();
};

exports.auditLogger = auditLogger;
