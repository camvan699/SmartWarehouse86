# Product_Spec.md — Smart Warehouse v1

> **Sprint:** 7 — Đóng gói đặc tả sản phẩm  
> **Ngày tạo:** 2026-05-04  
> **Đọc cùng với:** `MVP_Spec.md`, `S5_detailed_dataflow.md`

---

## 1. MODULE SPEC

> **Dependency order:** M00 → M10 → M01/M02 → M03 → M04/M05 → M06 → M07/M08/M09/M11/M12/M13/M14

---

### M00 — Catalog Module — Quản lý danh mục trang thiết bị

> ⚠️ **Prerequisite tuyệt đối — phải hoàn thiện trước mọi module khác.**

**Luồng nghiệp vụ:**
```
[Admin] → A06: Import Excel mã chuẩn cấp trên → catalog_standards (read-only)
   └── [Admin] → A07: Tạo mã mở rộng đơn vị → catalog_extensions
              ├─ Khai item_type_tag (Thường xuyên / Đột xuất / Dự phòng)
              ├─ Nhập giá ban đầu → catalog_price_history (bắt buộc - RULE_24)
              └─ [Mã sẵn sàng] → được dùng trong nhập kho / seeding / xuất kho
```

| | |
|---|---|
| **Màn hình** | A06 (Quản lý mã chuẩn), A07 (Quản lý mã mở rộng + tab Cập nhật giá), W19 (Báo cáo aggregate) |
| **Role** | Admin (full), Manager (chỉ đọc + xuất báo cáo), Viewer (đọc) |
| **Tầng 1** | `catalog_standards`: mã 11 ký tự `A.xx.xx.xx.xx.xxx`. Import-only từ file Excel. Read-only sau import. Không được tự khai ngoài danh mục (RULE_16, RULE_21) |
| **Tầng 2** | `catalog_extensions`: mã mở rộng `A.xx.xx.xx.xx.xxx.NNN`. CRUD bởi Admin. Extension slug NNN tự động tăng (RULE_20). Bắt buộc khai `item_type_tag` và giá ban đầu khi tạo (RULE_24) |
| **Xuất báo cáo** | Aggregate SL theo mã chuẩn — strip 3 ký tự extension, cộng dồn SL (W19, RULE_19) |
| **API endpoints** | `POST /catalog/standards/import` · `GET /catalog/standards` · `POST /catalog/extensions` · `GET/PUT/DELETE /catalog/extensions/{id}` · `POST /catalog/extensions/{id}/prices` · `GET /catalog/extensions/{id}/prices` |
| **Data entities** | `catalog_standards`, `catalog_extensions`, `catalog_price_history` |
| **ACID** | TX-06: Khi cập nhật giá mới — INSERT price_history (new) + UPDATE price_history.effective_to (old) trong 1 transaction (RULE_27) |
| **TX-07** | Tạo mã mở rộng mới — INSERT catalog_extensions + INSERT catalog_price_history (giá ban đầu) + INSERT audit_log trong 1 transaction (RULE_24) |
| **Business Rules** | RULE_15, RULE_16, RULE_17, RULE_18, RULE_19, RULE_20, RULE_21, RULE_24, RULE_27, RULE_28 |

---

### M01 — QR Identity Module

| | |
|---|---|
| **Màn hình** | P05, W17, A07 |
| **Chức năng** | Tạo QR unique cho thiết bị; in nhãn PDF; tra cứu thiết bị theo QR |
| **API endpoints** | `POST /items/qr` · `GET /items/{qr}` · `GET /items/search` |
| **Data entities** | `items`, `qr_codes`, `catalog_extensions` |

### M02 — Location Module

| | |
|---|---|
| **Màn hình** | A01, W07, W08, W08b |
| **Chức năng** | CRUD cấu trúc 4 cấp: Khu → Dãy → Kệ → Tầng; mapping item ↔ vị trí; cascade capacity |
| **API endpoints** | `GET/POST/PUT/DELETE /locations/{level}` · `GET /locations/{id}/items` |
| **Data entities** | `zones`, `aisles`, `shelves`, `levels`, `item_locations` |

### M03 — Warehouse Seeding Module

