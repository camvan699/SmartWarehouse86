# S5 — Detailed Dataflow Design

> **Loại tài liệu:** Detailed Dataflow (Sprint 5)  
> **Input từ:** `S4a_user_journey_screenlist.md` + `S4b_wireframe_validation_rules.md`  
> **Ngày tạo:** 2026-05-01 | **Trạng thái:** Hoàn thành  
> **Tham chiếu bởi:** Sprint 6 — Architecture & Execution

---

## 1. SEQUENCE DIAGRAMS — TỪNG LUỒNG THEO ROLE

> **Nguyên tắc:** Mỗi diagram chỉ vẽ 1 luồng. Phân nhánh rõ `alt/else` cho Happy Path và Exception Path.  
> **Ký hiệu:** Actor → API → DB → External

---

### 📥 1.1 Luồng Nhập Kho — PC+PDA Hybrid

> **Vai trò:** PC (W14) tạo phiếu + quản lý hạng mục + Submit. PDA (P03–P07) scan serial vật lý.

```mermaid
sequenceDiagram
    participant PC as PC Web W13 W14
    participant API as API Server
    participant DB as Database
    participant PDA as PDA P03-P07
    participant AL as Audit Log

    Note over PC,DB: PHASE 1 - PC tao phieu
    PC->>API: POST /receipts {source, items:[{catalog_ext_id, qty, unit_price}]}
    API->>DB: INSERT receipts status=DRAFT
    API->>DB: INSERT receipt_items (catalog_ext_id, qty_required, unit_price)
    DB-->>API: receipt_id
    API-->>PC: 201 Created receipt_id

    PC->>API: PATCH /receipts/id {status: OPEN}
    API->>DB: UPDATE receipts status=OPEN
    API-->>PC: 200 Phieu hien thi tren PDA

    Note over PDA,DB: PHASE 2 - PDA scan vat ly (RULE_30, RULE_31)
    PDA->>API: GET /receipts?status=OPEN
    API->>DB: SELECT receipts WHERE status=OPEN RULE_30
    DB-->>API: danh sach phieu
    API-->>PDA: [{receipt_id, source, items_count, scanned_count}]

    PDA->>API: GET /receipts/id/items
    API-->>PDA: [{receipt_item_id, catalog_code, qty_required, qty_scanned, unit_price_suggest}]

    loop Moi item trong hang muc
        PDA->>API: GET /items?qr_code=XYZ
        alt QR da co trong DB
            API->>DB: SELECT catalog_price_history WHERE effective_to IS NULL
            DB-->>API: item info + gia hien tai
            API-->>PDA: item info + unit_price_suggest
        else QR chua co - tao moi
            PDA->>API: POST /items {catalog_extension_id, ...}
            API->>DB: INSERT items + qr_codes (RULE_18, RULE_21)
            DB-->>API: item_id
            API-->>PDA: QR moi
        end

        Note over PDA: RULE_32: so_da_quet phai nho hon qty_required moi cho phep
        PDA->>API: PATCH /receipt-items/id/scan {item_id, location_id}
        API->>DB: UPDATE receipt_items SET scanned_items+=1, location_id=Z
        DB-->>API: ok
        API-->>PDA: cap nhat thanh cong
    end

    PDA->>API: PATCH /receipts/id/status {status: SCAN_DONE}
    API->>DB: UPDATE receipts status=SCAN_DONE
    API-->>PDA: 200 Bao PC kiem tra

    Note over PC,AL: PHASE 3 - PC review va submit (RULE_33)
    PC->>API: GET /receipts/id (realtime poll hoac WebSocket)
    API-->>PC: receipt voi scanned_items, serial, location tung item

    PC->>API: POST /receipts/id/submit
    API->>DB: BEGIN TRANSACTION TX-01
    API->>DB: UPDATE receipts status=SUBMITTED
    API->>DB: UPDATE inventory SET qty=qty+scanned_qty WHERE item_id=Y
    API->>DB: UPDATE item_locations SET location_id=Z

    loop Kiem tra gia catalog (RULE_29)
        API->>DB: SELECT unit_price FROM catalog_price_history WHERE effective_to IS NULL
        alt Gia khac hien tai
            API->>DB: UPDATE catalog_price_history SET effective_to=today-1
            API->>DB: INSERT catalog_price_history {unit_price, source=RECEIPT, receipt_id}
        end
    end

    API->>AL: INSERT audit_log action=RECEIPT_SUBMIT
    API->>DB: COMMIT
    API-->>PC: 200 Phieu nhap hoan tat + PDF URL
    Note over PC,AL: ACID - Ton kho tang, gia catalog cap nhat, audit log - RULE_07
```

**Exception Paths:**

| Tình huống | API Response | Hành động |
|---|---|---|
| PDA cố quét nhiều hơn SL yêu cầu | 422 RULE_32 | Hiển thị: "Số lượng quét đã đủ — không thể thêm" |
| Thiết bị không có mã catalog | 422 RULE_21 | Hiển thị: "Không tìm thấy mã chuẩn — liên hệ Admin" |
| Mất kết nối PDA khi scan | PDA giữ local queue | Sync khi có LAN (xem 1.6 Offline Sync) |
| PC muốn sửa phiếu sau SCAN_DONE | PATCH /receipts/id {status: OPEN} | Phải được Manager approve |


---

### 📤 1.2 Luồng Xuất Kho — PC+PDA Hybrid

> **Vai trò:** PC (W16) tạo phiếu + Submit. PDA (P08–P12) đến kệ quét QR xác nhận lấy đúng hàng.

