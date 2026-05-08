# MVP_Spec.md — Smart Warehouse v1

> **Sprint:** 7 — Đóng gói đặc tả sản phẩm  
> **Ngày tạo:** 2026-05-04  
> **Input từ:** S1 → S6 (toàn bộ Sprint 1–6)  
> **Đọc cùng với:** `Product_Spec.md`

---

## 1. TUYÊN BỐ MVP

**Sản phẩm:** Smart Warehouse — Hệ thống quản lý kho thông minh  
**Hạ tầng:** Custom Web App + PDA, chạy LAN nội bộ, không internet  
**Triết lý thiết kế:** Hệ thống là **"Trợ lý dọn rác"** — gợi ý, tự động, thân thiện. Không phải "Cảnh sát bắt phạt".

---

## 2. PHÂN LOẠI MÔ-ĐUN

### ✅ MUST HAVE — MVP v1

| # | Module | Mô tả | Ưu tiên | Màn hình liên quan |
|---|---|---|---|---|
| **MUST-00** | **Catalog Management** | **Prerequisite của mọi luồng.** Danh mục trang thiết bị 2 tầng: import mã chuẩn cấp trên (read-only) + CRUD mã mở rộng đơn vị (kèm item_type_tag và giá). Không có catalog → không thể nhập kho, không thể seeding, không thể báo cáo | 🔴 #1 — **Làm đầu tiên** | A06, A07, W19 |
| **MUST-01** | QR Identity System | Gán QR nội bộ cho từng thiết bị (có hoặc không có serial). Sinh QR, in nhãn, tra cứu | 🔴 #1 — Nền tảng | P05, W17, A07 |
| **MUST-02** | Location Database | Cấu trúc kho 4 cấp: Khu → Dãy → Kệ → Tầng. Mapping thiết bị ↔ vị trí realtime | 🔴 #1 — Nền tảng | A01, W07, W08 |
| **MUST-03** | Warehouse Seeding | Khởi tạo dữ liệu nền: Import Excel → In QR → PDA gán vị trí (PENDING_QR → ACTIVE) | 🔴 #2 — Sau khi có Catalog + Location | W23, W24, P21–P23 |
| **MUST-04** | Import Flow (Hybrid) | PC Web tạo phiếu nhập (hạng mục, SL, đơn giá) → PDA scan QR xác nhận + assign vị trí → PC Web review và submit | 🔴 #2 | W13, W14, P03–P07 |
| **MUST-05** | Export Flow (Hybrid) | PC Web tạo phiếu xuất (hạng mục, SL, vị trí gợi ý) → PDA quét QR xác nhận đúng hàng (bước pháp lý) → PC Web review và submit | 🔴 #2 | W15, W16, P08–P12 |
| **MUST-06** | Price History Module | Lịch sử giá append-only cho từng mã catalog extension. Gắn liền với Catalog — phải có giá trước khi nhập kho | 🔴 #1 — Cùng giai đoạn với Catalog | A07 (tab giá), W22 |
| **MUST-07** | Realtime Inventory Engine | Tồn kho cập nhật tức thì sau mỗi giao dịch. Quản lý ngưỡng min/max, hàng hết hạn, tồn lâu | 🔴 #2 | Toàn hệ thống |
| **MUST-08** | Immutable Audit Log | Ghi nhận mọi thao tác (Who/When/What/Old→New), append-only, không xóa/sửa được kể cả Admin | 🔴 #2 | W18 |
| **MUST-09** | Inventory Check (PDA) | Kiểm kê offline: tạo phiên → quét QR từng thiết bị → đối chiếu realtime → ghi nguyên nhân → đóng phiên → điều chỉnh tồn | 🔴 #3 | P13–P17 |
| **MUST-10** | RBAC (4 roles) | Phân quyền Admin / Thủ kho / Manager / Viewer. Kiểm soát chặt chẽ quyền ghi | 🔴 #1 — Bảo mật | Toàn hệ thống |
| **MUST-11** | Offline Sync (PDA) | PDA làm việc offline hoàn toàn, sync khi có LAN. Kiểm kê bắt buộc offline | 🔴 #2 | P05, P13–P17 |
| **MUST-12** | C-level Dashboard | 5 ROW KPI: Môi trường & An toàn / Năng lực kho / Tổng tồn / Cảnh báo / Tasks. Drill-down từng thẻ | 🔴 #3 | W01–W12 |
| **MUST-13** | Reports Module | Báo cáo giá trị tồn kho (W20), báo cáo theo vị trí (W21), lịch sử xuất nhập theo mã hàng (W22). Xuất Excel/PDF async | 🟡 #4 | W19–W22 |
| **MUST-14** | Sensor Integration | Thu thập nhiệt độ/độ ẩm/PCCN/counter từ cảm biến. Trigger alert khi vượt ngưỡng | 🟡 #4 | W02–W06 |