| | |
|---|---|
| **Màn hình** | W23, W24, P21, P22, P23 |
| **Chức năng** | Import Excel → tạo items PENDING_QR + sinh QR → PDA quét gán vị trí → item ACTIVE |
| **API endpoints** | `POST /seeding/import` · `POST /seeding/confirm` · `GET /seeding/batches` · `POST /seeding/scan` · `POST /seeding/assign` |
| **Data entities** | `items` (status=PENDING_QR), `seeding_batches`, `qr_codes` |
| **ACID** | TX-08: UPDATE items ACTIVE + INSERT inventory + INSERT item_locations + INSERT audit_log |

### M04 — Import Module (PC+PDA Hybrid)

| | |
|---|---|
| **Màn hình** | W13, W14 (3 mode), P03–P07 |
| **Chức năng** | PC tạo phiếu → PDA scan xác nhận serial + vị trí → PC review + submit |
| **API endpoints** | `POST /receipts` · `PATCH /receipts/{id}/status` · `PATCH /receipt-items/{id}/scan` · `POST /receipts/{id}/submit` |
| **Data entities** | `receipts`, `receipt_items`, `items`, `inventory`, `item_locations`, `catalog_price_history` |
| **State Machine** | DRAFT → OPEN → SCANNING → SCAN_DONE → SUBMITTED / VOIDED |
| **ACID** | TX-01: UPDATE inventory+ + INSERT item_locations + INSERT receipt_items + catalog_price_history (nếu giá đổi) + audit_log |

### M05 — Export Module (PC+PDA Hybrid)

| | |
|---|---|
| **Màn hình** | W15, W16 (3 mode), P08–P12 |
| **Chức năng** | PC tạo phiếu → PDA đến kệ quét QR xác nhận đúng hàng + ghi SL thực xuất → PC review + submit |
| **API endpoints** | `POST /issues` · `PATCH /issues/{id}/status` · `PATCH /issue-items/{id}/scan` · `POST /issues/{id}/submit` |
| **Data entities** | `issues`, `issue_items`, `inventory`, `item_locations` |
| **State Machine** | DRAFT → OPEN → SCANNING → SCAN_DONE → SUBMITTED / VOIDED |
| **ACID** | TX-02: UPDATE inventory− + DELETE item_locations (qty=0) + INSERT audit_log |

### M06 — Inventory Check Module

| | |
|---|---|
| **Màn hình** | P13–P17 (offline-first) |
| **Chức năng** | Tạo phiên → snapshot T0 → offline scan → sync → diff → ghi nguyên nhân → đóng phiên → điều chỉnh tồn |
| **API endpoints** | `POST /inventory-sessions` · `POST /inventory-sessions/{id}/sync` · `POST /inventory-sessions/{id}/close` |
| **Data entities** | `inventory_sessions`, `inventory_session_items`, `inventory_discrepancies` |
| **ACID** | TX-04: UPDATE inventory (adjust) + INSERT audit_log |

### M07 — Inventory Engine

| | |
|---|---|
| **Chức năng** | Tính tồn realtime; kiểm tra ngưỡng cảnh báo sau mỗi giao dịch; trigger Alert Engine |
| **Trigger** | Sau TX-01, TX-02, TX-04, TX-08 COMMIT |
| **Data entities** | `inventory` {item_id, qty, min_threshold, max_threshold, last_updated} |

### M08 — Audit Log Module

| | |
|---|---|
| **Màn hình** | W18 |
| **Chức năng** | Append-only log mọi thao tác — không UPDATE/DELETE kể cả Admin |
| **API endpoints** | `GET /audit-logs?entity_id=&actor_id=&from=&to=` |
| **Data entity** | `audit_logs` {id, actor_id, action_type, entity_type, entity_id, old_value, new_value, created_at} |

### M09 — Dashboard Module

| | |
|---|---|
| **Màn hình** | W01–W12 |
| **Chức năng** | 5 ROW KPI song song; drill-down pages; bản đồ nhiệt; polling 30s hoặc WebSocket sensor |
| **API endpoints** | `GET /dashboard/summary` · `GET /dashboard/sensors` · `GET /dashboard/alerts` · `GET /dashboard/map` |
| **Fallback** | Nếu Sensor Gateway down → trả partial data + warning, không block toàn dashboard |

### M10 — RBAC Module

