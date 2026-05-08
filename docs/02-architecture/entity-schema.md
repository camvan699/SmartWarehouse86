# Entity_Schema.md — Smart Warehouse v1

> **Sprint:** 8 | **Input từ:** `Product_Spec.md`  
> **Ngày tạo:** 2026-05-04  
> **Quy ước:** `PK` = Primary Key · `FK` = Foreign Key · `UQ` = Unique · `NN` = Not Null · `DEF` = Default

---

## Catalog Domain

### `catalog_standards` — Mã chuẩn cấp trên (read-only sau import)

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | auto gen |
| `code` | VARCHAR(20) | UQ, NN | Format `A.xx.xx.xx.xx.xxx` |
| `name` | VARCHAR(255) | NN | Tên thiết bị theo mã chuẩn |
| `level` | SMALLINT | NN, DEF 1 | Cấp trong cây danh mục |
| `parent_id` | UUID | FK → catalog_standards.id, NULL | NULL = root |
| `is_active` | BOOLEAN | NN, DEF true | |
| `created_at` | TIMESTAMPTZ | NN, DEF now() | |

**Indexes:** `idx_catalog_standards_code` (code), `idx_catalog_standards_parent` (parent_id)  
**Rules:** RULE_16 — không tạo/sửa/xóa bằng UI; chỉ import file

---

### `catalog_extensions` — Mã mở rộng đơn vị (CRUD)

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `standard_id` | UUID | FK → catalog_standards.id, NN | Tầng 1 cha |
| `extension_slug` | CHAR(3) | NN | Auto NNN, RULE_20 |
| `full_code` | VARCHAR(25) | UQ, NN | Generated: standard.code + '.' + slug |
| `name` | VARCHAR(255) | NN | Tên theo đơn vị |
| `unit` | VARCHAR(50) | NN | cái / bộ / cặp / m / ... |
| `item_type_tag` | ENUM('THUONG_XUYEN','DOT_XUAT','DU_PHONG') | NN | RULE_24 |
| `spec_notes` | TEXT | NULL | Thông số kỹ thuật |
| `is_active` | BOOLEAN | NN, DEF true | Soft delete |
| `created_by` | UUID | FK → users.id, NN | |
| `created_at` | TIMESTAMPTZ | NN, DEF now() | |
| `updated_at` | TIMESTAMPTZ | NN, DEF now() | |

**Indexes:** `idx_catalog_ext_standard` (standard_id), `idx_catalog_ext_full_code` (full_code)  
**Composite UQ:** (standard_id, extension_slug)  
**Rules:** RULE_15, RULE_17, RULE_20, RULE_24

---

### `catalog_price_history` — Lịch sử giá (append-only)

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `catalog_extension_id` | UUID | FK → catalog_extensions.id, NN | |
| `unit_price` | DECIMAL(15,2) | NN, CHECK > 0 | |
| `effective_from` | DATE | NN | Ngày bắt đầu hiệu lực |
| `effective_to` | DATE | NULL | NULL = giá hiện tại (RULE_28) |
| `source` | ENUM('MANUAL','RECEIPT') | NN | MANUAL=Admin nhập; RECEIPT=auto khi submit phiếu |
| `created_by` | UUID | FK → users.id, NN | |
| `created_at` | TIMESTAMPTZ | NN, DEF now() | Không có updated_at — append-only (RULE_27) |

**Indexes:** `idx_price_history_ext` (catalog_extension_id), `idx_price_history_current` (catalog_extension_id, effective_to) WHERE effective_to IS NULL  
**Rules:** RULE_27 (no UPDATE/DELETE), RULE_28

---

## Item & Location Domain

### `items` — Thiết bị vật lý

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `catalog_extension_id` | UUID | FK → catalog_extensions.id, NN | RULE_18 |
| `serial_number` | VARCHAR(100) | UQ, NULL | Unique nếu có; NULL nếu không có |
| `qr_code` | VARCHAR(255) | UQ, NN | Internal QR — RULE_01 |
| `status` | ENUM('PENDING_QR','ACTIVE','IN_TRANSIT','MAINTENANCE','DISPOSED') | NN, DEF 'PENDING_QR' | |
| `notes` | TEXT | NULL | |
| `seeding_batch_id` | UUID | FK → seeding_batches.id, NULL | NULL = nhập thường |
| `created_by` | UUID | FK → users.id, NN | |
| `created_at` | TIMESTAMPTZ | NN, DEF now() | |
| `updated_at` | TIMESTAMPTZ | NN, DEF now() | |

**Indexes:** `idx_items_qr` (qr_code), `idx_items_serial` (serial_number), `idx_items_status` (status), `idx_items_catalog` (catalog_extension_id)  
**Rules:** RULE_01, RULE_09, RULE_35, RULE_37

---