```mermaid
sequenceDiagram
    participant PC as PC Web W15 W16
    participant API as API Server
    participant DB as Database
    participant PDA as PDA P08-P12
    participant AL as Audit Log

    Note over PC,DB: PHASE 1 - PC tao phieu xuat
    PC->>API: POST /issues {receiver, items:[{catalog_ext_id, qty_required}]}
    API->>DB: SELECT inventory + item_locations de suggest vi tri
    API->>DB: INSERT issues status=DRAFT
    API->>DB: INSERT issue_items {catalog_ext_id, qty_required, location_suggest}
    DB-->>API: issue_id
    API-->>PC: 201 Created issue_id + location_suggest moi hang muc

    PC->>API: PATCH /issues/id {status: OPEN}
    API->>DB: UPDATE issues status=OPEN
    API-->>PC: 200 Phieu hien thi tren PDA

    Note over PDA,DB: PHASE 2 - PDA di lay hang (RULE_30, RULE_31)
    PDA->>API: GET /issues?status=OPEN
    API->>DB: SELECT issues WHERE status=OPEN AND assigned_to=user_id RULE_30
    DB-->>API: danh sach phieu xuat
    API-->>PDA: [{issue_id, receiver, items_count, done_count}]

    PDA->>API: GET /issues/id/items
    API-->>PDA: [{issue_item_id, catalog_code, qty_required, location_suggest}]

    loop Moi hang muc trong phieu
        Note over PDA: PDA di chuyen den vi tri location_suggest

        PDA->>API: POST /issues/id/items/scan {qr_code, issue_item_id}
        API->>DB: SELECT items WHERE qr_code=X
        alt QR khop catalog dung
            DB-->>API: item khop
            API-->>PDA: 200 MATCH - cho phep lay hang
        else QR sai hang - RULE_04
            API-->>PDA: 422 SAI THIET BI - quet lai
        end

        Note over PDA: RULE_32: qty_actual phai nho hon hoac bang qty_required
        PDA->>API: PATCH /issue-items/id/scan {qty_actual, item_id}
        API->>DB: UPDATE issue_items SET qty_actual=X item_id=Y scan_status=DONE
        DB-->>API: ok
        API-->>PDA: cap nhat thanh cong
    end

    PDA->>API: PATCH /issues/id/status {status: SCAN_DONE}
    API->>DB: UPDATE issues status=SCAN_DONE
    API-->>PDA: 200 Bao PC kiem tra

    Note over PC,AL: PHASE 3 - PC review va submit (RULE_33)
    PC->>API: GET /issues/id
    API-->>PC: issue voi qty_actual serial tung item tong hop

    PC->>API: POST /issues/id/submit
    API->>DB: BEGIN TRANSACTION TX-02
    API->>DB: SELECT inventory WHERE item_id=Y FOR UPDATE
    API->>DB: UPDATE issues status=SUBMITTED
    API->>DB: UPDATE inventory SET qty=qty-qty_actual WHERE item_id=Y RULE_02 RULE_13

    loop Moi item co qty=0 sau khi xuat
        API->>DB: DELETE item_locations WHERE item_id=Y RULE_22
    end

    API->>AL: INSERT audit_log action=ISSUE_SUBMIT
    API->>DB: COMMIT
    API-->>PC: 200 Phieu xuat hoan tat + PDF URL

    Note over API,DB: Alert Engine chay SAU commit - khong trong TX
    API->>DB: CHECK inventory thresholds RULE_02
    Note over PC,AL: ACID - Ton kho giam, vi tri clear neu het, audit log - RULE_07
```

**Exception Paths:**

| Tình huống | API Response | Hành động |
|---|---|---|
| Thiết bị bị đánh dấu Lỗi/Hỏng | 422 RULE_03 | Hiện thông báo, không cho add vào phiếu |
| Kiểm kê đang chạy trên cùng khu | 409 RULE_12 | Block tạo phiếu xuất, hiện phiên kiểm kê đang chạy |
| Race condition: 2 PDA xuất cùng 1 thiết bị | FOR UPDATE lock — 1 PDA thắng, 1 PDA nhận 422 RULE_13 | PDA thua: báo lỗi tồn không đủ |

---

### 🔍 1.3 Luồng Kiểm Kê (Thủ kho PDA — Offline-first)

```mermaid
sequenceDiagram
    participant TK as Thu kho PDA
    participant LOCAL as PDA Local DB
    participant API as API Server
    participant DB as Database
    participant AL as Audit Log

    TK->>API: POST /stocktakes pham vi khu chung loai
    API->>DB: BEGIN TRANSACTION
    API->>DB: INSERT stocktakes status=IN_PROGRESS
    API->>DB: INSERT stocktake_snapshot ton kho hien tai
    API->>DB: COMMIT
    API-->>TK: stocktake_id va snapshot data
    TK->>LOCAL: Luu snapshot vao local DB

    Note over TK,LOCAL: PDA lam viec OFFLINE hoan toan

    loop Quet tung thiet bi offline
        TK->>LOCAL: SCAN qr_code ghi nhan vao local queue
        LOCAL-->>TK: realtime diff scanned vs snapshot
    end

    Note over TK,API: Khi co LAN Sync batch

    TK->>API: POST /stocktakes/id/sync batch QR da quet timestamp
    API->>DB: UPSERT stocktake_scans per item
    DB-->>API: ok
    API-->>TK: server side diff thua thieu khop

    TK->>API: POST /stocktakes/id/discrepancies nguyen nhan chenh lech
    API->>DB: UPDATE stocktake_discrepancies item_id reason noted_by

    TK->>API: POST /stocktakes/id/close
    API->>DB: BEGIN TRANSACTION
    API->>DB: UPDATE stocktakes SET status=CLOSED
    API->>DB: UPDATE inventory dieu chinh ton theo thuc te
    API->>AL: INSERT audit_logs action=STOCKTAKE_CLOSE
    API->>DB: COMMIT
    DB-->>API: ok
    API-->>TK: 200 OK phien dong bien ban san sang
    Note over TK,AL: ACID Dieu chinh ton Audit Log atomic RULE_07
```

**Offline Conflict Resolution (RULE_12):**
```
Neu 2 PDA sync cung 1 item trong cung 1 phien kiem ke:
  Timestamp NHO HON (scan truoc) = chap nhan
  Timestamp LON HON (scan sau) = override
  Ghi ca 2 vao stocktake_scan_history de audit
```

---

### 📊 1.4 Luồng Dashboard (Browser — API — DB — Sensor)

```mermaid
sequenceDiagram
    participant MGR as Manager C-level Browser
    participant API as API Server
    participant DB as Database
    participant SENSOR as Sensor Gateway

    MGR->>API: GET /dashboard Authorization Bearer token
    API->>DB: RBAC check RULE_10 Manager hoac C-level moi duoc

    MGR->>API: GET /dashboard/inventory tong ton gia tri
    API->>DB: SELECT inventory summary
    DB-->>API: inventory data

    MGR->>API: GET /dashboard/alerts ton thap cao het han ton lau
    API->>DB: SELECT alerts
    DB-->>API: alerts data

    MGR->>API: GET /dashboard/capacity khu day ke
    API->>DB: SELECT warehouse capacity
    DB-->>API: capacity data

    MGR->>API: GET /dashboard/sensors
    API->>SENSOR: GET /sensors/latest nhiet do do am PCCN counter
    SENSOR-->>API: sensor readings

    API-->>MGR: 200 dashboard payload aggregated
    Note over MGR,SENSOR: Dashboard READ ONLY RULE_11

    alt Click drill-down the KPI
        MGR->>API: GET /dashboard/inventory?group=catalog_standard
        API->>DB: SELECT SUM qty GROUP BY catalog_standard_code RULE_19
        DB-->>API: data
        API-->>MGR: drill-down data
    end
```

---

### 🗂️ 1.5 Luồng Catalog Management (Admin Web)