### ⏳ NICE TO HAVE — v2

| Module | Lý do lùi v2 |
|---|---|
| Approval Workflow UI | DB schema đã chuẩn bị sẵn trường `approved_by`, `approved_at` — không cần UI ngay trong MVP |
| Slotting Optimization Engine | Cần tối thiểu 3–6 tháng dữ liệu lịch sử để gợi ý vị trí tối ưu theo ML/rules |
| Face Recognition | Hệ thống con độc lập, phức tạp, lệch scope — gắn với Camera Gateway riêng |
| Multi-warehouse | Validate model 1 kho trước khi nhân rộng |
| E-signature | Cần hạ tầng PKI, vượt phạm vi MVP |
| Native Mobile App | MVP dùng mobile browser trên PDA; native app cho v2 |

### ❌ OUT OF SCOPE

- Vendor management, đấu thầu, mua sắm
- Tích hợp cloud / internet / VPN
- Kết nối ERP / kế toán / thuế
- Quản lý nhân sự, chấm công

---

## 3. CHI TIẾT TỪNG MUST HAVE

### MUST-01: QR Identity System

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | P05 (Quét/Tạo QR mới), W17 (Tìm kiếm), A07 (Quản lý mã mở rộng) |
| **Role** | Thủ kho (tạo QR), Admin (quản lý catalog), Tất cả (tra cứu) |
| **Input** | Mã catalog extension, serial number (nếu có), thông tin thiết bị |
| **Output** | QR Code duy nhất, label PDF để in, mapping catalog–item |
| **Business Rules** | RULE_01 (QR unique), RULE_09 (không xóa QR khi còn tồn), RULE_18 (bắt buộc có mã mở rộng) |

### MUST-02: Location Database

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | A01 (Quản lý cấu trúc kho), W07 (Bản đồ kho), W08 (Trạng thái giá kệ), W08b (Chi tiết vị trí) |
| **Role** | Admin (CRUD), Tất cả (đọc) |
| **Input** | Tên khu/dãy/kệ/tầng, diện tích, sức chứa |
| **Output** | Tree cấu trúc kho, mapping thiết bị ↔ vị trí realtime |
| **Business Rules** | RULE_08 (không xóa khi còn hàng), RULE_22 (auto xóa mapping khi qty=0) |

### MUST-03: Warehouse Seeding

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | W23 (Import Excel), W24 (Danh sách PENDING_QR), P21–P23 (PDA gán vị trí) |
| **Role** | Admin/Manager (import + in QR), Thủ kho (PDA gán vị trí) |
| **Input** | File Excel (catalog_code, item_name, quantity, serial_number?, unit_price?) |
| **Output** | Items PENDING_QR, QR PDF sheet, items ACTIVE sau khi gán vị trí |
| **Business Rules** | RULE_34 (validate Excel), RULE_35 (PENDING_QR chưa tính tồn), RULE_36 (chỉ PDA kích hoạt), RULE_37 (PENDING_QR ẩn khỏi báo cáo) |
| **Ghi chú** | Luồng 1-lần / không thường xuyên — dùng khi triển khai mới hoặc nhập lô hàng cũ chưa số hóa |

### MUST-04: Import Flow (Hybrid PC+PDA)

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | W13 (Danh sách phiếu nhập), W14 (Tạo/Theo dõi/Review phiếu — 3 mode), P03–P07 (PDA scan) |
| **Role** | Manager/Thủ kho (PC tạo + submit), Thủ kho (PDA scan) |
| **Input** | Nguồn hàng, hạng mục (mã catalog, SL, đơn giá), QR serial thiết bị, vị trí nhập |
| **Output** | Phiếu nhập SUBMITTED, tồn kho +, price history cập nhật (nếu giá thay đổi), audit log, PDF |
| **Business Rules** | RULE_01, RULE_05, RULE_18, RULE_21, RULE_29, RULE_30, RULE_31, RULE_32, RULE_33 |
| **State Machine** | DRAFT → OPEN → SCANNING → SCAN_DONE → SUBMITTED (+ VOIDED) |
| **ACID** | TX-01: UPDATE inventory + INSERT item_locations + INSERT receipt_items + INSERT audit_log |

