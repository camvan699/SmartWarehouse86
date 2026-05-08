# 🏗️ BACKEND RULES: SMART WAREHOUSE v1.0

Tài liệu này quy định các tiêu chuẩn kỹ thuật, kiến trúc và quy trình nghiệp vụ bắt buộc để đảm bảo tính nhất quán và khả năng kiểm soát dữ liệu trong dự án.

---

## 1. KIẾN TRÚC HỆ THỐNG (ARCHITECTURAL PATTERN)
[cite_start]Mọi module trong `backend/src/modules` phải tuân thủ nghiêm ngặt cấu trúc 3 lớp[cite: 2, 3]:
* **Lớp Routes (`*.route.ts`)**: Định nghĩa endpoint và gắn các Middleware (Auth, Validation, Audit).
* **Lớp Controllers (`*.controller.ts`)**: Tiếp nhận request, trích xuất dữ liệu và điều phối đến Service. **Tuyệt đối không viết logic nghiệp vụ tại đây.**
* **Lớp Services (`*.service.ts`)**: Nơi thực hiện 100% logic nghiệp vụ và tương tác với Prisma.

## 2. QUY TẮC DỮ LIỆU & PRISMA (DATABASE & ORM)
* **2.1. Singleton Prisma**: Luôn sử dụng instance `prisma` duy nhất từ `src/config/database.ts`. Không khởi tạo lại `PrismaClient` ở các file lẻ.
* **2.2. Append-Only Strategy**: Các bảng `AuditLog`, `InventoryMovement`, và `CatalogPriceHistory` là bất biến. [cite_start]Tuyệt đối không thực hiện `UPDATE` hoặc `DELETE` vật lý trên các bảng này[cite: 3, 4].
* **2.3. Serialized Inventory**: Tuân thủ mô hình **1 QR Code = 1 Item vật lý**. [cite_start]Trong giai đoạn MVP, số lượng tồn kho được tính bằng cách đếm các bản ghi `Item` thay vì dùng trường `qty` tích lũy[cite: 3, 4].
* **2.4. Transactions (ACID)**: Các thao tác ghi dữ liệu liên quan đến nhiều bảng phải nằm trong `prisma.$transaction`.

## 3. QUY TẮC NGHIỆP VỤ CỐT LÕI (CORE BUSINESS RULES)
Trước khi sinh code, AI cần kiểm tra sự phù hợp với các mã quy tắc sau[cite: 4, 5]:
* **RULE_01**: Mỗi vật tư (item) phải có mã QR Code duy nhất.
* **RULE_05**: Phiếu (Receipt/Issue) đã chuyển trạng thái `SUBMITTED` không được phép sửa hoặc xóa.
* **RULE_07**: `audit_logs` là bất biến, không ai có quyền xóa kể cả Admin.
* **RULE_24**: Khi tạo mã mở rộng (`CatalogExtension`), bắt buộc phải có `item_type_tag` và giá ban đầu (`CatalogPriceHistory`).
* **RULE_33**: Chỉ PC Web mới được thực hiện lệnh `Submit` hoặc `Void` phiếu; PDA chỉ quét xác nhận.
* **RULE_35**: Vật tư ở trạng thái `PENDING_QR` không được tính vào tồn kho khả dụng và không hiện trong báo cáo.

## 4. TIÊU CHUẨN LẬP TRÌNH (CODING STANDARDS)
* **4.1. Type Safety**: Sử dụng TypeScript 100%, không dùng `any`. Luôn định nghĩa Interface/Type cho dữ liệu đầu vào và đầu ra.
* **4.2. Xử lý lỗi (Error Handling)**: Sử dụng class `AppError` kèm HTTP Status Code. Mọi lỗi phải được xử lý tập trung qua Global Error Middleware.
* **4.3. Đặt tên (Naming)**: 
    * Function: `camelCase` (ví dụ: `getInventoryByZone`).
    * File: `kebab-case` (ví dụ: `auth.middleware.ts`).
* **4.4. [cite_start]Nhật ký (Audit Logging)**: Mọi thao tác Create/Update/Delete thành công phải ghi nhận vào `AuditLog` với đầy đủ `oldValue` và `newValue` dưới dạng JSON[cite: 3].

## 5. ĐỊNH DẠNG PHẢN HỒI API (RESPONSE FORMAT)
* **Thành công (2xx)**: `{ "success": true, "data": { ... }, "message": "..." }`
* **Lỗi (4xx/5xx)**: `{ "success": false, "error": { "code": "CODE", "message": "..." } }`

---
*Cập nhật: 2026-05-08 | Dự án: Smart Warehouse*