```mermaid
sequenceDiagram
    participant ADMIN as Admin Browser
    participant API as API Server
    participant DB as Database
    participant AL as Audit Log

    Note over ADMIN,AL: Import danh muc chuan cap tren
    ADMIN->>API: POST /catalog/standard/import file Excel CSV
    API->>API: Parse va Validate format
    API->>DB: BEGIN TRANSACTION
    API->>DB: UPSERT catalog_standards code name catalog_year RULE_16
    API->>AL: INSERT audit_logs action=CATALOG_IMPORT
    API->>DB: COMMIT
    API-->>ADMIN: 200 OK imported-N skipped-M

    Note over ADMIN,AL: Tao ma mo rong don vi
    ADMIN->>API: POST /catalog/extensions parent_code name spec_notes
    API->>DB: SELECT catalog_standards WHERE code=parent_code
    alt parent_code ton tai RULE_15
        API->>DB: SELECT MAX extension_number WHERE parent_code=X
        API->>DB: BEGIN TRANSACTION
        API->>DB: INSERT catalog_extensions extension_number=MAX+1 RULE_20
        API->>AL: INSERT audit_logs action=CATALOG_CREATE
        API->>DB: COMMIT
        DB-->>API: new extension full_code
        API-->>ADMIN: 201 Created full_code
    else parent_code khong ton tai
        API-->>ADMIN: 422 RULE_15 Ma chuan cha khong ton tai
    end

    Note over ADMIN,AL: Xoa ma mo rong
    ADMIN->>API: DELETE /catalog/extensions/id
    API->>DB: SELECT COUNT items WHERE catalog_extension_id=id
    alt Con thiet bi gan ma nay
        API-->>ADMIN: 409 RULE_17 Khong the xoa con thiet bi
    else Khong co thiet bi
        API->>DB: DELETE catalog_extensions WHERE id=X
        API-->>ADMIN: 200 OK
    end
```

---

### 🔄 1.6 Luồng Offline Sync (PDA Queue — LAN — Server)

```mermaid
sequenceDiagram
    participant TK as Thu kho PDA
    participant LOCAL as PDA Queue
    participant SYNC as Sync Engine
    participant API as API Server
    participant DB as Database

    Note over TK,LOCAL: Offline thao tac ghi vao local queue
    TK->>LOCAL: ENQUEUE action type payload timestamp device_id

    Note over LOCAL,API: Khi co LAN Auto sync trigger

    SYNC->>LOCAL: DEQUEUE pending actions order by timestamp ASC
    SYNC->>API: POST /sync/batch actions device_id last_sync_at

    loop Moi action trong batch
        API->>DB: VALIDATE action kiem tra ton quyen rule
        alt Action hop le
            API->>DB: APPLY action INSERT hoac UPDATE
            API->>DB: INSERT audit_log
            API-->>SYNC: action_id ok
        else Action conflict ton khong du
            API-->>SYNC: action_id error RULE_13 ton am
        end
    end

    API-->>SYNC: batch_result ok errors
    SYNC->>LOCAL: MARK applied actions as SYNCED
    SYNC->>LOCAL: MARK failed actions as ERROR
    SYNC-->>TK: Sync xong X thanh cong Y loi
```

---

### 🔄 1.7 Luồng Hủy Phiếu Đã Submit — VOID (Manager Web)

> Áp dụng cho cả Phiếu Nhập và Phiếu Xuất. Chỉ MANAGER / ADMIN được thực hiện.

```mermaid
sequenceDiagram
    participant MGR as Manager Browser
    participant API as API Server
    participant DB as Database
    participant AL as Audit Log

    MGR->>API: POST /receipts/id/void hoac /issues/id/void reason=ly_do_bat_buoc
    API->>DB: SELECT status WHERE id=X
    alt Phieu khong o trang thai SUBMITTED
        API-->>MGR: 409 Chi co the void phieu da SUBMITTED
    end

    API->>DB: RBAC check chi MANAGER hoac ADMIN RULE_23
    alt Role khong du quyen
        API-->>MGR: 403 RULE_23 Khong co quyen void
    end

    Note over API,DB: Kiem tra dieu kien truoc khi void

    alt Void Phieu NHAP
        API->>DB: SELECT receipt_items qty cho tung item
        API->>DB: SELECT inventory.qty FOR UPDATE tung item
        alt Co item nao inventory.qty nho hon receipt_qty
            API-->>MGR: 409 RULE_23 BLOCK ton hien tai khong du de hoan tac
            Note over API,MGR: Vi du hang da xuat het khong the void phieu nhap
        else Tat ca item du dieu kien
            API->>DB: BEGIN TRANSACTION
            API->>DB: UPDATE inventory SET qty=qty-receipt_qty tung item
            API->>DB: DELETE item_locations WHERE qty=0 sau khi tru
            API->>DB: UPDATE receipts SET status=VOIDED
            API->>AL: INSERT audit_logs action=RECEIPT_VOID reason old_qty new_qty
            API->>DB: COMMIT
            API-->>MGR: 200 OK Phieu nhap da VOIDED ton kho da hoan tac
        end
    else Void Phieu XUAT
        API->>DB: SELECT issue_items qty_actual va original_location cho tung item
        API->>DB: BEGIN TRANSACTION
        API->>DB: UPDATE inventory SET qty=qty+qty_actual tung item
        API->>DB: INSERT item_locations khoi phuc vi tri goc cua phieu xuat
        API->>DB: UPDATE issues SET status=VOIDED
        API->>AL: INSERT audit_logs action=ISSUE_VOID reason old_qty new_qty
        API->>DB: COMMIT
        API-->>MGR: 200 OK Phieu xuat da VOIDED ton kho va vi tri da khoi phuc
    end
```

**Điều kiện BLOCK — không thể VOID:**

| Tình huống | Lý do BLOCK | Giải pháp thay thế |
|---|---|---|
| Phiếu nhập VOID nhưng hàng đã bị xuất đi (tồn < số đã nhập) | Không thể trừ tồn về âm — RULE_13 | Lập phiếu điều chỉnh thủ công |
| Người dùng là THU_KHO | Không đủ quyền — RULE_23 | Liên hệ Manager |
| Lý do void bị để trống | Bắt buộc nhập lý do | Nhập lý do trước khi xác nhận |

---

## 2. STATE MACHINES (MÁY TRẠNG THÁI)

---

### 2.1 State Machine: Phiếu Nhập Kho

```mermaid
stateDiagram-v2
    [*] --> DRAFT : PC Web tao phieu (W14)
    DRAFT --> OPEN : PC chuyen sang OPEN
    DRAFT --> CANCELLED : PC huy draft
    OPEN --> SCANNING : PDA bat dau quet
    SCANNING --> SCAN_DONE : PDA bao hoan tat
    SCAN_DONE --> SUBMITTED : PC Web submit RULE_33
    SCAN_DONE --> OPEN : PC mo lai de PDA quet them
    SUBMITTED --> VOIDED : Manager void RULE_23
    SUBMITTED --> [*] : Immutable RULE_05
    VOIDED --> [*] : Ton kho da hoan tac

    note right of OPEN
        PDA co the thay phieu nay
        PDA bat dau quet hang
    end note
    note right of SCAN_DONE
        PDA bao xong - cho PC review
        PC moi co the submit
    end note
    note right of SUBMITTED
        Immutable voi moi role
        Chi Manager duoc VOID
    end note
```