| | |
|---|---|
| **Roles** | `ADMIN`, `MANAGER`, `THU_KHO`, `VIEWER` |
| **Cơ chế** | JWT Bearer token; middleware kiểm tra role trước mọi API; PDA role bị lock một số endpoint |
| **Data entity** | `users` {id, username, role, is_active, created_at} |

### M11 — Offline Sync Module

| | |
|---|---|
| **Scope** | Kiểm kê (bắt buộc offline); scan QR nhập/xuất (khuyến khích offline) |
| **Cơ chế** | IndexedDB local queue trên PDA browser → batch POST khi phát hiện LAN |
| **Conflict** | Server-side detection: nếu item đã SUBMITTED → reject với 409 + hướng dẫn |

### M12 — Sensor Integration Module

| | |
|---|---|
| **Sensors** | Nhiệt độ (°C), Độ ẩm (%), PCCN (0/1), Camera counter (người) |
| **Protocol** | Sensor Gateway → MQTT/REST → API → time-series DB |
| **Data entity** | `sensor_readings` {sensor_id, type, value, location_id, recorded_at} |

### M14 — Reports Module

| Báo cáo | API | Output |
|---|---|---|
| Tổng hợp mã chuẩn | `GET /reports/catalog-standard` | Excel/PDF |
| Giá trị tồn kho | `GET /reports/inventory-value` | Excel/PDF async |
| Tồn theo vị trí | `GET /reports/location` | Excel/PDF async |
| Lịch sử mã hàng | `GET /reports/item-history/{catalog_ext_id}` | Excel/PDF |

### M15 — Price History Module

| | |
|---|---|
| **Data entity** | `catalog_price_history` {id, catalog_extension_id, unit_price, effective_from, effective_to, source, created_by} |
| **Trigger** | Auto-insert khi submit phiếu nhập với giá khác giá hiện tại (RULE_29) |
| **Append-only** | Không UPDATE/DELETE bản ghi giá cũ (RULE_27) |

---

## 2. DATA ENTITIES

### Core Entities