### `qr_codes` — Bảng QR (tách riêng để hỗ trợ audit)

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `item_id` | UUID | FK → items.id, UQ, NN | 1 item = 1 QR |
| `qr_data` | TEXT | NN | Payload QR (JSON hoặc URL encoded) |
| `generated_at` | TIMESTAMPTZ | NN, DEF now() | |
| `generated_by` | UUID | FK → users.id, NN | |

---

### `inventory` — Tồn kho realtime

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `catalog_extension_id` | UUID | FK → catalog_extensions.id, UQ, NN | 1 mã = 1 dòng tồn |
| `qty` | INTEGER | NN, DEF 0, CHECK >= 0 | RULE_13 — không âm |
| `min_threshold` | INTEGER | NULL, CHECK >= 0 | Ngưỡng cảnh báo thấp |
| `max_threshold` | INTEGER | NULL, CHECK >= min_threshold | Ngưỡng cảnh báo cao |
| `last_updated` | TIMESTAMPTZ | NN, DEF now() | |

**Indexes:** `idx_inventory_catalog` (catalog_extension_id)  
**Rules:** RULE_02, RULE_13

---

### `item_locations` — Mapping thiết bị ↔ vị trí

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `item_id` | UUID | FK → items.id, UQ, NN | 1 item 1 vị trí tại 1 thời điểm |
| `level_id` | UUID | FK → levels.id, NN | Tầng cụ thể (cấp 4) |
| `assigned_at` | TIMESTAMPTZ | NN, DEF now() | |
| `assigned_by` | UUID | FK → users.id, NN | |

**Indexes:** `idx_item_locations_item` (item_id), `idx_item_locations_level` (level_id)  
**Rules:** RULE_22 — AUTO DELETE khi inventory.qty = 0

---

## Location Structure Domain

### `zones` — Khu

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `name` | VARCHAR(100) | UQ, NN | VD: "Khu A" |
| `area_sqm` | DECIMAL(8,2) | NULL | Diện tích m² |
| `description` | TEXT | NULL | |
| `is_active` | BOOLEAN | NN, DEF true | |
| `created_at`, `updated_at` | TIMESTAMPTZ | NN | |

### `aisles` — Dãy

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `zone_id` | UUID | FK → zones.id, NN | |
| `name` | VARCHAR(100) | NN | VD: "Dãy A1" |
| `is_active` | BOOLEAN | NN, DEF true | |
| `created_at`, `updated_at` | TIMESTAMPTZ | NN | |

**Composite UQ:** (zone_id, name)

### `shelves` — Kệ

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `aisle_id` | UUID | FK → aisles.id, NN | |
| `name` | VARCHAR(100) | NN | VD: "Kệ A1-01" |
| `max_levels` | SMALLINT | NN, DEF 6 | Số tầng tối đa |
| `is_active` | BOOLEAN | NN, DEF true | |
| `created_at`, `updated_at` | TIMESTAMPTZ | NN | |

**Composite UQ:** (aisle_id, name)

### `levels` — Tầng

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `shelf_id` | UUID | FK → shelves.id, NN | |
| `level_number` | SMALLINT | NN | 1, 2, 3... |
| `capacity` | SMALLINT | NN, DEF 1 | Số item tối đa |
| `is_active` | BOOLEAN | NN, DEF true | |
| `created_at`, `updated_at` | TIMESTAMPTZ | NN | |

**Composite UQ:** (shelf_id, level_number)  
**Rules (chung 4 bảng):** RULE_08 — không xóa khi còn item

---

## Receipt & Issue Domain

### `receipts` — Phiếu nhập

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `receipt_no` | VARCHAR(30) | UQ, NN | Format: NK-YYYYMMDD-NNN |
| `source` | VARCHAR(255) | NN | Tên NCC / đơn vị cấp |
| `status` | ENUM('DRAFT','OPEN','SCANNING','SCAN_DONE','SUBMITTED','VOIDED') | NN, DEF 'DRAFT' | |
| `notes` | TEXT | NULL | |
| `created_by` | UUID | FK → users.id, NN | |
| `assigned_to` | UUID | FK → users.id, NULL | Thủ kho được giao |
| `submitted_by` | UUID | FK → users.id, NULL | |
| `submitted_at` | TIMESTAMPTZ | NULL | |
| `voided_by` | UUID | FK → users.id, NULL | |
| `voided_at` | TIMESTAMPTZ | NULL | |
| `created_at`, `updated_at` | TIMESTAMPTZ | NN | |

**Indexes:** `idx_receipts_status` (status), `idx_receipts_created_by` (created_by)

### `receipt_items` — Hạng mục phiếu nhập

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `receipt_id` | UUID | FK → receipts.id, NN | |
| `catalog_extension_id` | UUID | FK → catalog_extensions.id, NN | |
| `qty_requested` | INTEGER | NN, CHECK > 0 | |
| `qty_scanned` | INTEGER | NN, DEF 0, CHECK >= 0 | Tăng sau mỗi scan PDA |
| `unit_price` | DECIMAL(15,2) | NN, CHECK > 0 | RULE_29 — bắt buộc |

