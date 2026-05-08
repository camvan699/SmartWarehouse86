import type { Prisma, PrismaClient } from "@prisma/client";

declare const require: {
  (id: "exceljs"): typeof import("exceljs");
  (id: "../../common/errors/app-error"): typeof import("../../common/errors/app-error");
  (id: "../../config/database"): {
    prisma: PrismaClient;
  };
};
declare const exports: {
  listCatalogStandards?: typeof listCatalogStandards;
  importCatalogStandardsFromExcel?: typeof importCatalogStandardsFromExcel;
  createCatalogExtension?: typeof createCatalogExtension;
  softDeleteCatalogExtension?: typeof softDeleteCatalogExtension;
};

const ExcelJS = require("exceljs");
const AppError = require("../../common/errors/app-error");
const { prisma } = require("../../config/database");

type CatalogStandardListItem = {
  id: string;
  code: string;
  name: string;
  unit: string | null;
  level: number | null;
  parentId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type PaginationParams = {
  page?: number;
  limit?: number;
  search?: string;
};

type PaginatedCatalogStandardResult = {
  items: CatalogStandardListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type ImportCatalogStandardRow = {
  code: string;
  name: string;
  unit: string | null;
  level: number | null;
  parentId: string | null;
  isActive: boolean;
};

type ImportCatalogStandardResult = {
  insertedCount: number;
  skippedCount: number;
  insertedCodes: string[];
  skippedCodes: string[];
};

type CreateCatalogExtensionInput = {
  standardId: string;
  name: string;
  unit: string;
  itemTypeTag: string;
  initialPrice: string | number;
  specNotes?: string | null;
  createdById: string;
};

type CatalogExtensionResult = {
  id: string;
  standardId: string;
  extensionSlug: string;
  fullCode: string;
  name: string;
  unit: string;
  itemTypeTag: string;
  specNotes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type ExcelWorkbook = InstanceType<typeof ExcelJS.Workbook>;
type TransactionClient = Prisma.TransactionClient;

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const EXTENSION_SLUG_WIDTH = 3;

const normalizeString = (value: unknown): string => {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
};

const normalizeNullableString = (value: unknown): string | null => {
  const normalized = normalizeString(value);

  return normalized.length > 0 ? normalized : null;
};

const normalizeBoolean = (value: unknown): boolean => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return normalized === "true" || normalized === "1" || normalized === "yes";
  }

  if (typeof value === "number") {
    return value !== 0;
  }

  return true;
};

const normalizeLevel = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = typeof value === "number" ? value : Number(value);

  if (!Number.isInteger(parsed)) {
    throw new AppError("Cột level phải là số nguyên hợp lệ.", 400);
  }

  return parsed;
};

const validateCode = (code: string): void => {
  if (code.length === 0) {
    throw new AppError("Mã chuẩn không được để trống.", 400);
  }
};

const normalizePrice = (value: string | number): string => {
  const price = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(price) || price <= 0) {
    throw new AppError("Giá ban đầu phải lớn hơn 0.", 400);
  }

  return price.toFixed(2);
};

const validateCatalogExtensionInput = (input: CreateCatalogExtensionInput): void => {
  if (normalizeString(input.standardId).length === 0) {
    throw new AppError("standardId không được để trống.", 400);
  }

  if (normalizeString(input.name).length === 0) {
    throw new AppError("Tên mã mở rộng không được để trống.", 400);
  }

  if (normalizeString(input.unit).length === 0) {
    throw new AppError("Đơn vị tính không được để trống.", 400);
  }

  if (normalizeString(input.itemTypeTag).length === 0) {
    throw new AppError("item_type_tag là bắt buộc.", 400);
  }

  if (normalizeString(input.createdById).length === 0) {
    throw new AppError("createdById không được để trống.", 400);
  }

  normalizePrice(input.initialPrice);
};

const parseExtensionSlug = (extensionSlug: string): number => {
  const parsed = Number.parseInt(extensionSlug, 10);

  return Number.isInteger(parsed) ? parsed : 0;
};

const buildExtensionSlug = (value: number): string => value.toString().padStart(EXTENSION_SLUG_WIDTH, "0");

const getNextExtensionSlug = async (
  tx: TransactionClient,
  standardId: string,
): Promise<string> => {
  const latestExtension = await tx.catalogExtension.findFirst({
    where: {
      standardId,
    },
    orderBy: {
      extensionSlug: "desc",
    },
    select: {
      extensionSlug: true,
    },
  });

  const nextValue = latestExtension === null ? 1 : parseExtensionSlug(latestExtension.extensionSlug) + 1;

  if (nextValue > 999) {
    throw new AppError("Mã mở rộng đã vượt quá giới hạn 999.", 400);
  }

  return buildExtensionSlug(nextValue);
};