```
items
  id                    UUID PK
  catalog_extension_id  FK → catalog_extensions
  serial_number         STRING optional unique
  qr_code               STRING unique
  status                ENUM [PENDING_QR, ACTIVE, IN_TRANSIT, MAINTENANCE, DISPOSED]
  item_type_tag         ENUM [THUONG_XUYEN, DOT_XUAT, DU_PHONG]
  created_at, updated_at

inventory
  id                    UUID PK
  item_id               FK → items unique
  qty                   INTEGER >= 0
  min_threshold         INTEGER optional
  max_threshold         INTEGER optional
  last_updated          TIMESTAMP

item_locations
  id                    UUID PK
  item_id               FK → items
  location_id           FK → levels
  assigned_at           TIMESTAMP
  assigned_by           FK → users

receipts (phiếu nhập)
  id                    UUID PK
  receipt_no            STRING unique generated
  source                STRING (NCC / đơn vị)
  status                ENUM [DRAFT, OPEN, SCANNING, SCAN_DONE, SUBMITTED, VOIDED]
  created_by            FK → users
  submitted_by          FK → users optional
  submitted_at          TIMESTAMP optional
  created_at, updated_at

receipt_items
  id                    UUID PK
  receipt_id            FK → receipts
  catalog_extension_id  FK → catalog_extensions
  qty_requested         INTEGER
  qty_scanned           INTEGER default 0
  unit_price            DECIMAL (RULE_29)

issues (phiếu xuất)
  id                    UUID PK
  issue_no              STRING unique generated
  receiver_unit         STRING
  status                ENUM [DRAFT, OPEN, SCANNING, SCAN_DONE, SUBMITTED, VOIDED]
  created_by, submitted_by, voided_by FK → users optional
  created_at, updated_at

issue_items
  id           UUID PK
  issue_id     FK → issues
  catalog_extension_id FK → catalog_extensions
  qty_requested INTEGER
  qty_actual    INTEGER default 0

catalog_standards
  id       UUID PK
  code     STRING(11) unique  -- A.xx.xx.xx.xx.xxx
  name     STRING
  level    INTEGER
  parent_id FK → catalog_standards optional
  is_active BOOLEAN

catalog_extensions
  id                  UUID PK
  standard_id         FK → catalog_standards
  extension_slug      STRING(3)  -- auto NNN
  full_code           STRING unique generated
  name                STRING
  unit                STRING
  item_type_tag       ENUM [THUONG_XUYEN, DOT_XUAT, DU_PHONG]
  spec_notes          TEXT optional
  is_active           BOOLEAN
  created_at, updated_at

catalog_price_history
  id                    UUID PK
  catalog_extension_id  FK → catalog_extensions
  unit_price            DECIMAL
  effective_from        DATE
  effective_to          DATE optional  -- NULL = giá hiện tại
  source                ENUM [MANUAL, RECEIPT]
  created_by            FK → users
  created_at            TIMESTAMP  -- append-only, không updated_at

users
  id         UUID PK
  username   STRING unique
  password_hash STRING
  full_name  STRING
  role       ENUM [ADMIN, MANAGER, THU_KHO, VIEWER]
  is_active  BOOLEAN
  created_at, updated_at

audit_logs
  id           UUID PK
  actor_id     FK → users
  action_type  ENUM [RECEIPT_CREATED, RECEIPT_SUBMITTED, ITEM_SCANNED, ITEM_ACTIVATED,
                     ISSUE_CREATED, ISSUE_SUBMITTED, ISSUE_VOIDED,
                     INVENTORY_ADJUSTED, SEEDING_IMPORT, ITEM_ACTIVATED_BY_SEEDING,
                     PRICE_UPDATED, CATALOG_IMPORTED, USER_CREATED]
  entity_type  STRING
  entity_id    UUID
  old_value    JSON optional
  new_value    JSON optional
  created_at   TIMESTAMP  -- append-only

seeding_batches
  id           UUID PK
  import_date  TIMESTAMP
  imported_by  FK → users
  total_items  INTEGER
  notes        STRING optional
  created_at

zones / aisles / shelves / levels  (cấu trúc kho 4 cấp)
  id, name, parent_id, capacity, created_at, updated_at

sensor_readings
  id          UUID PK
  sensor_id   STRING
  type        ENUM [TEMPERATURE, HUMIDITY, PCCN, COUNTER]
  value       DECIMAL
  location_id FK → zones optional
  recorded_at TIMESTAMP

inventory_sessions (kiểm kê)
  id          UUID PK
  scope_type  ENUM [ALL, ZONE, CATEGORY]
  scope_id    UUID optional
  status      ENUM [IN_PROGRESS, CLOSED]
  created_by  FK → users
  closed_at   TIMESTAMP optional
  snapshot_at TIMESTAMP
  created_at
```

---

## 3. BUSINESS RULES REGISTRY

### Nhóm: Bất biến hệ thống

| Rule | Nội dung | Màn hình |
|---|---|---|
| **RULE_01** | Mỗi thiết bị phải có QR Code duy nhất — không được trùng | P04, P05 |
| **RULE_02** | Số lượng xuất ≤ số lượng tồn hiện tại | P11 |
| **RULE_03** | Không thể xuất thiết bị đã đánh dấu Lỗi/Hỏng | P09, P10 |
| **RULE_04** | Bước "Quét QR xác nhận" (P10) không được bỏ qua — không có nút Skip | P10 |
| **RULE_05** | Phiếu nhập/xuất đã Submit không được sửa/xóa | W14, W16 |
| **RULE_07** | Audit Log là append-only — không update, không delete, kể cả Admin | DB level |
| **RULE_08** | Không thể xóa Khu/Dãy/Kệ/Tầng khi còn thiết bị bên trong | A01 |
| **RULE_09** | Không thể xóa QR Code của thiết bị còn trong kho (tồn > 0) | A07 |
| **RULE_13** | Số lượng tồn không được xuống âm | P11 |
| **RULE_22** | Xuất kho làm qty=0 → AUTO xóa item_locations. Xuất một phần → giữ vị trí | Submit |

### Nhóm: RBAC

| Rule | Nội dung |
|---|---|
| **RULE_10** | Thủ kho chỉ thấy phiếu của mình; Manager thấy tất cả |
| **RULE_11** | Viewer chỉ có quyền GET — không ghi bất kỳ thứ gì |
| **RULE_30** | PDA chỉ thấy phiếu status=OPEN trở lên. Không thấy DRAFT |
| **RULE_31** | PDA không được thêm/xóa hạng mục trong phiếu — chỉ cập nhật scan |
| **RULE_32** | Số serial đã quét ≤ SL yêu cầu trong phiếu |
| **RULE_33** | Chỉ PC Web (W14, W16) mới Submit hoặc Void phiếu — PDA không có quyền này |