### MUST-05: Export Flow (Hybrid PC+PDA)

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | W15 (Danh sách phiếu xuất), W16 (Tạo/Theo dõi/Review — 3 mode), P08–P12 (PDA) |
| **Role** | Manager/Thủ kho (PC), Thủ kho (PDA) |
| **Input** | Đơn vị nhận, hạng mục (mã catalog, SL yêu cầu), QR xác nhận tại vị trí |
| **Output** | Phiếu xuất SUBMITTED, tồn kho -, item_locations xóa nếu qty=0, audit log, PDF |
| **Business Rules** | RULE_02, RULE_03, RULE_04, RULE_05, RULE_13, RULE_22, RULE_30–33 |
| **State Machine** | DRAFT → OPEN → SCANNING → SCAN_DONE → SUBMITTED (+ VOIDED) |
| **ACID** | TX-02: UPDATE inventory − + DELETE item_locations nếu qty=0 + INSERT audit_log |

### MUST-06: Inventory Check

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | P13–P17 (PDA, offline-first) |
| **Role** | Thủ kho (tạo + thực hiện), Manager (xem báo cáo) |
| **Input** | Phạm vi kiểm kê (khu/chủng loại), snapshot tồn T0, QR scanned list, lý do chênh lệch |
| **Output** | Biên bản kiểm kê PDF, tồn điều chỉnh, audit log, discrepancy report |
| **Business Rules** | RULE_12 (không xuất kho trên khu đang kiểm kê), offline sync |

### MUST-07: Realtime Inventory Engine

| Thuộc tính | Nội dung |
|---|---|
| **Trigger** | Mỗi Submit phiếu nhập/xuất, đóng phiên kiểm kê |
| **Logic** | Cập nhật inventory.qty, kiểm tra ngưỡng cảnh báo, trigger Alert Engine |
| **Business Rules** | RULE_02 (qty không âm), RULE_13, RULE_22 |

### MUST-08: Immutable Audit Log

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | W18 (Audit Log Viewer) |
| **Events ghi nhận** | RECEIPT_CREATED, RECEIPT_SUBMITTED, ITEM_SCANNED, ITEM_ACTIVATED, ISSUE_VOIDED, INVENTORY_ADJUSTED, SEEDING_IMPORT, ITEM_ACTIVATED_BY_SEEDING |
| **Business Rules** | RULE_07 (append-only — không UPDATE/DELETE kể cả Admin) |
| **Fields** | actor_id, action_type, entity_id, entity_type, old_value, new_value, created_at |

### MUST-09: C-level Dashboard

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | W01–W12 |
| **Role** | Manager, C-level (đọc), Viewer (đọc giới hạn) |
| **5 ROW KPI** | Môi trường & An toàn / Năng lực kho / Tổng tồn kho / Cảnh báo / Tasks |
| **Drill-down** | W03 nhiệt độ, W04 độ ẩm, W05 PCCN, W06 người ra/vào, W07 mặt bằng, W08 giá kệ |

### MUST-10: RBAC

| Role | Quyền |
|---|---|
| **Admin** | Full access toàn hệ thống. Quản lý users, catalog, cấu trúc kho, sensor |
| **Manager** | Tạo/submit/void phiếu nhập xuất. Xem dashboard, báo cáo, audit log. Giao phiếu cho thủ kho |
| **Thủ kho** | Xem phiếu được giao (OPEN+). Scan PDA. Tạo/đóng kiểm kê. Không submit/void |
| **Viewer** | GET only — chỉ đọc dashboard, báo cáo, tồn kho. Không ghi bất kỳ thứ gì |

### MUST-11: Offline Sync

| Thuộc tính | Nội dung |
|---|---|
| **Scope offline** | Kiểm kê (bắt buộc offline-first), scan QR nhập/xuất |
| **Cơ chế** | Local queue → batch POST khi phát hiện LAN. Conflict detection tại server |
| **Không offline** | Tạo phiếu, submit, báo cáo — chỉ chạy khi có kết nối |

### MUST-12: Sensor Integration

| Thuộc tính | Nội dung |
|---|---|
| **Loại sensor** | Nhiệt độ, độ ẩm, PCCN (cháy/khói), Camera counter (người ra/vào) |
| **Protocol** | Sensor Gateway → REST/MQTT → API → Dashboard |
| **Alert** | PCCN trigger → alert ngay lập tức (RULE_14). Nhiệt/ẩm → alert khi vượt ngưỡng config |