| Trạng thái | Người trigger | API Endpoint | ACID |
|---|---|---|---|
| `DRAFT` → `OPEN` | **PC Web** | `PATCH /receipts/{id} {status:OPEN}` | Phiếu hiện lên PDA |
| `OPEN` → `SCANNING` | PDA (auto khi bắt đầu scan) | `PATCH /receipts/{id}/status` | — |
| `SCANNING` → `SCAN_DONE` | **PDA** (P07) | `PATCH /receipts/{id}/status {status:SCAN_DONE}` | Gửi thông báo PC |
| `SCAN_DONE` → `SUBMITTED` | **PC Web** (RULE_33) | `POST /receipts/{id}/submit` | Tồn+ + Vị trí + Price history + AuditLog (TX-01) |
| `DRAFT` → `CANCELLED` | PC Web | `DELETE /receipts/{id}` | Chỉ xóa draft |
| `SUBMITTED` → `VOIDED` | **Manager / Admin** | `POST /receipts/{id}/void` | Kiểm tra tồn + Tồn- + AuditLog (TX-06) |

---

### 2.2 State Machine: Phiếu Xuất Kho

```mermaid
stateDiagram-v2
    [*] --> DRAFT : PC Web tao phieu (W16)
    DRAFT --> OPEN : PC chuyen sang OPEN
    DRAFT --> CANCELLED : PC huy draft
    OPEN --> SCANNING : PDA bat dau lay hang
    SCANNING --> SCAN_DONE : PDA bao hoan tat
    SCAN_DONE --> SUBMITTED : PC Web submit RULE_33
    SCAN_DONE --> OPEN : PC mo lai de PDA quet them
    SUBMITTED --> VOIDED : Manager void RULE_23
    SUBMITTED --> [*] : Immutable RULE_05
    VOIDED --> [*] : Ton kho hoan tac vi tri khoi phuc
```

| Trạng thái | Trigger | Ràng buộc |
|---|---|---|
| `DRAFT` | **PC Web** tạo | Có thể sửa hạng mục tự do |
| `OPEN` | **PC Web** chuyển | PDA thấy phiếu và bắt đầu đi lấy hàng |
| `SCANNING` | PDA bắt đầu scan | PDA đang thực hiện |
| `SCAN_DONE` | **PDA** (P12) báo xong | PC nhận thông báo để review |
| `SUBMITTED` | **PC Web** (RULE_33) | RULE_04: phải đã quét QR; RULE_02: qty ≤ tồn |
| `CANCELLED` | PC Web hủy thủ công | Chỉ khi DRAFT — không ảnh hưởng tồn kho |
| `VOIDED` | **Manager / Admin** | RULE_23: kèm lý do bắt buộc; tồn được hoàn trả; vị trí được khôi phục |

---

### 2.3 State Machine: Phiên Kiểm Kê

```mermaid
stateDiagram-v2
    [*] --> CREATED : Tao phien kiem ke va snapshot
    CREATED --> IN_PROGRESS : Bat dau quet QR
    IN_PROGRESS --> IN_PROGRESS : Sync batch lap lai
    IN_PROGRESS --> CLOSED : Thu kho dong phien
    CLOSED --> [*] : Immutable
```

| Rule | Áp dụng tại |
|---|---|
| RULE_12: Không thể xuất kho trên khu đang kiểm kê | Khi CREATE stocktake + khi tạo phiếu xuất |
| Tồn kho được điều chỉnh khi CLOSE | ACID: adjust inventory + audit log |

---

### 2.4 State Machine: Thiết Bị (Item)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE : Nhap kho lan dau
    ACTIVE --> IN_TRANSIT : Phieu xuat SUBMITTED
    ACTIVE --> MAINTENANCE : Admin danh dau bao tri
    ACTIVE --> DISPOSED : Admin danh dau thanh ly
    MAINTENANCE --> ACTIVE : Bao tri xong
    DISPOSED --> [*] : Khong the hoan tac
```

> **Ghi chú:** Thiết bị ở trạng thái `IN_TRANSIT` (phiếu xuất đã SUBMITTED) không thể quay về `ACTIVE` vì RULE_05 — phiếu đã SUBMITTED là immutable.

| Ràng buộc |
|---|
| RULE_03: Thiết bị `MAINTENANCE` hoặc `DISPOSED` không thể thêm vào phiếu xuất |
| RULE_09: Không thể xóa QR của thiết bị `ACTIVE` hoặc `IN_TRANSIT` |

---

### 2.5 State Machine: Mã Catalog Extension

```mermaid
stateDiagram-v2
    [*] --> ACTIVE : Admin tao auto increment
    ACTIVE --> DEPRECATED : Admin deactivate khi ton bang 0 RULE_17
    DEPRECATED --> [*] : Giu lai trong DB cho audit history