### Nhóm: Catalog & Giá

| Rule | Nội dung |
|---|---|
| **RULE_15** | Mã mở rộng phải bắt đầu bằng mã chuẩn cha tương ứng |
| **RULE_16** | Không được tạo/sửa/xóa mã chuẩn cấp trên — chỉ Admin import file |
| **RULE_17** | Không xóa mã mở rộng nếu còn thiết bị gắn với mã đó |
| **RULE_18** | Mọi thiết bị nhập kho phải gắn mã mở rộng hợp lệ |
| **RULE_19** | Báo cáo lên cấp trên chỉ dùng mã chuẩn 11 ký tự (aggregate SL) |
| **RULE_20** | Extension slug = 3 chữ số, auto-increment — người dùng không tự nhập |
| **RULE_21** | Thiết bị không tìm được mã chuẩn → BLOCK nhập kho |
| **RULE_24** | Tạo mã mở rộng phải khai báo item_type_tag + giá ban đầu |
| **RULE_27** | Lịch sử giá append-only: không UPDATE/DELETE bản ghi giá cũ |
| **RULE_28** | Báo cáo dùng giá hiện tại (effective_to IS NULL); lịch sử dùng giá tại thời điểm |
| **RULE_29** | Nhập kho bắt buộc nhập đơn giá; nếu giá thay đổi → auto INSERT price_history trong TX-01 |

### Nhóm: Báo cáo & Dashboard

| Rule | Nội dung |
|---|---|
| **RULE_25** | Báo cáo W20 chỉ tính items.status=ACTIVE |
| **RULE_26** | Báo cáo W21: dòng Tổng phải bằng tổng dòng con, validate server-side |

### Nhóm: Alert

| Rule | Nội dung |
|---|---|
| **RULE_12** | Kiểm kê đang chạy: không thể xuất kho trên cùng phạm vi |
| **RULE_14** | PCCN trigger → alert ngay lập tức, không delay |
| **RULE_23** | Manager có thể Void phiếu đã SUBMITTED — tạo TX-05 hoàn tác, ghi audit_log ISSUE_VOIDED |

### Nhóm: Warehouse Seeding

| Rule | Nội dung |
|---|---|
| **RULE_34** | Excel import: catalog_extension_id phải tồn tại; serial unique; quantity > 0 |
| **RULE_35** | Items PENDING_QR chưa tính vào inventory.qty |
| **RULE_36** | Chỉ PDA gán vị trí → item ACTIVE (TX-08). Không bypass |
| **RULE_37** | PENDING_QR không hiển thị trong Dashboard KPI, W17, W19–W22, P18 |

---

## 4. ACID TRANSACTION BOUNDARIES

| TX | Luồng | Thao tác trong 1 transaction |
|---|---|---|
| **TX-01** | Submit phiếu nhập | UPDATE inventory.qty+ · INSERT item_locations · UPDATE receipt.status=SUBMITTED · INSERT receipt_items · INSERT catalog_price_history (nếu giá đổi) · INSERT audit_log |
| **TX-02** | Submit phiếu xuất | UPDATE inventory.qty− · DELETE item_locations (nếu qty=0) · UPDATE issue.status=SUBMITTED · INSERT audit_log |
| **TX-03** | Tạo QR mới | INSERT items · INSERT qr_codes · INSERT audit_log |
| **TX-04** | Đóng phiên kiểm kê | UPDATE inventory (adjust) · UPDATE session.status=CLOSED · INSERT audit_log |
| **TX-05** | Void phiếu | UPDATE receipt/issue.status=VOIDED · INSERT audit_log VOIDED |
| **TX-06** | Cập nhật giá catalog | INSERT catalog_price_history (new) · UPDATE catalog_price_history.effective_to (old) |
| **TX-07** | Tạo mã mở rộng mới | INSERT catalog_extensions · INSERT catalog_price_history (giá ban đầu) · INSERT audit_log |
| **TX-08** | PDA gán vị trí (Seeding) | UPDATE items.status=ACTIVE · INSERT inventory · INSERT item_locations · INSERT audit_log |

