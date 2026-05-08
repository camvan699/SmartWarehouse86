# Feature_List.md — Smart Warehouse v1

> **Sprint:** 8 | **Input từ:** `MVP_Spec.md`, `Product_Spec.md`  
> **Ngày tạo:** 2026-05-04  
> **Quy ước Priority:** P0 = Blocker · P1 = Core · P2 = Enhancement

---

## F-00 — Catalog Management

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-00-01 | Import file Excel mã chuẩn cấp trên | Admin | A06 | `POST /catalog/standards/import` | P0 |
| F-00-02 | Xem danh sách mã chuẩn (có phân trang, tìm kiếm) | Admin, Manager, Viewer | A06 | `GET /catalog/standards` | P0 |
| F-00-03 | Tạo mã mở rộng đơn vị (kèm item_type_tag + giá ban đầu) | Admin | A07 | `POST /catalog/extensions` (TX-07) | P0 |
| F-00-04 | Xem danh sách mã mở rộng (filter theo mã chuẩn, loại) | Admin, Manager, Viewer | A07 | `GET /catalog/extensions` | P0 |
| F-00-05 | Sửa thông tin mã mở rộng (tên, đơn vị, ghi chú, item_type_tag) | Admin | A07 | `PUT /catalog/extensions/{id}` | P1 |
| F-00-06 | Vô hiệu hóa mã mở rộng (soft delete, chỉ khi tồn = 0) | Admin | A07 | `DELETE /catalog/extensions/{id}` | P1 |
| F-00-07 | Cập nhật giá mã mở rộng (append-only, tạo bản ghi giá mới) | Admin | A07 tab Giá | `POST /catalog/extensions/{id}/prices` (TX-06) | P0 |
| F-00-08 | Xem lịch sử giá của 1 mã mở rộng | Admin, Manager | A07 tab Giá | `GET /catalog/extensions/{id}/prices` | P1 |
| F-00-09 | Xuất báo cáo aggregate theo mã chuẩn | Manager, Admin | W19 | `GET /reports/catalog-standard` | P1 |

---

## F-01 — QR Identity

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-01-01 | Tạo QR code mới cho thiết bị không có serial | Thủ kho | P05 | `POST /items/qr` (TX-03) | P0 |
| F-01-02 | Tra cứu thiết bị bằng QR scan hoặc serial | Tất cả | P18, W17 | `GET /items/search?q=` | P0 |
| F-01-03 | Xem chi tiết 1 thiết bị (vị trí, lịch sử, trạng thái) | Tất cả | W17, P19 | `GET /items/{id}` | P0 |
| F-01-04 | Xuất PDF nhãn QR đơn lẻ | Admin, Thủ kho | P05, W17 | `GET /items/{id}/qr-label` | P1 |
| F-01-05 | Xuất PDF nhãn QR hàng loạt (danh sách) | Admin, Thủ kho | P20 | `POST /items/qr-labels/batch` | P1 |
| F-01-06 | Đánh dấu thiết bị MAINTENANCE / DISPOSED | Admin, Manager | W17 | `PATCH /items/{id}/status` | P1 |

---