```

---

## 3. ACID TRANSACTION BOUNDARIES

> **Nguyên tắc:** Các hành động trong cùng 1 boundary phải thành công hoàn toàn hoặc rollback hoàn toàn. Không được để trạng thái "nửa vời".

| Transaction | Hành động trong 1 DB Transaction | Trigger |
|---|---|---|
| **TX-01** Nhập kho Submit | PC Web gọi: `UPDATE receipts status=SUBMITTED` + `UPDATE inventory qty+=scanned_qty` + `UPDATE item_locations` + kiểm tra và cập nhật `catalog_price_history` nếu giá thay đổi (RULE_29) + `INSERT audit_log` | `POST /receipts/{id}/submit` (PC Web — W14) |
| **TX-02** Xuất kho Submit | PC Web gọi: `SELECT inventory FOR UPDATE` + `UPDATE inventory qty-=qty_actual` + `UPDATE issues status=SUBMITTED` + `DELETE item_locations WHERE qty=0` (RULE_22) + `INSERT audit_log` | `POST /issues/{id}/submit` (PC Web — W16) |
| **TX-03** Kiểm kê Tạo | `INSERT stocktakes` + `INSERT stocktake_snapshot` (ảnh chụp tồn kho hiện tại) | `POST /stocktakes` |
| **TX-04** Kiểm kê Đóng phiên | `UPDATE stocktakes status=CLOSED` + `UPDATE inventory` (điều chỉnh theo thực tế) + `INSERT audit_log` | `POST /stocktakes/{id}/close` |
| **TX-05** Tạo Item + QR | `INSERT items` + `INSERT qr_codes` + `INSERT inventory qty=0` | `POST /items` (tạo mới) |
| **TX-06** Void Phiếu Nhập | `SELECT inventory FOR UPDATE` + kiểm tra qty ≥ receipt_qty (RULE_23) + `UPDATE inventory qty-=receipt_qty` + `DELETE item_locations WHERE qty=0` + `UPDATE receipts status=VOIDED` + `INSERT audit_log action=RECEIPT_VOID` | `POST /receipts/{id}/void` |
| **TX-07** Void Phiếu Xuất | `UPDATE inventory qty+=qty_actual` + `INSERT item_locations` (khôi phục vị trí gốc) + `UPDATE issues status=VOIDED` + `INSERT audit_log action=ISSUE_VOID` | `POST /issues/{id}/void` |

**Quy tắc bất biến:**
- Alert Engine (cảnh báo tồn thấp) chạy **sau khi commit** — không nằm trong transaction
- PDF generation chạy **async** sau transaction — không block response
- Audit Log `INSERT` nằm **trong** transaction — nếu log thất bại thì rollback toàn bộ

---

## 4. AUDIT LOG — TRACEABILITY

### Schema: `audit_logs`

```
audit_logs
- id:            UUID
- entity_type:   ENUM (RECEIPT, ISSUE, STOCKTAKE, ITEM, CATALOG, USER)
- entity_id:     UUID       -- ID cua doi tuong bi thay doi
- action:        ENUM (CREATE, SUBMIT, CANCEL, CLOSE, UPDATE, IMPORT, SYNC)
- actor_id:      FK users.id  -- ai thuc hien
- device_id:     STRING       -- PDA device ID neu tu PDA
- old_value:     JSON         -- trang thai truoc
- new_value:     JSON         -- trang thai sau
- diff:          JSON         -- chi nhung field thay doi
- created_at:    TIMESTAMP    -- append-only, khong co updated_at
- ip_address:    STRING       -- IP cua client
- sync_batch_id: UUID         -- neu action den tu offline sync batch
```

**Các event bắt buộc phải log:**

| Event | Entity | Old Value | New Value |
|---|---|---|---|
| Nhập kho submit | RECEIPT | status: DRAFT | status: SUBMITTED, items[], total_qty |
| Xuất kho submit | ISSUE | status: DRAFT | status: SUBMITTED, qty_actual[] |
| Kiểm kê đóng | STOCKTAKE | status: IN_PROGRESS | status: CLOSED, adjustments[] |
| Tồn kho thay đổi | ITEM | qty: N | qty: M, reason: RECEIPT/ISSUE/STOCKTAKE |
| Vị trí thiết bị đổi | ITEM | location: A | location: B |
| Tạo mã catalog mới | CATALOG | null | parent_code, extension_number, name |
| Import danh mục chuẩn | CATALOG | catalog_year: N-1 | catalog_year: N, count: X |
| **Void phiếu nhập** | RECEIPT | status: SUBMITTED, qty[] | status: VOIDED, reason, reversed_qty[] |
| **Void phiếu xuất** | ISSUE | status: SUBMITTED, qty_actual[] | status: VOIDED, reason, restored_qty[], restored_location[] |

**Bảo vệ tầng DB (RULE_07):**
```sql
-- Postgres: Revoke DELETE/UPDATE tren audit_logs cho tat ca role
REVOKE DELETE, UPDATE ON audit_logs FROM PUBLIC;
REVOKE DELETE, UPDATE ON audit_logs FROM admin_role;
-- Chi INSERT duoc phep (append-only)
```

---

## 5. READ-ONLY BOUNDARY

| Luồng | Quyền | Cơ chế bảo vệ |
|---|---|---|
| Dashboard C-level | GET only | Bearer Token + RBAC: role IN (MANAGER, C_LEVEL, VIEWER) |
| Báo cáo catalog (W19) | GET only | Bearer Token + RBAC: role IN (MANAGER, ADMIN) |
| Audit Log Viewer (W18) | GET only | Bearer Token + RBAC: role IN (MANAGER, ADMIN) |
| Drill-down bản đồ kho | GET only | Bearer Token (tất cả role đã đăng nhập) |
| **Viewer role** | **GET only — toàn bộ hệ thống** | **RULE_11: Middleware reject mọi POST/PUT/PATCH/DELETE từ Viewer** |

**RBAC Middleware Logic:**
```
Request den API:
  1. Verify JWT token -- lay user_id, role
  2. Neu role = VIEWER:
     - Chi cho phep method GET
     - Tu choi POST/PUT/PATCH/DELETE -- 403 RULE_11
  3. Neu role = THU_KHO:
     - Cho phep: GET, POST/PATCH receipts issues stocktakes cua minh
     - Tu choi: DELETE receipts da SUBMITTED RULE_05
     - Tu choi: truy cap cua thu kho khac RULE_10
  4. Neu role = MANAGER:
     - Cho phep: GET tat ca
     - Tu choi: DELETE, PATCH tren audit_log
  5. Neu role = ADMIN:
     - Cho phep: tat ca tru DELETE/UPDATE audit_log RULE_07
```

---

## 6. RBAC — FLOWCHART & PERMISSION MATRIX

### 6.1 Decision Tree — RBAC Middleware

> Mọi request đến API đều đi qua flowchart này trước khi chạm vào business logic.

```mermaid
graph TD
    START([Request den API]) --> JWT{JWT Token hop le?}
    JWT -->|Khong| E401[401 Unauthorized]
    JWT -->|Co| ROLE{Role cua user?}

    ROLE --> V[VIEWER]
    ROLE --> TK[THU_KHO]
    ROLE --> MG[MANAGER]
    ROLE --> AD[ADMIN]

    V --> V1{Method = GET?}
    V1 -->|Co| OK_V[Cho phep]
    V1 -->|Khong POST PUT PATCH DELETE| F_V[403 RULE_11]

    TK --> TK1{Loai request}
    TK1 -->|GET bat ky| OK_TK1[Cho phep]
    TK1 -->|POST PATCH phieu cua minh| TK2{Phieu da SUBMITTED?}
    TK2 -->|Chua - con DRAFT| OK_TK2[Cho phep]
    TK2 -->|Roi - khong the sua| F_TK1[403 RULE_05]
    TK1 -->|Truy cap phieu TK khac| F_TK2[403 RULE_10]
    TK1 -->|Thao tac Admin catalog location| F_TK3[403 Forbidden]

    MG --> MG1{Loai request}
    MG1 -->|GET tat ca| OK_MG[Cho phep]
    MG1 -->|DELETE bat ky| F_MG1[403 Forbidden]
    MG1 -->|PATCH tren audit_log| F_MG2[403 Forbidden]

    AD --> AD1{Thao tac tren audit_log?}
    AD1 -->|DELETE hoac UPDATE audit_log| F_AD[403 RULE_07]
    AD1 -->|Moi thu khac| OK_AD[Cho phep]

    style OK_V fill:#22c55e,color:#fff
    style OK_TK1 fill:#22c55e,color:#fff
    style OK_TK2 fill:#22c55e,color:#fff
    style OK_MG fill:#22c55e,color:#fff
    style OK_AD fill:#22c55e,color:#fff
    style E401 fill:#ef4444,color:#fff
    style F_V fill:#ef4444,color:#fff
    style F_TK1 fill:#ef4444,color:#fff
    style F_TK2 fill:#ef4444,color:#fff
    style F_TK3 fill:#ef4444,color:#fff
    style F_MG1 fill:#ef4444,color:#fff
    style F_MG2 fill:#ef4444,color:#fff
    style F_AD fill:#ef4444,color:#fff
