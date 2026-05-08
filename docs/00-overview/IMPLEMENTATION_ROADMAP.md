# IMPLEMENTATION ROADMAP — Smart Warehouse MVP2
## Dành cho AI thực thi (Codex / Claude / GPT-4)

> **Đọc trước khi bắt đầu:**
> - `SST_documents/00-overview/SYSTEM_OVERVIEW.md` — quy tắc & business rules
> - `SST_documents/02-architecture/feature-list.md` — danh sách features
> - `SST_documents/UI-design/` — HTML mẫu giao diện (đọc để hiểu UX, KHÔNG copy nguyên)
>
> **Nguyên tắc bắt buộc:**
> - Light mode mặc định, hỗ trợ dark mode toggle (dùng `_theme.css` + `_sidebar.js` có sẵn)
> - Chạy LAN nội bộ — không internet, không cloud
> - JWT Auth — mọi API cần `Authorization: Bearer <token>`
> - Audit log mọi thao tác tạo/sửa/xóa (append-only, không ai xóa được)

---

## MỤC TIÊU

Xây dựng **2 cụm chức năng** hoạt động end-to-end:

| Cụm | Màn hình | Feature IDs |
|---|---|---|
| **1. Tổng quan hàng hóa** | `02_warehouse_overview.html` | F-02-09 |
| **2. Catalog** | `00_catalog_standards.html` + `00_catalog_extensions.html` | F-00-01 đến F-00-08 |

---

## TECH STACK

| Layer | Công nghệ |
|---|---|
| Backend | Node.js 20+ + Express 4 |
| Database | **SQL Server** (Microsoft SQL Server 2019+) + Prisma ORM |
| Auth | JWT — access token 8h, refresh token 7 ngày |
| Frontend | Vanilla HTML/CSS/JS — dùng lại `_theme.css` và `_sidebar.js` |
| File Import | Multer + ExcelJS (parse .xlsx, .xls) |
| Export | ExcelJS (async job) |

---

## CẤU TRÚC PROJECT

```
SmartWarehouse/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── catalog.routes.js
│   │   │   └── inventory.routes.js
│   │   ├── controllers/
│   │   │   ├── catalog.controller.js
│   │   │   └── inventory.controller.js
│   │   ├── services/
│   │   │   ├── catalog.service.js
│   │   │   └── inventory.service.js
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js      ← verify JWT
│   │   │   └── audit.middleware.js     ← auto-append AuditLog
│   │   └── prisma/
│   │       └── schema.prisma
│   ├── uploads/                        ← thư mục lưu file upload tạm
│   ├── package.json
│   └── .env
└── frontend/
    └── SST_documents/UI-design/        ← các file HTML đã có sẵn
```

---

## DATABASE SCHEMA (Prisma + SQL Server)

**File:** `backend/prisma/schema.prisma`