## F-02 — Location Management

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-02-01 | Tạo / Sửa / Xóa Khu (Zone) | Admin | A01 | `POST/PUT/DELETE /locations/zones` | P0 |
| F-02-02 | Tạo / Sửa / Xóa Dãy (Aisle) trong Khu | Admin | A01 | `POST/PUT/DELETE /locations/aisles` | P0 |
| F-02-03 | Tạo / Sửa / Xóa Kệ (Shelf) trong Dãy | Admin | A01 | `POST/PUT/DELETE /locations/shelves` | P0 |
| F-02-04 | Tạo / Sửa / Xóa Tầng (Level) trong Kệ | Admin | A01 | `POST/PUT/DELETE /locations/levels` | P0 |
| F-02-05 | Xem cây cấu trúc kho (expandable tree) | Admin, Manager, Thủ kho | A01 | `GET /locations/tree` | P0 |
| F-02-06 | Xem bản đồ mặt bằng kho (heatmap lấp đầy) | Manager, C-level | W07 | `GET /dashboard/map` | P1 |
| F-02-07 | Xem trạng thái từng giá kệ (grid view) | Manager, Thủ kho | W08 | `GET /locations/shelves/status` | P1 |
| F-02-08 | Xem chi tiết vị trí (slide panel: sức chứa, hàng theo loại) | Manager, Thủ kho | W08b | `GET /locations/levels/{id}/detail` | P1 |
| F-02-09 | **Tổng quan nhà kho** — Xem tất cả khu, sức chứa, tỷ lệ lấp đầy, tồn theo khu | Admin, Manager | W-OV (mới) | `GET /locations/overview` | P1 |
| F-02-10 | **Xem hàng theo vị trí (Location Items)** — Màn hình `02_location_items` với cây vị trí 4 cấp tương tác (Khu → Dãy → Kệ → Tầng). **Hành vi chọn cấp:** Click vào bất kỳ cấp nào sẽ (1) highlight cấp được chọn, (2) hiển thị danh sách hàng tại cấp đó (cấp cao hơn = tổng hợp tất cả hàng bên trong), (3) cập nhật breadcrumb và thống kê (số thiết bị, % lấp đầy, giá trị), (4) cascade-render danh sách cấp con. **Bảng hàng** có cột Vị trí cụ thể (path đầy đủ), tìm kiếm, filter loại/trạng thái, phân trang 50/trang. **Không có nút Chuyển vị trí** trên màn này. | Manager, Thủ kho | W-LOC | `GET /locations/{id}/items` | P1 |
| F-02-11 | **Chuyển hàng giữa vị trí (Transfer)** — Màn hình riêng `06_transfer`. Chọn item(s) → chọn vị trí đích → xác nhận → ghi audit log (TX-09). **Không xuất hiện trên màn F-02-10.** | Manager, Thủ kho | W-TR | `POST /items/transfer` | P1 |
| F-02-12 | **Import hàng vào vị trí từ Excel** — Trên màn F-02-10, nút "📥 Import Excel" mở modal 3 bước: (1) Upload file `.xlsx/.xls/.csv` (kéo-thả hoặc click chọn) + hiển thị vị trí đích đang chọn trên cây + nút tải template mẫu; (2) Preview 5 dòng đầu + tổng số dòng + cảnh báo serial trùng; (3) Xác nhận với tóm tắt (hợp lệ/lỗi/tổng, vị trí đích, người thực hiện, sức chứa còn lại) → nhấn "Xác nhận Import" để thực hiện. Vị trí đích = cấp đang được chọn trên cây. | Manager, Thủ kho | W-LOC | `POST /locations/{id}/items/import` | P1 |

---

## F-03 — Warehouse Seeding

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-03-01 | Upload file Excel danh sách thiết bị | Admin, Manager | W23 | `POST /seeding/import` | P0 |
| F-03-02 | Preview & validate kết quả parse Excel | Admin, Manager | W23 | (trả về trong response F-03-01) | P0 |
| F-03-03 | Xác nhận import → tạo items PENDING_QR + sinh QR | Admin, Manager | W23 | `POST /seeding/confirm` (TX batch) | P0 |
| F-03-04 | Tải template Excel mẫu | Admin, Manager | W23 | `GET /seeding/template` | P1 |
| F-03-05 | Xem danh sách PENDING_QR (lọc theo batch, tiến độ) | Admin, Manager, Thủ kho | W24 | `GET /seeding/batches` · `GET /seeding/batches/{id}/items` | P0 |
| F-03-06 | Xuất PDF sheet QR để in nhãn | Admin, Manager, Thủ kho | W24 | `GET /seeding/batches/{id}/qr-sheet` | P0 |
| F-03-07 | PDA: xem danh sách PENDING_QR của batch | Thủ kho | P21 | `GET /seeding/pending` | P0 |
| F-03-08 | PDA: quét QR thiết bị → nhận dạng item PENDING_QR | Thủ kho | P22 | `POST /seeding/scan` | P0 |
| F-03-09 | PDA: xác nhận vị trí → item ACTIVE (TX-08) | Thủ kho | P22, P23 | `POST /seeding/assign` | P0 |
| F-03-10 | Xem tiến độ gán vị trí theo batch | Admin, Manager | W24 | `GET /seeding/batches/{id}/progress` | P1 |