```

---

### 6.2 Permission Matrix — Role × Resource × Action

> ✅ Được phép | ❌ Bị chặn | ⚠️ Có điều kiện

> **Định nghĩa Role theo S3/S4a:**
> - **VIEWER** — Xem báo cáo tổng hợp, không thấy chi tiết phiếu nhập/xuất
> - **THU_KHO** — Vận hành nhập/xuất/kiểm kê trên PDA
> - **MANAGER** — Giám sát toàn bộ, xem audit log, void phiếu, xem dashboard
> - **C_LEVEL** — Chỉ xem dashboard và báo cáo tổng hợp (subset của MANAGER)
> - **ADMIN** — Quản trị hệ thống: cấu trúc kho, user, catalog, sensor

| Resource | Action | VIEWER | C_LEVEL | THU_KHO | MANAGER | ADMIN |
|---|---|---|---|---|---|---|
| **receipts** (phiếu nhập) | GET (của mình) | ❌ | ❌ | ✅ | ✅ | ✅ |
| | GET (của người khác) | ❌ | ❌ | ❌ RULE_10 | ✅ | ✅ |
| | POST (tạo mới) | ❌ | ❌ | ✅ | ❌ | ❌ |
| | PATCH (sửa draft) | ❌ | ❌ | ⚠️ Chỉ khi DRAFT | ❌ | ❌ |
| | DELETE (hủy draft) | ❌ | ❌ | ⚠️ Chỉ khi DRAFT | ❌ | ❌ |
| | DELETE (đã SUBMITTED) | ❌ | ❌ | ❌ RULE_05 | ❌ | ❌ |
| | **VOID (đã SUBMITTED)** | ❌ | ❌ | ❌ RULE_23 | ✅ kèm lý do | ✅ kèm lý do |
| **issues** (phiếu xuất) | GET (của mình) | ❌ | ❌ | ✅ | ✅ | ✅ |
| | GET (của người khác) | ❌ | ❌ | ❌ RULE_10 | ✅ | ✅ |
| | POST (tạo mới) | ❌ | ❌ | ✅ | ❌ | ❌ |
| | PATCH (sửa draft) | ❌ | ❌ | ⚠️ Chỉ khi DRAFT | ❌ | ❌ |
| | DELETE (hủy draft) | ❌ | ❌ | ⚠️ Chỉ khi DRAFT | ❌ | ❌ |
| | DELETE (đã SUBMITTED) | ❌ | ❌ | ❌ RULE_05 | ❌ | ❌ |
| | **VOID (đã SUBMITTED)** | ❌ | ❌ | ❌ RULE_23 | ✅ kèm lý do | ✅ kèm lý do |
| **stocktakes** (kiểm kê) | GET | ❌ | ❌ | ✅ | ✅ | ✅ |
| | POST (tạo phiên) | ❌ | ❌ | ✅ | ❌ | ❌ |
| | POST (sync / close) | ❌ | ❌ | ✅ | ❌ | ❌ |
| **inventory** (tồn kho) | GET | ✅ | ✅ | ✅ | ✅ | ✅ |
| | POST / PATCH / DELETE | ❌ | ❌ | ❌ (chỉ qua phiếu) | ❌ | ❌ |
| **audit_logs** | GET | ❌ | ❌ | ❌ | ✅ | ✅ |
| | INSERT (qua hệ thống) | ❌ | ❌ | ❌ | ❌ | ❌ (chỉ hệ thống tự ghi) |
| | UPDATE / DELETE | ❌ | ❌ | ❌ | ❌ | ❌ RULE_07 |
| **catalog_standards** | GET | ✅ | ✅ | ✅ | ✅ | ✅ |
| | POST import | ❌ | ❌ | ❌ | ❌ | ✅ RULE_16 |
| | UPDATE / DELETE | ❌ | ❌ | ❌ | ❌ | ❌ RULE_16 |
| **catalog_extensions** | GET | ✅ | ✅ | ✅ | ✅ | ✅ |
| | POST (tạo mới) | ❌ | ❌ | ❌ | ❌ | ✅ |
| | DELETE (khi tồn > 0) | ❌ | ❌ | ❌ | ❌ | ❌ RULE_17 |
| | DELETE (khi tồn = 0) | ❌ | ❌ | ❌ | ❌ | ✅ |
| **locations** (Khu/Dãy/Kệ) | GET | ✅ | ✅ | ✅ | ✅ | ✅ |
| | POST / PATCH | ❌ | ❌ | ❌ | ❌ | ✅ |
| | DELETE (còn hàng) | ❌ | ❌ | ❌ | ❌ | ❌ RULE_08 |
| | DELETE (trống) | ❌ | ❌ | ❌ | ❌ | ✅ |
| **dashboard** | GET | ✅ | ✅ | ✅ | ✅ | ✅ |
| | Mọi thao tác ghi | ❌ | ❌ | ❌ | ❌ | ❌ RULE_11 |
| **W19 báo cáo catalog** | GET | ❌ | ❌ | ❌ | ✅ | ✅ |
| **W18 audit log viewer** | GET | ❌ | ❌ | ❌ | ✅ | ✅ |
| **W17 tìm kiếm thiết bị** | GET | ✅ | ✅ | ✅ | ✅ | ✅ |
| **users** | GET | ❌ | ❌ | ❌ | ✅ | ✅ |
| | POST / PATCH / DELETE | ❌ | ❌ | ❌ | ❌ | ✅ |
| **sensors** (đọc) | GET | ✅ | ✅ | ✅ | ✅ | ✅ |
| **sensors** (cấu hình) | POST / PATCH | ❌ | ❌ | ❌ | ❌ | ✅ (A05) |

---

### 6.3 Quy tắc bổ sung

| # | Quy tắc | Chi tiết |
|---|---|---|
| A | **Ownership check** (RULE_10) | THU_KHO chỉ thao tác trên phiếu mà `created_by = user_id` của mình. Middleware join với bảng receipts/issues trước khi cho phép. |
| B | **State guard** (RULE_05) | Mọi PATCH/DELETE trên phiếu đã SUBMITTED đều bị chặn bất kể role. Kiểm tra `status` trước khi cập nhật. |
| C | **DB-level lock** (RULE_07) | Dù ADMIN có quyền trên application layer, tầng DB vẫn REVOKE DELETE/UPDATE trên `audit_logs`. Không thể bypass qua app. |
| D | **Inventory chỉ ghi qua phiếu** | Không có endpoint `PATCH /inventory` trực tiếp. Tồn kho chỉ thay đổi trong ACID transaction của TX-01/TX-02/TX-04. |
| E | **Sensors** | Chỉ READ. Không có API ghi vào sensor data từ phía application. |

---

## ✅ CHECKLIST SPRINT 5

| # | Hạng mục | Trạng thái |
|---|---|---|
| 1 | Sequence Diagram: Nhập kho | ✅ Hoàn thành |
| 2 | Sequence Diagram: Xuất kho | ✅ Hoàn thành |
| 3 | Sequence Diagram: Kiểm kê (Offline-first) | ✅ Hoàn thành |
| 4 | Sequence Diagram: Dashboard | ✅ Hoàn thành |
| 5 | Sequence Diagram: Catalog Management | ✅ Hoàn thành |
| 6 | Sequence Diagram: Offline Sync | ✅ Hoàn thành |
| 7 | State Machine: Phiếu Nhập kho | ✅ Hoàn thành |
| 8 | State Machine: Phiếu Xuất kho | ✅ Hoàn thành |
| 9 | State Machine: Phiên Kiểm kê | ✅ Hoàn thành |
| 10 | State Machine: Thiết Bị | ✅ Hoàn thành |
| 11 | State Machine: Catalog Extension | ✅ Hoàn thành |
| 12 | ACID Transaction Boundaries (TX-01 → TX-05) | ✅ Hoàn thành |
| 13 | Audit Log Schema + Events registry | ✅ Hoàn thành |
| 14 | Read-only Boundary + RBAC Logic | ✅ Hoàn thành |

### 🔒 SPRINT 5 ĐÃ HOÀN THÀNH — Chờ Owner review trước khi sang Sprint 6

---

*Tài liệu này là input cho: Sprint 6 — Architecture & Execution*  
*Ngày tạo: 2026-05-01 | Sprint: sprint-5_dataflow*

---

> **📌 Bổ sung (2026-05-04 — lần 1):** Sequence diagrams 1.8–1.11 và bảng `catalog_price_history` được thêm theo yêu cầu bổ sung nghiệp vụ.

> **📌 Bổ sung (2026-05-04 — lần 2):** Sequence diagram 1.12 — Luồng Khởi tạo tồn kho (Warehouse Seeding) được thêm. State Machine items bổ sung trạng thái `PENDING_QR`. TX-08 được thêm vào ACID boundaries.

---

## 7. SEQUENCE DIAGRAMS — BỔ SUNG (2026-05-04)

---

### 🧹 1.12 Luồng Khởi tạo tồn kho (Warehouse Seeding)

> **Mục đích:** Số hóa hàng đã có vật lý nhưng chưa có trong DB — không có phiếu nhập, không có NCC.

```mermaid
sequenceDiagram
    participant ADM as Admin Manager Web
    participant API as API Server
    participant DB as Database
    participant PDA as PDA Tho Kho
    participant AL as Audit Log

    Note over ADM,DB: PHASE 1 - PC Web import Excel (W23)
    ADM->>API: POST /seeding/import {file: excel}
    API->>DB: RBAC check - ADMIN hoac MANAGER
    API->>DB: Validate catalog_extension_id ton tai - RULE_34
    API->>DB: Validate serial_number unique neu co - RULE_34

    alt Co dong loi
        API-->>ADM: 422 preview {valid_rows, error_rows, details}
        Note over ADM: ADM chon bo qua dong loi hoac sua file
    end

    ADM->>API: POST /seeding/confirm {batch_id, skip_errors}
    API->>DB: BEGIN TRANSACTION
    loop Moi dong hop le
        API->>DB: INSERT items {catalog_extension_id, serial, status=PENDING_QR} - RULE_35
        API->>DB: INSERT qr_codes {item_id, qr_data}
    end
    API->>DB: INSERT seeding_batches {batch_id, import_date, total_items}
    API->>AL: INSERT audit_log action=SEEDING_IMPORT
    API->>DB: COMMIT
    API-->>ADM: 201 batch_id + items_created + qr_sheet_url

    Note over ADM: PHASE 2 - In nhan dan thiet bi (ngoai he thong)
    ADM->>API: GET /seeding/batches/{id}/qr-sheet
    API-->>ADM: PDF QR sheet (8 QR per page)
    Note over ADM: In PDF dan len tung thiet bi vat ly

    Note over PDA,AL: PHASE 3 - PDA gan vi tri tung item (RULE_36)
    PDA->>API: GET /seeding/pending
    API->>DB: SELECT items WHERE status=PENDING_QR - RULE_37
    API-->>PDA: [{item_id, catalog_code, item_name, qr_code}]

    loop Moi item PENDING_QR
        Note over PDA: Di den vi tri dat thiet bi
        PDA->>API: POST /seeding/scan {qr_code}
        API->>DB: SELECT items WHERE qr_code=X AND status=PENDING_QR
        alt QR hop le - item PENDING_QR
            API-->>PDA: 200 item info (ten ma catalog serial)
        else QR khong thuoc PENDING_QR
            API-->>PDA: 422 Item khong thuoc danh sach cho gan vi tri
        end

        PDA->>API: POST /seeding/assign {item_id, location_id} - RULE_36
        API->>DB: BEGIN TRANSACTION TX-08
        API->>DB: UPDATE items SET status=ACTIVE WHERE id=item_id
        API->>DB: INSERT inventory {item_id, qty=1}
        API->>DB: INSERT item_locations {item_id, location_id}
        API->>AL: INSERT audit_log action=ITEM_ACTIVATED_BY_SEEDING
        API->>DB: COMMIT
        API-->>PDA: 200 item ACTIVE vi tri da luu
    end

    Note over ADM,DB: PHASE 4 - Kiem tra tien do (W24)
    ADM->>API: GET /seeding/batches/{id}/progress
    API->>DB: COUNT items BY status WHERE batch_id=X
    API-->>ADM: {total, active, pending_qr, progress_pct}