const buildPagination = (params: PaginationParams): { page: number; limit: number } => {
  const page = params.page ?? DEFAULT_PAGE;
  const limit = params.limit ?? DEFAULT_LIMIT;

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError("Trang phải là số nguyên dương.", 400);
  }

  if (!Number.isInteger(limit) || limit < 1) {
    throw new AppError("Số bản ghi trên trang phải là số nguyên dương.", 400);
  }

  return {
    page,
    limit: Math.min(limit, MAX_LIMIT),
  };
};

const listCatalogStandards = async (
  params: PaginationParams = {},
): Promise<PaginatedCatalogStandardResult> => {
  const { page, limit } = buildPagination(params);
  const search = normalizeString(params.search);
  const skip = (page - 1) * limit;

  const where =
    search.length > 0
      ? {
          OR: [
            { code: { contains: search } },
            { name: { contains: search } },
          ],
        }
      : null;

  const [total, items] = await prisma.$transaction([
    where === null
      ? prisma.catalogStandard.count()
      : prisma.catalogStandard.count({
          where,
        }),
    where === null
      ? prisma.catalogStandard.findMany({
          orderBy: [
            { code: "asc" },
            { createdAt: "desc" },
          ],
          skip,
          take: limit,
          select: {
            id: true,
            code: true,
            name: true,
            unit: true,
            level: true,
            parentId: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
          },
        })
      : prisma.catalogStandard.findMany({
          where,
          orderBy: [
            { code: "asc" },
            { createdAt: "desc" },
          ],
          skip,
          take: limit,
          select: {
            id: true,
            code: true,
            name: true,
            unit: true,
            level: true,
            parentId: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const getWorkbook = async (source: string | ArrayBuffer | Uint8Array): Promise<ExcelWorkbook> => {
  const workbook = new ExcelJS.Workbook();

  if (typeof source === "string") {
    await workbook.xlsx.readFile(source);
    return workbook;
  }

  await workbook.xlsx.load(source as never);
  return workbook;
};

const parseHeaderMap = (headerRow: string[]): Map<string, number> => {
  const headerMap = new Map<string, number>();

  headerRow.forEach((header, index) => {
    headerMap.set(header.trim().toLowerCase(), index);
  });

  return headerMap;
};

const readHeaderValue = (
  rowValues: unknown[],
  headerMap: Map<string, number>,
  ...candidateHeaders: string[]
): unknown => {
  for (const candidate of candidateHeaders) {
    const index = headerMap.get(candidate.trim().toLowerCase());

    if (index !== undefined) {
      return rowValues[index];
    }
  }

  return undefined;
};

const parseCatalogStandardRows = (workbook: ExcelWorkbook): ImportCatalogStandardRow[] => {
  const worksheet = workbook.worksheets[0];

  if (worksheet === undefined) {
    throw new AppError("File Excel không có sheet dữ liệu.", 400);
  }

  const rows = worksheet.getSheetValues();
  const headerRow = rows[1];

  if (!Array.isArray(headerRow)) {
    throw new AppError("File Excel thiếu dòng tiêu đề.", 400);
  }

  const headerMap = parseHeaderMap(
    headerRow.map((cell) => normalizeString(cell)),
  );

  const parsedRows: ImportCatalogStandardRow[] = [];

  for (let rowIndex = 2; rowIndex < rows.length; rowIndex += 1) {
    const rawRow = rows[rowIndex];

    if (!Array.isArray(rawRow)) {
      continue;
    }

    const code = normalizeString(readHeaderValue(rawRow, headerMap, "code", "mã", "ma"));
    const name = normalizeString(readHeaderValue(rawRow, headerMap, "name", "tên", "ten"));

    if (code.length === 0 && name.length === 0) {
      continue;
    }

    validateCode(code);

    parsedRows.push({
      code,
      name,
      unit: normalizeNullableString(readHeaderValue(rawRow, headerMap, "unit", "đơn vị", "don vi")),
      level: normalizeLevel(readHeaderValue(rawRow, headerMap, "level", "cấp", "cap")),
      parentId: normalizeNullableString(
        readHeaderValue(rawRow, headerMap, "parentId", "parent_id", "mã cha", "ma cha"),
      ),
      isActive: normalizeBoolean(readHeaderValue(rawRow, headerMap, "isActive", "is_active", "active")),
    });
  }

  return parsedRows;
};

const importCatalogStandardsFromExcel = async (
  source: string | ArrayBuffer | Uint8Array,
  actorId?: string | null,
): Promise<ImportCatalogStandardResult> => {
  const workbook = await getWorkbook(source);
  const rows = parseCatalogStandardRows(workbook);

  if (rows.length === 0) {
    throw new AppError("File Excel không có dữ liệu hợp lệ để import.", 400);
  }

  const uniqueRows = new Map<string, ImportCatalogStandardRow>();

  for (const row of rows) {
    if (!uniqueRows.has(row.code)) {
      uniqueRows.set(row.code, row);
    }
  }

  const codes = Array.from(uniqueRows.keys());
  const existingRows = await prisma.catalogStandard.findMany({
    where: {
      code: {
        in: codes,
      },
    },
    select: {
      code: true,
    },
  });

  const existingCodes = new Set(existingRows.map((row) => row.code));
  const rowsToInsert = Array.from(uniqueRows.values()).filter((row) => !existingCodes.has(row.code));
  const skippedCodes = Array.from(uniqueRows.keys()).filter((code) => existingCodes.has(code));

  const insertedCodes: string[] = [];

  await prisma.$transaction(async (tx) => {
    if (rowsToInsert.length > 0) {
      await tx.catalogStandard.createMany({
        data: rowsToInsert.map((row) => ({
          code: row.code,
          name: row.name,
          unit: row.unit,
          level: row.level,
          parentId: row.parentId,
          isActive: row.isActive,
        })),
      });

      insertedCodes.push(...rowsToInsert.map((row) => row.code));
    }

    await tx.auditLog.create({
      data: {
        actorId: actorId ?? null,
        actionType: "IMPORT",
        entityType: "catalog_standards",
        entityId: null,
        oldValueJson: null,
        newValueJson: JSON.stringify({
          insertedCodes,
          skippedCodes,
          totalRows: uniqueRows.size,
        }),
        requestId: null,
        ipAddress: null,
        userAgent: null,
      },
    });
  });

  return {
    insertedCount: insertedCodes.length,
    skippedCount: skippedCodes.length,
    insertedCodes,
    skippedCodes,
  };
};

const createCatalogExtension = async (
  input: CreateCatalogExtensionInput,
): Promise<CatalogExtensionResult> => {
  validateCatalogExtensionInput(input);

  const initialPrice = normalizePrice(input.initialPrice);

  const standard = await prisma.catalogStandard.findUnique({
    where: {
      id: input.standardId,
    },
    select: {
      id: true,
      code: true,
      isActive: true,
    },
  });

  if (standard === null) {
    throw new AppError("Mã chuẩn không tồn tại.", 404);
  }

  if (!standard.isActive) {
    throw new AppError("Mã chuẩn đang bị vô hiệu hóa.", 400);
  }

  return prisma.$transaction(async (tx) => {
    const extensionSlug = await getNextExtensionSlug(tx, standard.id);
    const fullCode = `${standard.code}.${extensionSlug}`;
    const now = new Date();

    const createdExtension = await tx.catalogExtension.create({
      data: {
        standardId: standard.id,
        extensionSlug,
        fullCode,
        name: normalizeString(input.name),
        unit: normalizeString(input.unit),
        itemTypeTag: normalizeString(input.itemTypeTag),
        specNotes: normalizeNullableString(input.specNotes),
        isActive: true,
      },
      select: {
        id: true,
        standardId: true,
        extensionSlug: true,
        fullCode: true,
        name: true,
        unit: true,
        itemTypeTag: true,
        specNotes: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await tx.catalogPriceHistory.create({
      data: {
        catalogExtensionId: createdExtension.id,
        unitPrice: initialPrice,
        effectiveFrom: now,
        effectiveTo: null,
        source: "MANUAL",
        createdById: input.createdById,
      },
    });

    return createdExtension;
  });
};

const softDeleteCatalogExtension = async (catalogExtensionId: string): Promise<CatalogExtensionResult> => {
  const normalizedId = normalizeString(catalogExtensionId);

  if (normalizedId.length === 0) {
    throw new AppError("catalogExtensionId không được để trống.", 400);
  }

  return prisma.$transaction(async (tx) => {
    const extension = await tx.catalogExtension.findUnique({
      where: {
        id: normalizedId,
      },
      select: {
        id: true,
        standardId: true,
        extensionSlug: true,
        fullCode: true,
        name: true,
        unit: true,
        itemTypeTag: true,
        specNotes: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (extension === null) {
      throw new AppError("Mã mở rộng không tồn tại.", 404);
    }

    if (!extension.isActive) {
      return extension;
    }

    const stockCount = await tx.inventory.count({
      where: {
        item: {
          catalogExtensionId: normalizedId,
        },
        currentState: {
          notIn: ["EXPORTED", "DISPOSED"],
        },
      },
    });

    if (stockCount > 0) {
      throw new AppError("Không thể vô hiệu hóa mã này vì vẫn còn hàng tồn trong kho.", 400);
    }

    return tx.catalogExtension.update({
      where: {
        id: normalizedId,
      },
      data: {
        isActive: false,
      },
      select: {
        id: true,
        standardId: true,
        extensionSlug: true,
        fullCode: true,
        name: true,
        unit: true,
        itemTypeTag: true,
        specNotes: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  });
};

exports.listCatalogStandards = listCatalogStandards;
exports.importCatalogStandardsFromExcel = importCatalogStandardsFromExcel;
exports.createCatalogExtension = createCatalogExtension;
exports.softDeleteCatalogExtension = softDeleteCatalogExtension;