---

## F-04 — Import Flow (Nhập kho)

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-04-01 | Tạo phiếu nhập mới (nguồn hàng + hạng mục + đơn giá) | Manager, Thủ kho | W13, W14 | `POST /receipts` | P0 |
| F-04-02 | Thêm / xóa hạng mục trong phiếu DRAFT | Manager, Thủ kho | W14 | `POST/DELETE /receipt-items` | P0 |
| F-04-03 | Chuyển phiếu sang OPEN (hiện trên PDA) | Manager, Thủ kho | W14 | `PATCH /receipts/{id}/status` {status: OPEN} | P0 |
| F-04-04 | PDA: xem danh sách phiếu nhập OPEN | Thủ kho | P03 | `GET /receipts?status=OPEN` | P0 |
| F-04-05 | PDA: xem chi tiết phiếu + danh sách hạng mục | Thủ kho | P04 | `GET /receipts/{id}` | P0 |
| F-04-06 | PDA: quét QR xác nhận item vật lý | Thủ kho | P05 | `PATCH /receipt-items/{id}/scan` | P0 |
| F-04-07 | PDA: chọn vị trí đặt thiết bị (cascade Khu/Dãy/Kệ/Tầng) | Thủ kho | P06 | `PATCH /receipt-items/{id}/location` | P0 |
| F-04-08 | PDA: báo hoàn tất quét → phiếu SCAN_DONE | Thủ kho | P07 | `PATCH /receipts/{id}/status` {status: SCAN_DONE} | P0 |
| F-04-09 | PC: xem realtime tiến độ PDA đang scan | Manager, Thủ kho | W14 mode Theo dõi | `GET /receipts/{id}/progress` | P1 |
| F-04-10 | PC: review kết quả đầy đủ + Submit phiếu (TX-01) | Manager, Thủ kho | W14 mode Review | `POST /receipts/{id}/submit` | P0 |
| F-04-11 | PC: Void phiếu | Manager | W14 | `POST /receipts/{id}/void` (TX-05) | P1 |
| F-04-12 | Xuất PDF phiếu nhập | Manager, Thủ kho | W14 | `GET /receipts/{id}/pdf` | P1 |

---

## F-05 — Export Flow (Xuất kho)

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-05-01 | Tạo phiếu xuất mới (đơn vị nhận + hạng mục + vị trí gợi ý) | Manager, Thủ kho | W15, W16 | `POST /issues` | P0 |
| F-05-02 | Thêm / xóa hạng mục trong phiếu DRAFT | Manager, Thủ kho | W16 | `POST/DELETE /issue-items` | P0 |
| F-05-03 | Chuyển phiếu sang OPEN | Manager, Thủ kho | W16 | `PATCH /issues/{id}/status` {status: OPEN} | P0 |
| F-05-04 | PDA: xem danh sách phiếu xuất OPEN | Thủ kho | P08 | `GET /issues?status=OPEN` | P0 |
| F-05-05 | PDA: xem chi tiết phiếu + vị trí gợi ý từng hạng mục | Thủ kho | P09 | `GET /issues/{id}` | P0 |
| F-05-06 | PDA: quét QR tại vị trí xác nhận đúng hàng (bước pháp lý) | Thủ kho | P10 | `POST /issue-items/{id}/confirm-qr` | P0 |
| F-05-07 | PDA: ghi SL thực xuất | Thủ kho | P11 | `PATCH /issue-items/{id}/qty-actual` | P0 |
| F-05-08 | PDA: báo hoàn tất → phiếu SCAN_DONE | Thủ kho | P12 | `PATCH /issues/{id}/status` {status: SCAN_DONE} | P0 |
| F-05-09 | PC: review kết quả + Submit (TX-02) | Manager, Thủ kho | W16 mode Review | `POST /issues/{id}/submit` | P0 |
| F-05-10 | PC: Void phiếu xuất | Manager | W16 | `POST /issues/{id}/void` (TX-05) | P1 |
| F-05-11 | Xuất PDF phiếu xuất | Manager, Thủ kho | W16 | `GET /issues/{id}/pdf` | P1 |