**Composite UQ:** (receipt_id, catalog_extension_id)

---

### `issues` — Phiếu xuất

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `issue_no` | VARCHAR(30) | UQ, NN | Format: XK-YYYYMMDD-NNN |
| `receiver_unit` | VARCHAR(255) | NN | Đơn vị nhận |
| `receiver_name` | VARCHAR(255) | NULL | Người nhận |
| `status` | ENUM('DRAFT','OPEN','SCANNING','SCAN_DONE','SUBMITTED','VOIDED') | NN, DEF 'DRAFT' | |
| `notes` | TEXT | NULL | |
| `created_by` | UUID | FK → users.id, NN | |
| `assigned_to` | UUID | FK → users.id, NULL | |
| `submitted_by` | UUID | FK → users.id, NULL | |
| `submitted_at` | TIMESTAMPTZ | NULL | |
| `voided_by` | UUID | FK → users.id, NULL | |
| `voided_at` | TIMESTAMPTZ | NULL | |
| `created_at`, `updated_at` | TIMESTAMPTZ | NN | |

### `issue_items` — Hạng mục phiếu xuất

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `issue_id` | UUID | FK → issues.id, NN | |
| `catalog_extension_id` | UUID | FK → catalog_extensions.id, NN | |
| `qty_requested` | INTEGER | NN, CHECK > 0 | |
| `qty_actual` | INTEGER | NN, DEF 0 | Ghi thực khi PDA lấy hàng |
| `suggested_level_id` | UUID | FK → levels.id, NULL | Vị trí gợi ý từ hệ thống |
| `qr_confirmed` | BOOLEAN | NN, DEF false | RULE_04 — phải true trước khi submit |

**Composite UQ:** (issue_id, catalog_extension_id)

---

## Seeding Domain

### `seeding_batches` — Batch import khởi tạo tồn kho

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `batch_no` | VARCHAR(30) | UQ, NN | Format: SEED-YYYYMMDD-NNN |
| `total_items` | INTEGER | NN | Tổng items trong batch |
| `activated_items` | INTEGER | NN, DEF 0 | Tăng sau mỗi TX-08 |
| `notes` | TEXT | NULL | |
| `imported_by` | UUID | FK → users.id, NN | |
| `import_date` | TIMESTAMPTZ | NN, DEF now() | |
| `created_at` | TIMESTAMPTZ | NN | |

**Computed:** `progress_pct` = activated_items / total_items (tính trong query)

---

## Inventory Check Domain

### `inventory_sessions` — Phiên kiểm kê

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `session_no` | VARCHAR(30) | UQ, NN | Format: KK-YYYYMMDD-NNN |
| `scope_type` | ENUM('ALL','ZONE','CATEGORY') | NN | |
| `scope_id` | UUID | NULL | zone_id hoặc standard_id tùy scope_type |
| `status` | ENUM('IN_PROGRESS','CLOSED') | NN, DEF 'IN_PROGRESS' | |
| `snapshot_at` | TIMESTAMPTZ | NN | Thời điểm snapshot T0 |
| `created_by` | UUID | FK → users.id, NN | |
| `closed_at` | TIMESTAMPTZ | NULL | |
| `closed_by` | UUID | FK → users.id, NULL | |
| `force_closed` | BOOLEAN | NN, DEF false | GAP T-02 |
| `created_at` | TIMESTAMPTZ | NN | |

**Rules:** RULE_12 — block xuất kho trong cùng scope khi IN_PROGRESS

### `inventory_session_items` — Items đã quét trong phiên

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `session_id` | UUID | FK → inventory_sessions.id, NN | |
| `item_id` | UUID | FK → items.id, NN | |
| `scanned_at` | TIMESTAMPTZ | NN | |
| `scanned_by` | UUID | FK → users.id, NN | |
| `location_found` | UUID | FK → levels.id, NULL | Vị trí thực tế khi quét |
| `out_of_scope` | BOOLEAN | NN, DEF false | GAP G-03 — hàng thuộc khu khác |

**Composite UQ:** (session_id, item_id)

### `inventory_discrepancies` — Chênh lệch kiểm kê

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `session_id` | UUID | FK → inventory_sessions.id, NN | |
| `catalog_extension_id` | UUID | FK → catalog_extensions.id, NN | |
| `qty_expected` | INTEGER | NN | Từ snapshot T0 |
| `qty_found` | INTEGER | NN | Thực tế quét được |
| `delta` | INTEGER | NN | qty_found - qty_expected |
| `reason` | TEXT | NULL | Ghi chú nguyên nhân |
| `created_at` | TIMESTAMPTZ | NN | |