```prisma
datasource db {
  provider = "sqlserver"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ============================================================
// CATALOG
// ============================================================

model CatalogStandard {
  id          String   @id @default(cuid())
  code        String   @unique   // "A.03.04.01.001" — 14 ký tự
  name        String
  unit        String
  category    String
  description String?
  createdAt   DateTime @default(now())

  extensions  CatalogExtension[]

  @@map("catalog_standards")
}

model CatalogExtension {
  id          String          @id @default(cuid())
  code        String          @unique   // "A.03.04.01.001.001" — 18 ký tự
  standardId  String
  standard    CatalogStandard @relation(fields: [standardId], references: [id])
  name        String
  unit        String
  itemTypeTag String          // ROUTER | SWITCH | UPS | LAPTOP | MONITOR | CABLE | OTHER
  description String?
  isActive    Boolean         @default(true)
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  prices      CatalogPrice[]
  items       Item[]

  @@map("catalog_extensions")
}

model CatalogPrice {
  id          String           @id @default(cuid())
  extensionId String
  extension   CatalogExtension @relation(fields: [extensionId], references: [id])
  price       Decimal          @db.Decimal(18, 0)
  effectiveAt DateTime         @default(now())
  createdBy   String
  note        String?
  // RULE_27: APPEND-ONLY — KHÔNG UPDATE / DELETE

  @@map("catalog_prices")
}

// ============================================================
// LOCATIONS
// ============================================================

model Zone {
  id     String  @id @default(cuid())
  code   String  @unique   // "A", "B", "C", "D"
  name   String            // "Khu A"
  aisles Aisle[]

  @@map("zones")
}

model Aisle {
  id      String  @id @default(cuid())
  code    String  @unique   // "A1", "A2"
  name    String
  zoneId  String
  zone    Zone    @relation(fields: [zoneId], references: [id])
  shelves Shelf[]

  @@map("aisles")
}

model Shelf {
  id      String  @id @default(cuid())
  code    String  @unique   // "K01", "K02"
  name    String
  aisleId String
  aisle   Aisle   @relation(fields: [aisleId], references: [id])
  levels  Level[]

  @@map("shelves")
}

model Level {
  id       String  @id @default(cuid())
  code     String  @unique   // "T1", "T2"
  name     String
  shelfId  String
  shelf    Shelf   @relation(fields: [shelfId], references: [id])
  capacity Int     @default(18)

  @@map("levels")
}

// ============================================================
// ITEMS
// ============================================================

model Item {
  id          String       @id @default(cuid())
  qrCode      String       @unique   // RULE_01: mỗi item QR duy nhất
  serial      String?      @unique
  extensionId String
  extension   CatalogExtension @relation(fields: [extensionId], references: [id])
  status      String       @default("PENDING_QR")
  // status values: PENDING_QR | ACTIVE | MAINTENANCE | DISPOSED
  // RULE_35: PENDING_QR không tính vào inventory.qty
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  location    ItemLocation?

  @@map("items")
}

model ItemLocation {
  id         String   @id @default(cuid())
  itemId     String   @unique
  item       Item     @relation(fields: [itemId], references: [id])
  zoneId     String
  aisleId    String
  shelfId    String
  levelId    String
  assignedAt DateTime @default(now())
  assignedBy String

  @@map("item_locations")
}

// ============================================================
// AUDIT
// ============================================================

model AuditLog {
  id        String   @id @default(cuid())
  actor     String
  action    String   // CREATE | UPDATE | DELETE | IMPORT
  entity    String   // CatalogExtension | Item | CatalogPrice | ...
  entityId  String
  oldValue  String?  // JSON string (SQL Server không có Json native)
  newValue  String?  // JSON string
  createdAt DateTime @default(now())
  // RULE_07: APPEND-ONLY — KHÔNG UPDATE / DELETE kể cả Admin

  @@map("audit_logs")
}

// ============================================================
// AUTH
// ============================================================

model User {
  id        String   @id @default(cuid())
  username  String   @unique
  password  String   // bcrypt hash
  fullName  String
  role      String   @default("VIEWER")
  // role: ADMIN | MANAGER | THU_KHO | VIEWER
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())

  @@map("users")
}
```

**Biến môi trường `.env`:**
```env
DATABASE_URL="sqlserver://localhost:1433;database=SmartWarehouse;user=sa;password=YOUR_PASSWORD;trustServerCertificate=true"
JWT_SECRET="your-secret-key-min-32-chars"
JWT_EXPIRES_IN="8h"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=3000
UPLOAD_DIR="./uploads"
```

**Khởi tạo DB:**
```bash
npm install
npx prisma migrate dev --name init
npx prisma generate
```

---

## GIAI ĐOẠN 0 — SETUP & AUTH

### 0.1 Auth Middleware (`auth.middleware.js`)
```js
// verify JWT, gắn req.user = { id, username, role }
// Trả 401 nếu token invalid/expired
```

### 0.2 Audit Middleware (`audit.middleware.js`)
```js
// Tự động ghi AuditLog sau mỗi request POST/PUT/DELETE thành công
// actor = req.user.username
// entity, entityId lấy từ res.locals.auditInfo (controller gán vào)
```