---

## F-06 — Price History

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-06-01 | Xem giá hiện tại của 1 mã mở rộng | Tất cả | A07, W22 | `GET /catalog/extensions/{id}/prices/current` | P0 |
| F-06-02 | Xem toàn bộ lịch sử giá (theo thời gian) | Admin, Manager | A07 tab Giá | `GET /catalog/extensions/{id}/prices` | P1 |
| F-06-03 | Tra cứu giá tại thời điểm cụ thể | Manager | W22 | `GET /catalog/extensions/{id}/prices?at=DATE` | P1 |

---

## F-07 — Inventory Engine

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-07-01 | Xem tồn kho hiện tại theo mã mở rộng | Tất cả | W17, Dashboard | `GET /inventory` | P0 |
| F-07-02 | Cấu hình ngưỡng min/max cho mã hàng | Admin, Manager | A07 | `PATCH /inventory/{item_id}/threshold` | P1 |
| F-07-03 | Xem danh sách hàng dưới ngưỡng tối thiểu | Manager | Dashboard W01 | `GET /inventory/alerts/low-stock` | P1 |
| F-07-04 | Xem danh sách hàng tồn lâu chưa xuất | Manager | Dashboard W01 | `GET /inventory/alerts/stale` | P2 |

---

## F-08 — Audit Log

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-08-01 | Tra cứu audit log (filter: actor, action, entity, thời gian) | Admin, Manager | W18 | `GET /audit-logs` | P1 |
| F-08-02 | Xem chi tiết 1 log entry (old_value vs new_value) | Admin, Manager | W18 | `GET /audit-logs/{id}` | P1 |

---

## F-09 — Inventory Check (Kiểm kê)

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-09-01 | Tạo phiên kiểm kê (chọn phạm vi + snapshot T0) | Thủ kho | P13 | `POST /inventory-sessions` | P0 |
| F-09-02 | PDA: quét QR từng thiết bị trong phiên | Thủ kho | P14 | `POST /inventory-sessions/{id}/scan` | P0 |
| F-09-03 | PDA: xem realtime tiến độ + danh sách chênh lệch | Thủ kho | P15 | `GET /inventory-sessions/{id}/progress` | P0 |
| F-09-04 | PDA: ghi nguyên nhân chênh lệch | Thủ kho | P16 | `PATCH /inventory-discrepancies/{id}/reason` | P0 |
| F-09-05 | Đóng phiên → điều chỉnh tồn + xuất biên bản PDF (TX-04) | Thủ kho | P17 | `POST /inventory-sessions/{id}/close` | P0 |
| F-09-06 | Manager force-close phiên bị treo | Manager | Web | `POST /inventory-sessions/{id}/force-close` | P1 |
| F-09-07 | Sync dữ liệu offline khi có LAN | Thủ kho | PDA auto | `POST /inventory-sessions/{id}/sync` | P0 |

---

## F-10 — RBAC

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-10-01 | Đăng nhập (username + password → JWT) | Tất cả | P01, W01 Login | `POST /auth/login` | P0 |
| F-10-02 | Refresh token | Tất cả | Auto | `POST /auth/refresh` | P0 |
| F-10-03 | Đăng xuất | Tất cả | Tài khoản | `POST /auth/logout` | P0 |
| F-10-04 | Tạo user mới | Admin | A02 | `POST /users` | P0 |
| F-10-05 | Sửa thông tin / role user | Admin | A02 | `PUT /users/{id}` | P0 |
| F-10-06 | Vô hiệu hóa / kích hoạt user | Admin | A02 | `PATCH /users/{id}/status` | P0 |
| F-10-07 | Xem danh sách users | Admin | A02 | `GET /users` | P0 |