---

## User & Security Domain

### `users` — Tài khoản

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `username` | VARCHAR(100) | UQ, NN | |
| `password_hash` | VARCHAR(255) | NN | bcrypt |
| `full_name` | VARCHAR(255) | NN | |
| `role` | ENUM('ADMIN','MANAGER','THU_KHO','VIEWER') | NN | |
| `is_active` | BOOLEAN | NN, DEF true | |
| `last_login_at` | TIMESTAMPTZ | NULL | |
| `created_at`, `updated_at` | TIMESTAMPTZ | NN | |

---

## Audit & Sensor Domain

### `audit_logs` — Append-only log

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `actor_id` | UUID | FK → users.id, NN | |
| `action_type` | VARCHAR(100) | NN | Enum giá trị (xem Product_Spec) |
| `entity_type` | VARCHAR(100) | NN | receipt / issue / item / session / catalog_extension / ... |
| `entity_id` | UUID | NN | |
| `old_value` | JSONB | NULL | Trạng thái trước |
| `new_value` | JSONB | NULL | Trạng thái sau |
| `ip_address` | VARCHAR(45) | NULL | |
| `created_at` | TIMESTAMPTZ | NN, DEF now() | Không có updated_at — RULE_07 |

**Indexes:** `idx_audit_actor` (actor_id, created_at), `idx_audit_entity` (entity_type, entity_id), `idx_audit_created` (created_at DESC)  
**Rules:** RULE_07 — GRANT SELECT only; no UPDATE/DELETE cho tất cả roles

---

### `sensor_readings` — Dữ liệu cảm biến

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `sensor_id` | VARCHAR(100) | NN | ID vật lý của sensor |
| `type` | ENUM('TEMPERATURE','HUMIDITY','PCCN','COUNTER') | NN | |
| `value` | DECIMAL(10,4) | NN | |
| `unit` | VARCHAR(20) | NULL | °C / % / boolean / count |
| `zone_id` | UUID | FK → zones.id, NULL | Vị trí sensor |
| `recorded_at` | TIMESTAMPTZ | NN | Timestamp từ gateway |
| `received_at` | TIMESTAMPTZ | NN, DEF now() | Timestamp server nhận |
| `is_stale` | BOOLEAN | NN, DEF false | GAP T-03 — true nếu gateway down |

**Indexes:** `idx_sensor_type_recorded` (sensor_id, type, recorded_at DESC)  
**Note:** Partitioned by month nếu volume lớn (>1M rows/tháng)

---

### `alerts` — Cảnh báo hệ thống

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `id` | UUID | PK | |
| `type` | ENUM('LOW_STOCK','OUT_OF_STOCK','HIGH_STOCK','FIRE_ALARM','TEMP_HIGH','TEMP_LOW','HUMIDITY_HIGH') | NN | |
| `entity_type` | VARCHAR(50) | NN | inventory / sensor_reading |
| `entity_id` | UUID | NN | |
| `message` | TEXT | NN | Human-readable |
| `is_read` | BOOLEAN | NN, DEF false | |
| `read_by` | UUID | FK → users.id, NULL | |
| `read_at` | TIMESTAMPTZ | NULL | |
| `created_at` | TIMESTAMPTZ | NN, DEF now() | |

---

### `system_settings` — Cấu hình hệ thống (GAP T-04)

| Column | Type | Constraints | Ghi chú |
|---|---|---|---|
| `key` | VARCHAR(100) | PK | |
| `value` | TEXT | NN | JSON string hoặc scalar |
| `description` | TEXT | NULL | |
| `updated_by` | UUID | FK → users.id, NULL | |
| `updated_at` | TIMESTAMPTZ | NN, DEF now() | |

**Ví dụ keys:** `dashboard_refresh_interval_seconds`, `pccn_alert_cooldown_seconds`, `max_excel_import_rows`

---

## Entity Dependency Map

```
catalog_standards ──── catalog_extensions ──── catalog_price_history
                              │
                    ┌─────────┴──────────┐
                    │                    │
                  items              inventory
                    │                    
          ┌─────────┼─────────┐          
     qr_codes  item_locations  seeding_batches
                    │          
                  levels (← shelves ← aisles ← zones)

receipts ──── receipt_items ──── catalog_extensions
issues   ──── issue_items   ──── catalog_extensions

inventory_sessions ──── inventory_session_items ──── items
                   └─── inventory_discrepancies ──── catalog_extensions

users ──── (actor trong hầu hết bảng)
audit_logs ──── (entity_id trỏ về bất kỳ bảng nào)
```

---

**Tổng: 21 bảng** · 15 FK groups · 8 ENUM types  
*Ngày tạo: 2026-05-04 | Sprint: 8 | Đọc cùng: `Feature_List.md`, `Product_Spec.md`*