### 0.3 Auth Routes
| Endpoint | Method | Mô tả |
|---|---|---|
| `/api/auth/login` | POST | username+password → JWT + refresh |
| `/api/auth/refresh` | POST | refresh token → access token mới |
| `/api/auth/logout` | POST | blacklist refresh token |

---

## GIAI ĐOẠN 1 — BACKEND CATALOG

### API: Mã chuẩn

| Endpoint | Method | Auth | Mô tả |
|---|---|---|---|
| `/api/catalog/standards/template` | GET | Admin | Download file .xlsx template mẫu |
| `/api/catalog/standards/import` | POST | Admin | Import Excel — upsert, không overwrite |
| `/api/catalog/standards` | GET | Tất cả | Danh sách, phân trang, search, filter category |

**Import logic (RULE_F00-01 — import-only):**
1. Parse file .xlsx bằng ExcelJS
2. Validate từng dòng: code đúng format 14 ký tự
3. Upsert: nếu code tồn tại → skip (KHÔNG ghi đè)
4. INSERT vào `catalog_standards`
5. Ghi AuditLog: `action=IMPORT, entity=CatalogStandard`
6. Response: `{ imported: N, skipped: M, errors: [{row, reason}] }`

**Excel template columns:** `code | name | unit | category | description`

**GET response:**
```json
{
  "total": 1250,
  "page": 1,
  "limit": 50,
  "data": [
    {
      "id": "...",
      "code": "A.03.04.01.001",
      "name": "Router Enterprise Layer 3",
      "unit": "Cái",
      "category": "Thiết bị mạng",
      "extensionCount": 3
    }
  ]
}
```

---

### API: Mã mở rộng

| Endpoint | Method | Auth | Mô tả |
|---|---|---|---|
| `/api/catalog/extensions` | GET | Tất cả | Danh sách + giá hiện tại + tồn kho |
| `/api/catalog/extensions` | POST | Admin | Tạo mới (TX-07) |
| `/api/catalog/extensions/:id` | PUT | Admin | Sửa (không sửa code/standardId) |
| `/api/catalog/extensions/:id` | DELETE | Admin | Soft delete — chỉ khi tồn = 0 |
| `/api/catalog/extensions/:id/prices` | GET | Admin/Manager | Lịch sử giá |
| `/api/catalog/extensions/:id/prices` | POST | Admin | Thêm giá mới (TX-06) |

**POST /extensions — Tạo mã mở rộng (TX-07):**
```json
// Request body:
{
  "standardId": "clxxx...",
  "name": "Router Cisco Catalyst 2960X",
  "unit": "Cái",
  "itemTypeTag": "ROUTER",
  "description": "Mô tả tùy chọn",
  "initialPrice": 5500000
}
```
Logic:
1. Validate: standardId tồn tại + itemTypeTag không rỗng + initialPrice > 0 (RULE_24)
2. Auto-gen code: đếm extensions hiện có của standard → `{standard.code}.{SEQ 3 chữ số}`
3. BEGIN TRANSACTION → INSERT extension → INSERT price → COMMIT
4. Ghi AuditLog
5. Response: extension đầy đủ với giá hiện tại

**DELETE /extensions/:id — Vô hiệu hóa:**
1. Đếm items ACTIVE tại extension → nếu > 0 → 400 `"Còn hàng tồn, không thể vô hiệu hóa"`
2. UPDATE isActive = false
3. Ghi AuditLog (oldValue: isActive=true, newValue: isActive=false)

**POST /extensions/:id/prices — Thêm giá (TX-06):**
- INSERT thêm vào `catalog_prices` — KHÔNG UPDATE giá cũ (RULE_27)

---

## GIAI ĐOẠN 2 — FRONTEND CATALOG

### `00_catalog_standards.html`

**Dùng lại:** `_theme.css` + `_sidebar.js`
**Sidebar active:** link `◫ Mã chuẩn (A06)`

