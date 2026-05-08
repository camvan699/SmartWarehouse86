# Smart Warehouse System

## Goal

Hệ thống quản lý kho thông minh chạy **LAN nội bộ, không internet**.  
Thay thế hoàn toàn Excel + Zalo + ghi tay bằng Web App + PDA quét QR.

Hai loại client:
- **PC Web** — tạo phiếu, review, submit, xem dashboard, báo cáo
- **PDA (mobile browser)** — quét QR xác nhận hàng vật lý, gán vị trí, kiểm kê

---

## Core Features

| # | Tính năng | Mô tả |
|---|---|---|
| 1 | **Catalog Management** | Danh mục thiết bị 2 tầng: mã chuẩn (import-only) + mã mở rộng (CRUD + giá) |
| 2 | **QR Identity** | Mỗi thiết bị có QR Code duy nhất — gán, in nhãn, tra cứu |
| 3 | **Location Management** | Cây vị trí 4 cấp (Khu/Dãy/Kệ/Tầng). Xem hàng theo cấp, import Excel vào vị trí, xem tổng quan nhà kho. Không có chức năng chuyển vị trí trên màn này |
| 4 | **Warehouse Seeding** | Khởi tạo tồn kho: import Excel → in QR → PDA gán vị trí |
| 5 | **Import Flow** | PC tạo phiếu nhập → PDA scan QR xác nhận → PC submit |
| 6 | **Export Flow** | PC tạo phiếu xuất → PDA quét QR tại kệ xác nhận → PC submit |
| 7 | **Transfer (Chuyển vị trí)** | Chọn item(s) → chọn vị trí đích → xác nhận → ghi audit log. Màn hình riêng `06_transfer`, không gộp vào Location Items |
| 8 | **Inventory Check** | Kiểm kê offline trên PDA: quét, đối chiếu, ghi nguyên nhân, đóng phiên |
| 9 | **Realtime Inventory** | Tồn kho cập nhật tức thì sau mỗi giao dịch |
| 10 | **Audit Log** | Ghi nhận mọi thao tác — bất biến, không ai xóa được |
| 11 | **C-level Dashboard** | 5 nhóm KPI: Môi trường / Năng lực kho / Tồn kho / Cảnh báo / Tasks |
| 12 | **RBAC** | 4 role: Admin / Manager / Thủ kho / Viewer |
| 13 | **Offline Sync** | PDA làm việc offline, sync khi có LAN |
| 14 | **Reports** | Báo cáo giá trị tồn kho, theo vị trí, lịch sử mã hàng — xuất Excel/PDF |
| 15 | **Sensor Integration** | Nhiệt độ / Độ ẩm / PCCN / Camera counter → alert tức thì |

---

## Main Modules

> **Thứ tự phát triển bắt buộc** — module sau phụ thuộc module trước:

```
[Giai đoạn 0 — BẮT BUỘC ĐẦU TIÊN]
  M00 Catalog + M10 RBAC/Auth
  → Không có catalog, không làm được gì khác

[Giai đoạn 1 — Nền tảng kho]
  M01 QR Identity + M02 Location Database

[Giai đoạn 2 — Khởi tạo dữ liệu]
  M03 Warehouse Seeding + M06 Price History

[Giai đoạn 3 — Vận hành hàng ngày]
  M04 Import Flow + M05 Export Flow + M07 Inventory Engine + M08 Audit Log

[Giai đoạn 4 — Kiểm kê]
  M09 Inventory Check + M11 Offline Sync

[Giai đoạn 5 — Visibility]
  M12 Dashboard + M13 Reports + M14 Sensor
```

| Module | Màn hình | Ghi chú |
|---|---|---|
| M00 Catalog | A06, A07, W19 | Prerequisite của toàn hệ thống |
| M01 QR Identity | P05, W17 | Tạo QR, in nhãn, tra cứu |
| M02 Location | A01, W-OV, W-LOC, W07, W08 | Cấu trúc Khu/Dãy/Kệ/Tầng; Xem hàng theo cấp cây (L1–L4); Import Excel vào vị trí; Tổng quan nhà kho |
| M03 Seeding | W23, W24, P21–P23 | Excel → PENDING_QR → PDA → ACTIVE |
| M04 Import | W13, W14, P03–P07 | Hybrid PC tạo + PDA scan + PC submit |
| M05 Export | W15, W16, P08–P12 | Hybrid PC tạo + PDA xác nhận + PC submit |
| M06 Price History | A07 tab Giá, W22 | Append-only, giá tại thời điểm giao dịch |
| M07 Inventory Engine | Toàn hệ thống | Tồn realtime, ngưỡng cảnh báo |
| M08 Audit Log | W18 | Bất biến, không ai xóa được |
| M09 Inventory Check | P13–P17 | Offline-first |
| M10 RBAC | Login, A02 | JWT, 4 role |
| M11 Offline Sync | PDA auto | IndexedDB queue → batch sync |
| M12 Dashboard | W01–W12 | 5 ROW KPI + drill-down |
| M13 Reports | W19–W22 | 4 loại báo cáo, async export |
| M14 Sensor | W03–W06 | Temp/Humidity/PCCN/Counter |