---

## 5. TRIGGER FUNCTIONS (Pseudocode)

### T-01: Auto Alert khi tồn thấp
```
AFTER UPDATE inventory WHERE qty CHANGED:
  IF qty <= min_threshold AND qty > 0:
    INSERT alerts {type: LOW_STOCK, item_id, qty, threshold: min_threshold}
  IF qty == 0:
    INSERT alerts {type: OUT_OF_STOCK, item_id}
```

### T-02: Auto xóa item_locations khi qty=0 (RULE_22)
```
AFTER TX-02 COMMIT:
  SELECT items WHERE inventory.qty = 0 AND item_locations EXISTS
  FOR EACH item:
    DELETE item_locations WHERE item_id = item.id
    -- Nếu fail: log error, add to cleanup_queue (T-01 gap)
```

### T-03: Auto price history khi submit nhập (RULE_29)
```
ON POST /receipts/{id}/submit:
  FOR EACH receipt_item:
    current_price = SELECT unit_price FROM catalog_price_history 
                    WHERE catalog_extension_id = X AND effective_to IS NULL
    IF receipt_item.unit_price != current_price:
      WITHIN TX-01:
        UPDATE catalog_price_history SET effective_to = TODAY - 1 WHERE effective_to IS NULL
        INSERT catalog_price_history {unit_price: new, effective_from: TODAY, source: RECEIPT}
```

### T-04: Alert PCCN ngay lập tức (RULE_14)
```
ON sensor_readings INSERT WHERE type = PCCN AND value = 1:
  IMMEDIATELY INSERT alerts {type: FIRE_ALARM, sensor_id, location_id}
  PUSH notification to all MANAGER + ADMIN online sessions
```

---

## 6. VALIDATION LOGIC

| Field | Rule |
|---|---|
| `serial_number` | Regex: `^[A-Z0-9\-]{3,50}$` · unique trong items |
| `unit_price` | DECIMAL(15,2) · > 0 · bắt buộc khi nhập kho |
| `catalog_extension slug` | `^\d{3}$` · auto-generated, không nhận user input |
| `catalog_standard code` | `^[A-Z]\.\d{2}\.\d{2}\.\d{2}\.\d{2}\.\d{3}$` (11 ký tự mẫu) |
| `quantity` | INTEGER · >= 1 khi nhập · >= 0 (tồn) |
| `Excel import file` | .xlsx/.xls only · max 10MB · max 10,000 rows |
| `location cascade` | Aisle phải thuộc Zone; Shelf phải thuộc Aisle; Level phải thuộc Shelf |
| `JWT token` | Expire 8h · refresh không quá 24h · revoke khi user bị deactivate |

---

## 7. STATE MACHINES

### Phiếu nhập / Phiếu xuất (chung)

```
DRAFT ──[PC chuyển OPEN]──► OPEN
OPEN ──[PDA bắt đầu scan]──► SCANNING
SCANNING ──[PDA báo xong]──► SCAN_DONE
SCAN_DONE ──[PC submit]──► SUBMITTED
SUBMITTED ──[Manager void]──► VOIDED
DRAFT ──[PC xóa]──► [*]
```

### Item

```
[*] ──[Seeding PDA assign]──► ACTIVE (từ PENDING_QR)
[*] ──[Receipt Submit TX-01]──► ACTIVE (nhập kho thường)
ACTIVE ──[Xuất hết qty=0]──► [*] (item_locations xóa)
ACTIVE ──[Đánh dấu lỗi]──► MAINTENANCE
ACTIVE ──[Xuất thanh lý]──► DISPOSED
```

### Phiên kiểm kê

```
[*] ──[Tạo phiên]──► IN_PROGRESS
IN_PROGRESS ──[Đóng phiên]──► CLOSED
IN_PROGRESS ──[Manager force-close]──► CLOSED [GAP T-02 cần xử lý]
```

---

*Tài liệu này là output Sprint 7 — Đóng gói đặc tả sản phẩm*  
*Ngày tạo: 2026-05-04 | Đọc cùng: `MVP_Spec.md`, `S5_detailed_dataflow.md`*