---

## F-11 — Offline Sync

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-11-01 | Enqueue thao tác khi offline (IndexedDB) | PDA tự động | PDA | Client-side only | P0 |
| F-11-02 | Phát hiện có LAN → batch sync lên server | PDA tự động | PDA | `POST /sync/batch` | P0 |
| F-11-03 | Server trả conflict (409) → PDA hiển thị cảnh báo | PDA tự động | PDA | (response handling) | P0 |

---

## F-12 — C-level Dashboard

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-12-01 | Xem KPI tổng quan (5 ROW) | Manager, C-level, Viewer | W01 | `GET /dashboard/summary` | P1 |
| F-12-02 | Xem chi tiết sensor nhiệt độ / độ ẩm | Manager | W03, W04 | `GET /dashboard/sensors?type=` | P1 |
| F-12-03 | Xem trạng thái PCCN | Manager | W05 | `GET /dashboard/sensors?type=PCCN` | P1 |
| F-12-04 | Xem bản đồ mặt bằng kho (heatmap) | Manager | W07 | `GET /dashboard/map` | P1 |
| F-12-05 | Xem grid trạng thái giá kệ | Manager | W08 | `GET /locations/shelves/status` | P1 |
| F-12-06 | Xem danh sách cảnh báo tồn kho | Manager | W01 ROW4 | `GET /inventory/alerts` | P1 |
| F-12-07 | Xem tasks cần xử lý (phiếu SCAN_DONE chờ submit) | Manager | W01 ROW5 | `GET /dashboard/tasks` | P1 |

---

## F-13 — Reports

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-13-01 | Báo cáo tổng hợp theo mã chuẩn | Manager, Admin | W19 | `GET /reports/catalog-standard` | P1 |
| F-13-02 | Báo cáo giá trị tồn kho (W20) | Manager, Admin | W20 | `GET /reports/inventory-value` | P1 |
| F-13-03 | Báo cáo tồn kho theo vị trí (W21) | Manager, Admin | W21 | `GET /reports/location` | P1 |
| F-13-04 | Lịch sử xuất nhập theo mã hàng (W22) | Manager, Admin, Thủ kho | W22 | `GET /reports/item-history/{ext_id}` | P1 |
| F-13-05 | Xuất Excel async | Manager, Admin | W19–W22 | `POST /reports/export` {type, format: xlsx} | P1 |
| F-13-06 | Xuất PDF async | Manager, Admin | W19–W22 | `POST /reports/export` {type, format: pdf} | P2 |

---

## F-14 — Sensor Integration

| Feature ID | Chức năng | Role | Màn hình | API | Priority |
|---|---|---|---|---|---|
| F-14-01 | Thu thập reading từ sensor gateway | Hệ thống | Auto | `POST /sensors/readings` (từ gateway) | P1 |
| F-14-02 | Xem reading hiện tại của từng sensor | Manager | W03–W06 | `GET /sensors/latest` | P1 |
| F-14-03 | Cấu hình ngưỡng cảnh báo sensor | Admin | A05 | `PUT /sensors/{id}/thresholds` | P1 |
| F-14-04 | Alert PCCN kích hoạt ngay lập tức | Hệ thống | Auto | Trigger T-04 (server-side) | P0 |
| F-14-05 | Alert nhiệt/ẩm khi vượt ngưỡng config | Hệ thống | Auto | Trigger T-04 variant | P1 |

---

*Tổng: 92 features · 15 modules · Priority P0: 46 · P1: 39 · P2: 7*  
*Ngày tạo: 2026-05-04 | Sprint: 8 | Cập nhật: 2026-05-08 (F-02-10 làm rõ UX cây vị trí tương tác; F-02-11 tách màn riêng; thêm F-02-12 Import Excel vào vị trí) | Đọc cùng: `Entity_Schema.md`, `Product_Spec.md`*