---

## Warehouse Hierarchy

```
Kho
└── Zone (Khu A, Khu B...)
      └── Aisle (Dãy A1, Dãy A2...)
            └── Shelf (Kệ A1-01...)
                  └── Level (Tầng 1, Tầng 2...)
                        └── Item (Thiết bị vật lý — có QR)
```

**Mã catalog 2 tầng:**
```
catalog_standards:   A.03.04.01.001         (11 ký tự — import-only, read-only)
catalog_extensions:  A.03.04.01.001.001     (+ 3 ký tự auto — CRUD bởi Admin)
```

**Trạng thái item:**
```
PENDING_QR → [PDA gán vị trí] → ACTIVE → MAINTENANCE | DISPOSED
```
## Inventory Strategy

- Hybrid inventory model
- inventory table stores current state
- movement/audit logs store historical changes
- MVP uses serialized inventory only
- 1 QR = 1 physical item

**Trạng thái phiếu nhập/xuất:**
```
DRAFT → OPEN → SCANNING → SCAN_DONE → SUBMITTED | VOIDED
         ↑PC        ↑PDA        ↑PDA          ↑PC
```

---

## Technical Stack

- NodeJS
- Prisma ORM
- SQL Server 2019+
- React
- LAN-only deployment

**Constraints:**
- LAN only — không internet, không cloud
- PDA dùng mobile browser — không cần cài app
- Kiểm kê bắt buộc offline-first

---

## Read Order

## Read Order
1. Product_Spec.md
2. architecture-decisions.md
3. domain-decisions.md
4. Entity_Schema.md

---

## Important Rules

### Hybrid PC + PDA — Không được vi phạm

| | Chỉ PC Web | Chỉ PDA |
|---|---|---|
| ✅ | Tạo phiếu nhập/xuất | Quét QR xác nhận hàng vật lý |
| ✅ | Submit / Void phiếu | Gán vị trí thiết bị |
| ✅ | Xem Dashboard, Báo cáo | Kiểm kê offline |
| ❌ | Quét QR hàng vật lý | Tạo phiếu, Submit, Void |

Inventory Model:
- Each QR represents one physical item.
- Serialized inventory only for MVP.


### Business Rules cốt lõi

| Rule | Nội dung |
|---|---|
| RULE_01 | Mỗi item phải có QR Code duy nhất — không trùng |
| RULE_02 | Số lượng xuất ≤ tồn kho hiện tại |
| RULE_04 | Bước quét QR xác nhận khi xuất kho **không được bỏ qua** |
| RULE_05 | Phiếu đã SUBMITTED không được sửa/xóa |
| RULE_07 | `audit_logs` append-only — không UPDATE/DELETE, kể cả Admin |
| RULE_13 | `inventory.qty` không bao giờ xuống âm |
| RULE_22 | Khi qty=0 sau xuất kho → AUTO xóa `item_locations` |
| RULE_24 | Tạo mã mở rộng phải có `item_type_tag` + giá ban đầu |
| RULE_27 | `catalog_price_history` append-only — không UPDATE/DELETE |
| RULE_30 | PDA chỉ thấy phiếu `status = OPEN` trở lên |
| RULE_33 | Chỉ PC Web mới Submit hoặc Void phiếu |
| RULE_35 | Items `PENDING_QR` không tính vào `inventory.qty` |
| RULE_36 | Chỉ PDA mới kích hoạt item từ `PENDING_QR` → `ACTIVE` |
| RULE_37 | Items `PENDING_QR` không hiện trong Dashboard, báo cáo, tìm kiếm |
| RULE_38 | Màn **Location Items (F-02-10)** không có chức năng Chuyển vị trí — Transfer là màn hình riêng (F-02-11). Import Excel vào vị trí chỉ thực hiện được khi đã chọn vị trí trên cây; vị trí đích = cấp hiện đang chọn (Khu / Dãy / Kệ / Tầng) |

---

*Cập nhật: 2026-05-08 — Bổ sung Location Management vào Core Features; làm rõ Transfer là màn riêng; thêm RULE_38 về Import Excel vào vị trí.*