```

**Exception Paths:**

| Tình huống | API Response | Hành động |
|---|---|---|
| Mã catalog không tồn tại | 422 RULE_34 | Báo dòng lỗi trong preview, skip hoặc sửa file |
| Serial trùng với item đã có | 422 RULE_34 | Báo duplicate, không import dòng đó |
| PDA quét QR đã ACTIVE (dán nhầm) | 422 | Thông báo: item đã được gán vị trí rồi |
| PDA quét QR thuộc phiếu nhập thường | 422 | Không thể gán qua luồng seeding |

---

### 📍 1.8 Luồng Chi tiết vị trí (W08b — Location Detail)

```mermaid
sequenceDiagram
    participant MGR as Browser
    participant API as API Server
    participant DB as Database

    MGR->>API: GET /locations/{id}/inventory
    Note over MGR,API: id = location_id cap Ke (shelf)

    API->>DB: RBAC check - tat ca role da login deu duoc
    API->>DB: SELECT locations WHERE id = ?
    DB-->>API: location info (khu day ke suc chua)

    API->>DB: SELECT items JOIN inventory JOIN item_locations JOIN catalog_extensions JOIN catalog_price_history WHERE location_id = ? AND items.status = ACTIVE ORDER BY item_type_tag
    DB-->>API: [{item_type_tag, catalog_code, name, qty, current_price}]

    API->>API: Tinh capacity_used capacity_total fill_pct
    API->>API: Group by item_type_tag (THUONG_XUYEN / DOT_XUAT / DU_PHONG)
    API-->>MGR: 200 location_detail payload
    Note over MGR,DB: READ ONLY - RULE_11