| Phần | Chi tiết |
|---|---|
| **Topbar** | Nút "📥 Import Excel" → mở Import Modal \| Nút "⬇ Tải template" → gọi GET template |
| **KPI (3 ô)** | Tổng mã chuẩn \| Có mã mở rộng \| Chưa có mở rộng |
| **Bộ lọc** | Search debounce 300ms + dropdown Category |
| **Bảng** | Code \| Tên \| Đơn vị \| Danh mục \| Số mở rộng \| Link "Xem mở rộng →" |
| **Phân trang** | 50 / trang |
| **Import Modal** | **Bước 1:** Drag-drop / click chọn .xlsx \| **Bước 2:** Preview 5 dòng đầu + tổng + cảnh báo trùng \| **Bước 3:** Gọi API → hiển thị imported/skipped/errors |

---

### `00_catalog_extensions.html`

**Dùng lại:** `_theme.css` + `_sidebar.js`
**Sidebar active:** link `◧ Mã mở rộng (A07)`

| Phần | Chi tiết |
|---|---|
| **Topbar** | Nút "＋ Tạo mã mở rộng" → Create Modal |
| **Bộ lọc** | Search debounce 300ms + dropdown Mã chuẩn + dropdown Loại + toggle "Hiện vô hiệu" |
| **Bảng** | Code \| Tên \| Loại \| Đơn vị \| Giá hiện tại \| Tồn kho \| Trạng thái \| Sửa \| Giá \| Vô hiệu |
| **Trạng thái** | `isActive=true` → badge xanh \| `isActive=false` → badge xám, row opacity 0.5 |
| **Create Modal** | Chọn mã chuẩn (searchable) + Tên + Đơn vị + Loại (select) + Mô tả + **Giá ban đầu** (bắt buộc) |
| **Edit Modal** | Prefill, chỉ cho sửa: Tên / Đơn vị / Loại / Mô tả |
| **Price Modal** | Lịch sử giá (desc, read-only) + form thêm giá mới (Giá + Ghi chú) — KHÔNG có nút sửa/xóa |

---

## GIAI ĐOẠN 3 — BACKEND INVENTORY

### API: Tổng quan hàng hóa

| Endpoint | Method | Auth | Mô tả |
|---|---|---|---|
| `/api/inventory/summary` | GET | Tất cả | KPI tổng quan + danh sách khu |
| `/api/inventory/zones/:zoneId/items` | GET | Tất cả | Items trong 1 khu, phân trang |
| `/api/inventory/items` | GET | Tất cả | Flat list tất cả items, phân trang |
| `/api/inventory/by-catalog` | GET | Tất cả | Tổng hợp theo mã mở rộng |
| `/api/inventory/export` | POST | Manager/Admin | Khởi tạo async export Excel |
| `/api/export/:jobId/status` | GET | Manager/Admin | Poll trạng thái export |

**GET /summary response:**
```json
{
  "totalActive": 2847,
  "totalValue": 15700000000,
  "maintenance": 12,
  "lowStock": 3,
  "pendingQr": 2,
  "zones": [
    {
      "id": "zone-a",
      "code": "A",
      "name": "Khu A",
      "fillPercent": 88,
      "itemCount": 1245,
      "totalValue": 7200000000
    }
  ]
}
```

**Query params chung:** `?page=1&limit=50&search=&status=&type=&zone=`

**Business rules:**
- `totalActive` = COUNT items WHERE status = 'ACTIVE' (**RULE_35**: bỏ PENDING_QR)
- `totalValue` = SUM giá hiện tại × số items ACTIVE
- `pendingQr` = COUNT items WHERE status = 'PENDING_QR'

---

## GIAI ĐOẠN 4 — FRONTEND INVENTORY OVERVIEW

### `02_warehouse_overview.html`

**Dùng lại:** `_theme.css` + `_sidebar.js`
**Sidebar active:** link `◈ Tổng quan hàng hóa`