### MUST-00: Catalog Management — Quản lý danh mục trang thiết bị

> ⚠️ **Prerequisite tuyệt đối:** Không có catalog → không thể nhập kho, không thể seeding, không thể tạo QR có nghĩa. Phải hoàn thiện trước mọi luồng khác.

**Luồng nghiệp vụ:**
```
[Admin] Import file Excel mã chuẩn → Tầng 1 (read-only)
    └── [Admin] Tạo mã mở rộng đơn vị → Tầng 2 (CRUD)
            ├── Khai item_type_tag (Thường xuyên / Đột xuất / Dự phòng)
            ├── Nhập giá ban đầu → catalog_price_history (bắt buộc, RULE_24)
            └── [Mã sẵn sàng] → có thể nhập kho / seeding
```

| Thuộc tính | Nội dung |
|---|---|
| **Màn hình** | A06 (Quản lý mã chuẩn cấp trên), A07 (Quản lý mã mở rộng đơn vị), W19 (Báo cáo aggregate) |
| **Role** | Admin (full CRUD tầng 2; import tầng 1), Manager (xem), Viewer (xem) |
| **Tầng 1 — Mã chuẩn** | Định dạng `A.xx.xx.xx.xx.xxx` (11 ký tự). Import-only từ file Excel chuẩn cấp trên. Read-only sau khi import. Không được tự khai ngoài danh mục (RULE_16, 21) |
| **Tầng 2 — Mã mở rộng** | Định dạng `A.xx.xx.xx.xx.xxx.NNN` — 3 chữ số auto-NNN, gắn với tầng 1. Admin CRUD. Bắt buộc khai `item_type_tag` và giá ban đầu khi tạo (RULE_24) |
| **Output** | Mã mở rộng sẵn sàng gắn với thiết bị; báo cáo aggregate theo mã chuẩn (W19) |
| **Business Rules** | RULE_15, RULE_16, RULE_17, RULE_18, RULE_19, RULE_20, RULE_21, RULE_24 |

### MUST-14: Reports

| Báo cáo | Màn hình | Xuất |
|---|---|---|
| Tổng hợp theo mã chuẩn | W19 | Excel/PDF |
| Giá trị tồn kho | W20 | Excel/PDF |
| Tồn kho theo vị trí | W21 | Excel/PDF |
| Lịch sử xuất nhập theo mã hàng | W22 | Excel/PDF |

### MUST-15: Price History

| Thuộc tính | Nội dung |
|---|---|
| **Bảng** | `catalog_price_history` (append-only) |
| **Trigger** | Khi submit phiếu nhập với đơn giá khác giá hiện tại (RULE_29) |
| **Business Rules** | RULE_27 (append-only, không UPDATE/DELETE), RULE_28 (giá tại thời điểm giao dịch) |

---

## 4. THỨ TỰ PHÁT TRIỂN ĐỀ XUẤT

```
Giai đoạn 0 — Prerequisite (MUST-00, MUST-10):
  [BẮT BUỘC LÀM TRƯỚC]
  Catalog 2 tầng (mã chuẩn + mã mở rộng + giá ban đầu)
  RBAC + Auth
  → Không có bước này, không thể làm bất kỳ gì tiếp theo

Giai đoạn 1 — Nền tảng kho (MUST-01, MUST-02):
  DB schema, QR Identity, Location structure (Khu/Dãy/Kệ/Tầng)

Giai đoạn 2 — Khởi tạo dữ liệu (MUST-03, MUST-06):
  Warehouse Seeding: Import Excel → QR → PDA gán vị trí
  Price History: append-only, gắn với Catalog

Giai đoạn 3 — Vận hành hàng ngày (MUST-04, MUST-05, MUST-07, MUST-08):
  Import/Export Hybrid Flow, Inventory Engine, Audit Log

Giai đoạn 4 — Kiểm kê (MUST-09, MUST-11):
  Inventory Check (PDA offline), Offline Sync

Giai đoạn 5 — Visibility (MUST-12, MUST-13, MUST-14):
  Dashboard KPI, Reports, Sensor Integration
```

---

*Tài liệu này là output Sprint 7 — Đóng gói đặc tả sản phẩm*  
*Ngày tạo: 2026-05-04 | Đọc cùng: `Product_Spec.md`*