```

---

### 💰 1.9 Luồng Báo cáo Giá trị Tồn kho (W20)

```mermaid
sequenceDiagram
    participant MGR as Manager Browser
    participant API as API Server
    participant DB as Database
    participant EXPORT as Export Worker

    MGR->>API: GET /reports/value?group_by=extension&item_type=all&date=2026-04-28
    API->>DB: RBAC check - MANAGER hoac ADMIN

    API->>DB: SELECT ce.full_code name item_type_tag qty unit_price qty*unit_price as total_value FROM inventory JOIN items JOIN catalog_extensions JOIN catalog_price_history WHERE effective_to IS NULL AND item_status=ACTIVE GROUP BY catalog ORDER BY total_value DESC
    DB-->>API: report rows

    API->>API: Tinh subtotal Trang bi / Vat tu va grand total
    API-->>MGR: 200 report payload

    alt Nguoi dung click Xuat Excel hoac PDF
        MGR->>API: POST /reports/export {type: value, format: xlsx}
        API->>EXPORT: Enqueue export job (async)
        API-->>MGR: 202 Accepted - job_id
        EXPORT->>DB: Re-run query voi filters
        EXPORT->>EXPORT: Generate file
        MGR->>API: GET /reports/export/{job_id}/status
        API-->>MGR: {status: READY, download_url: ...}
    end
```

---

### 📍 1.10 Luồng Báo cáo theo Vị trí (W21)

```mermaid
sequenceDiagram
    participant MGR as Manager Browser
    participant API as API Server
    participant DB as Database

    MGR->>API: GET /reports/location?level=zone
    API->>DB: RBAC check - MANAGER hoac ADMIN

    API->>DB: SELECT zone_name total_shelves used_shelves total_value FROM locations JOIN item_locations JOIN items JOIN inventory JOIN catalog_price_history WHERE effective_to IS NULL GROUP BY zone_id zone_name
    DB-->>API: report rows

    API->>API: Validate grand total bang sum cac dong con - RULE_26
    API-->>MGR: 200 report payload
```

---

### 📋 1.11 Luồng Lịch sử Xuất nhập theo Mã hàng (W22)

```mermaid
sequenceDiagram
    participant MGR as Manager Browser
    participant API as API Server
    participant DB as Database

    MGR->>API: GET /catalog/extensions/{id}/transactions?from=2026-01-01
    API->>DB: RBAC check - MANAGER ADMIN THU_KHO

    Note over API,DB: Lay tong quan nhap xuat
    API->>DB: SELECT SUM(qty) as total_in FROM receipt_items WHERE catalog_extension_id=? AND status=SUBMITTED
    API->>DB: SELECT SUM(qty_actual) as total_out FROM issue_items WHERE catalog_extension_id=? AND status=SUBMITTED

    Note over API,DB: Lay lich su gia - RULE_27 append-only
    API->>DB: SELECT unit_price effective_from effective_to note FROM catalog_price_history WHERE catalog_extension_id=? ORDER BY effective_from DESC

    Note over API,DB: Lay dong giao dich - join gia tai thoi diem RULE_28
    API->>DB: SELECT txn_date txn_type qty_change counterparty price_at_txn txn_value FROM receipts JOIN receipt_items JOIN catalog_price_history WHERE gia_hieu_luc_tai_thoi_diem_giao_dich UNION ALL issues JOIN issue_items ORDER BY txn_date DESC

    DB-->>API: summary + price_history + transactions
    API-->>MGR: 200 W22 payload
```


---

## 8. DATA MODEL BỔ SUNG (2026-05-04)

### 8.1 Bảng mới: `catalog_price_history`

```sql
CREATE TABLE catalog_price_history (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_extension_id UUID NOT NULL REFERENCES catalog_extensions(id),
  unit_price           BIGINT NOT NULL CHECK (unit_price >= 0), -- VNĐ
  effective_from       DATE NOT NULL,
  effective_to         DATE,       -- NULL = giá đang có hiệu lực (hiện tại)
  note                 TEXT,       -- Lý do thay đổi giá
  created_by           UUID REFERENCES users(id),
  created_at           TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Chỉ 1 row effective_to IS NULL cho mỗi catalog_extension
CREATE UNIQUE INDEX uq_current_price
  ON catalog_price_history (catalog_extension_id)
  WHERE effective_to IS NULL;

-- Index tra cứu giá tại thời điểm T (dùng cho W22)
CREATE INDEX idx_price_range
  ON catalog_price_history (catalog_extension_id, effective_from, effective_to);
```

### 8.2 Bổ sung field vào `catalog_extensions`

```sql
ALTER TABLE catalog_extensions
  ADD COLUMN item_type_tag VARCHAR(20) NOT NULL DEFAULT 'THUONG_XUYEN'
    CHECK (item_type_tag IN ('THUONG_XUYEN', 'DOT_XUAT', 'DU_PHONG'));
-- Ghi chú: RULE_24 — bắt buộc khai báo khi tạo mới qua A07
```

### 8.3 Transaction mới: Cập nhật giá (TX-08)

| Transaction | Hành động trong 1 DB Transaction | Trigger |
|---|---|---|
| **TX-08** Cập nhật giá mã hàng | `UPDATE catalog_price_history SET effective_to = new_date - 1 WHERE catalog_extension_id = X AND effective_to IS NULL` + `INSERT catalog_price_history (unit_price, effective_from=new_date, effective_to=NULL)` + `INSERT audit_log action=PRICE_UPDATE` | `POST /catalog/extensions/{id}/prices` |

### 8.4 RBAC bổ sung cho endpoints mới

| Resource | Action | VIEWER | C_LEVEL | THU_KHO | MANAGER | ADMIN |
|---|---|---|---|---|---|---|
| `/locations/{id}/inventory` | GET | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/reports/value` | GET | ❌ | ❌ | ❌ | ✅ | ✅ |
| `/reports/location` | GET | ❌ | ❌ | ❌ | ✅ | ✅ |
| `/reports/export` | POST | ❌ | ❌ | ❌ | ✅ | ✅ |
| `/catalog/extensions/{id}/prices` | GET | ❌ | ❌ | ❌ | ✅ | ✅ |
| `/catalog/extensions/{id}/prices` | POST (tạo giá mới) | ❌ | ❌ | ❌ | ❌ | ✅ |
| `/catalog/extensions/{id}/transactions` | GET | ❌ | ❌ | ✅ | ✅ | ✅ |