| Phần | Chi tiết |
|---|---|
| **KPI (5 ô)** | Tổng ACTIVE \| Tổng giá trị \| Đang bảo trì \| Tồn kho thấp \| Chưa gán vị trí |
| **Bộ lọc** | Search debounce 300ms + dropdown Khu + dropdown Trạng thái |
| **Chips loại** | ROUTER / SWITCH / UPS / LAPTOP / MONITOR / CABLE / OTHER |
| **3 nút View** | `📁 Theo khu` (mặc định) \| `☰ Danh sách` \| `🏷️ Theo catalog` |
| **View Theo khu** | Accordion mỗi khu, lazy-load 5 items khi expand, link "Xem tất cả →" |
| **View Danh sách** | Table flat list phân trang 50/trang |
| **View Theo catalog** | Table: Mã \| Tên \| Tổng tồn \| Phân bổ khu \| Giá trị \| Cảnh báo |
| **Detail Modal** | Click row → modal: Mã catalog, Serial/QR, Vị trí, Giá trị, Trạng thái |
| **Export Excel** | Async: POST → nhận jobId → poll status → trigger download |

---

## ACCEPTANCE CRITERIA

### Cụm Catalog
- [ ] Import Excel: parse đúng, upsert (không overwrite), báo cáo kết quả
- [ ] Template download đúng định dạng .xlsx
- [ ] Bảng mã chuẩn: phân trang 50/trang, search, read-only (không sửa/xóa)
- [ ] Tạo mã mở rộng: validate RULE_24, auto-gen code đúng format, tạo giá đầu tiên trong transaction
- [ ] Sửa mã mở rộng: ghi AuditLog với oldValue vs newValue
- [ ] Vô hiệu hóa: chặn 400 khi còn hàng tồn
- [ ] Lịch sử giá: chỉ append, không sửa/xóa (RULE_27)
- [ ] Mọi thao tác CUD: toast notification ✅ / ❌

### Cụm Tổng quan hàng hóa
- [ ] 5 KPI load đúng số liệu (RULE_35: không tính PENDING_QR vào totalActive)
- [ ] 3 view toggle hoạt động, không bị mất state filter khi chuyển
- [ ] Search debounce 300ms, filter Khu + Trạng thái + Chips loại hoạt động
- [ ] Accordion: lazy-load items khi expand (không load trước)
- [ ] Detail Modal: hiển thị đúng thông tin từ API
- [ ] Export Excel async: loading indicator, không block UI, file download đúng
- [ ] Sidebar highlight đúng trang active

---

## THỨ TỰ THỰC HIỆN

```
[ Giai đoạn 0 ] Setup
  1. npm init + cài packages
  2. Tạo schema.prisma → npx prisma migrate dev --name init
  3. Seed dữ liệu mẫu (zones, aisles, shelves, levels, 1 admin user)
  4. Auth middleware + routes
  5. Audit middleware

[ Giai đoạn 1 ] Backend Catalog
  6. Standards: template, import, list
  7. Extensions: CRUD + prices

[ Giai đoạn 2 ] Frontend Catalog
  8. 00_catalog_standards.html (kết nối API thực)
  9. 00_catalog_extensions.html (kết nối API thực)

[ Giai đoạn 3 ] Backend Inventory
  10. inventory/summary
  11. inventory/zones/:id/items + inventory/items + inventory/by-catalog
  12. inventory/export (async job)

[ Giai đoạn 4 ] Frontend Inventory
  13. 02_warehouse_overview.html (kết nối API thực)

[ Giai đoạn 5 ] Test & Seed
  14. Seed 50–100 items mẫu qua các khu
  15. Chạy toàn bộ Acceptance Criteria
  16. Fix bugs
```

---

## PACKAGES CẦN CÀI

```bash
npm install express prisma @prisma/client
npm install jsonwebtoken bcryptjs
npm install multer exceljs
npm install cors helmet morgan
npm install -D nodemon
```

---

*Tạo: 2026-05-08 | MVP2 Scope: F-00 (Catalog) + F-02-09 (Inventory Overview)*
*Database: SQL Server | Framework: Node.js + Express | ORM: Prisma*
