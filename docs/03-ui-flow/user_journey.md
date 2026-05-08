# S4a — User Journey & Screen List

> **Loại tài liệu:** Wireframe & Prototype — Part A (Sprint 4)  
> **Input từ:** `S3_solution_TOBE_modules.md`  
> **Ngày tạo:** 2026-04-28 | **Đọc cùng với:** `S4b_wireframe_validation_rules.md`

---

## 1. USER JOURNEY THEO ROLE

### 🧑‍🔧 Role: Thủ kho / Manager — Luồng Nhập kho (PC Web + PDA)

> **Mô hình:** PC tạo phiếu và submit — PDA chỉ scan serial/QR xác nhận hàng vật lý.

**Bước 1–2: PC Web tạo phiếu**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 1 | Mở browser, click "+ Tạo phiếu nhập" | W13 Danh sách phiếu nhập | Khởi tạo phiếu | Quick |
| 2 | Nhập nguồn hàng, thêm hạng mục (mã, SL, đơn giá), chuyển sang OPEN | W14 Tạo phiếu nhập | Xác định cần nhập gì — bao nhiêu — giá bao nhiêu | Decision |

**Bước 3–7: PDA scan vật lý**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 3 | Mở PDA, thấy danh sách phiếu OPEN | P03 Danh sách phiếu nhập OPEN | Biết phiếu nào cần làm hôm nay | Clear |
| 4 | Chọn phiếu → Thấy danh sách hạng mục, chọn 1 | P04 Chi tiết phiếu nhập (PDA) | Biết cần quét gì | Focused |
| 5 | Quét QR vật lý từng thiết bị (hoặc tạo QR mới nếu chưa có) | P05 Quét QR / Tạo QR mới | Xác nhận serial vật lý | Key action |
| 6 | Chọn vị trí đặt thiết bị vừa scan | P06 Chọn vị trí nhập | Mapping thiết bị–kệ | Relieved |
| 7 | Lặp 5–6 đến đủ SL. Bấm "Đã quét xong" | P07 Báo hoàn tất quét | Thông báo cho PC | Confident |

**Bước 8–9: PC Web review và Submit**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 8 | Xem realtime tiến độ PDA đang scan (polling/WebSocket) | W16 — Mode Theo dõi | Kiểm soát tiến độ | Confident |
| 9 | Sau khi PDA báo SCAN_DONE: review đầy đủ serial + SL + đơn vị nhận → Submit | W16 — Mode Review | Chốt chính thức, phiếu SUBMITTED | Confident |

---

### 🧹 Role: Admin / Manager — Luồng Khởi tạo tồn kho (Warehouse Seeding)

> **Mô hình:** PC tạo dữ liệu (Excel import + sinh QR) → In nhãn dán thiết bị → PDA quét QR gán vị trí.  
> **Đây không phải nhập kho từ NCC** — đây là số hóa hàng đã có vật lý, chưa có dữ liệu digital.

**Bước 1–2: PC Web import Excel**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 1 | Mở Web → vào mục Khởi tạo tồn kho → Upload file Excel | W23 Import Excel | Nhập danh sách tất cả thiết bị cần số hóa | Systematic |
| 2 | Preview bảng kết quả parse → sửa lỗi nếu có → Xác nhận Import | W23 Import Excel | Kiểm tra dữ liệu trước khi vào DB | Careful |

**Bước 3: In nhãn QR (vật lý)**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 3 | Xem danh sách PENDING_QR → Chọn batch → Xuất sheet QR → In và dán nhãn | W24 Danh sách PENDING_QR | Tạo nhãn vật lý cho từng thiết bị | Systematic |

**Bước 4–6: PDA gán vị trí**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 4 | Mở PDA → Thấy danh sách item PENDING_QR theo batch | P21 Danh sách PENDING_QR (PDA) | Biết còn bao nhiêu item cần xử lý | Clear |
| 5 | Đến kệ → Quét QR trên thiết bị → Hệ thống hiển thị thông tin item | P22 Quét QR gán vị trí | Xác nhận đúng thiết bị cần gán | Key action |
| 6 | Chọn Khu/Dãy/Kệ/Tầng → Confirm → item ACTIVE → Lặp cho item tiếp theo | P23 Xác nhận vị trí | Gán thiết bị vào kho — chuyển ACTIVE | Relieved |

---

### 🧑‍🔧 Role: Thủ kho / Manager — Luồng Xuất kho (PC Web + PDA)

> **Mô hình:** PC tạo phiếu và submit — PDA đến kệ lấy đúng hàng (bước pháp lý giữ nguyên).

**Bước 1–2: PC Web tạo phiếu**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 1 | Click "+ Tạo phiếu xuất" | W15 Danh sách phiếu xuất | Khởi tạo phiếu | Quick |
| 2 | Nhập đơn vị nhận, thêm hạng mục (mã, SL yêu cầu), xem vị trí gợi ý, chuyển sang OPEN | W16 Tạo phiếu xuất | Xác định cần xuất gì — lấy từ đâu | Decision |

**Bước 3–7: PDA thực hiện lấy hàng**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 3 | Mở PDA, xem danh sách phiếu xuất OPEN | P08 Danh sách phiếu xuất OPEN | Biết phiếu nào cần thực hiện | Clear |
| 4 | Chọn phiếu → Thấy hạng mục + vị trí gợi ý | P09 Chi tiết phiếu xuất (PDA) | Biết phải đến đâu lấy gì | Directed |
| 5 | Đến vị trí → Quét QR thiết bị thực tế | **P10 Xác nhận QR tại vị trí** | **Bằng chứng pháp lý — lấy đúng hàng** | Critical |
| 6 | Nhập SL thực xuất (có thể < yêu cầu) | P11 Ghi SL thực xuất | Ghi số thực tế | Flexible |
| 7 | Lặp 4–6 đến xong tất cả hạng mục. Bấm "Đã quét xong" | P12 Báo hoàn tất quét | Thông báo cho PC | Confident |

**Bước 8–9: PC Web review và submit**

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 8 | Xem kết quả PDA (serial, SL thực xuất), đơn vị nhận xác nhận | W16 Review phiếu xuất | Kiểm tra trước khi chốt | Careful |
| 9 | Submit → Tồn giảm, PDF, alert nếu tồn thấp | W16 Submit | Hoàn tất bàn giao | ✅ Done |
| **Kết quả** | Phiếu xuất PDF | — | Tồn kho giảm, audit log ghi | ✅ Done |

---

### 🧑‍🔧 Role: Thủ kho — Luồng Kiểm kê (PDA)

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 1 | Tap "Kiểm kê" | Home PDA | Bắt đầu phiên | Purposeful |
| 2 | Chọn phạm vi (Toàn kho / Khu / Chủng loại) | Tạo phiên kiểm kê | Xác định scope | Clear |
| 3 | Di chuyển từng khu, Quét QR từng thiết bị | Quét QR kiểm kê | Ghi nhận thực tế | Physical |
| 4 | Xem realtime: ✅ Đã quét / ❓ Chưa quét / ⚠️ Chênh lệch | Tiến độ kiểm kê | Biết còn bao nhiêu chưa xong | Informed |
| 5 | Xem danh sách chênh lệch | Kết quả đối chiếu | Phát hiện sai lệch | Alert |
| 6 | Ghi nguyên nhân từng chênh lệch | Ghi chú chênh lệch | Lý giải pháp lý | Accountable |
| 7 | Đóng phiên | Đóng phiên | Xuất biên bản | ✅ Done |
| **Kết quả** | Biên bản kiểm kê PDF | — | Tồn kho điều chỉnh, audit log | ✅ Done |

---

### 📊 Role: Manager/C-level — Dashboard

| Bước | Thao tác | Màn hình | Mục tiêu bước | Cảm xúc |
|---|---|---|---|---|
| 1 | Mở browser, đăng nhập | Login Web | Xác thực | Quick |
| 2 | Thấy ngay Dashboard tổng quan | Dashboard chính | Nắm tình hình trong 30 giây | Informed |
| 3 | Click thẻ KPI → xem chi tiết | Drill-down (bản đồ/list) | Đi sâu vào vấn đề | Investigative |
| 4 | Xem bảng cảnh báo tồn kho | Alert Tables | Phát hiện hàng cần xử lý | Proactive |
| 5 | Xem "Việc cần xử lý" | Pending Tasks | Biết phiếu nào đang chờ | Decision-making |
| **Kết quả** | Quyết định dựa trên data | — | Không cần hỏi Zalo thủ kho | ✅ Done |

---

## 2. SCREEN LIST ĐẦY ĐỦ

### 📱 PDA Screens — Thủ kho

| ID | Tên màn hình | Mục đích | Role | Khi nào dùng |
|---|---|---|---|---|
| P01 | Login PDA | Đăng nhập | Tất cả | Đầu ca làm việc |
| P02 | Home PDA | Menu chính: Nhập kho / Xuất kho / Kiểm kê / Tìm kiếm | Thủ kho | Sau đăng nhập |
| P03 | **Danh sách phiếu nhập OPEN** | Xem phiếu nhập đã tạo từ PC đang chờ scan — PDA chọn 1 phiếu để bắt đầu | Thủ kho | Khi có hàng về, sau khi PC đã tạo phiếu |
| P04 | **Chi tiết phiếu nhập (PDA)** | Xem danh sách hạng mục trong phiếu (mã, SL yêu cầu, SL đã quét); chọn 1 hạng mục để bắt đầu scan | Thủ kho | Trong luồng nhập — sau khi chọn phiếu |
| P05 | Quét QR / Tạo QR mới | Quét QR vật lý để xác nhận serial; nếu chưa có QR → sinh QR mới | Thủ kho | Với từng item trong hạng mục |
| P06 | Chọn vị trí nhập | Gợi ý + xác nhận Khu/Dãy/Kệ/Tầng cho item vừa scan | Thủ kho | Sau khi scan xong 1 item |
| P07 | **Báo hoàn tất quét — Nhập kho** | Xem tổng kết đã scan (SL yêu cầu vs đã quét); bấm "Đã xong" → phiếu chuyển SCAN_DONE, PC nhận thông báo | Thủ kho | Sau khi scan đủ tất cả hạng mục |
| P08 | **Danh sách phiếu xuất OPEN** | Xem phiếu xuất đã tạo từ PC đang chờ thực hiện — PDA chọn 1 phiếu | Thủ kho | Khi có yêu cầu xuất, sau khi PC đã tạo phiếu |
| P09 | **Chi tiết phiếu xuất (PDA)** | Xem danh sách hạng mục + vị trí gợi ý lấy hàng (Khu/Dãy/Kệ/Tầng) — không thêm/xóa được | Thủ kho | Trong luồng xuất — sau khi chọn phiếu |
| P10 | **Xác nhận QR tại vị trí** | Đến vị trí → Quét QR thiết bị thực tế → Hệ thống match | Thủ kho | **Bước pháp lý cốt lõi** — khi đứng tại kệ |
| P11 | Ghi SL thực xuất | Nhập SL thực tế xuất (có thể < SL yêu cầu — partial ok) | Thủ kho | Sau khi QR matched |
| P12 | **Báo hoàn tất quét — Xuất kho** | Xem tổng kết đã quét; bấm "Đã xong" → phiếu chuyển SCAN_DONE, PC nhận thông báo | Thủ kho | Sau khi hoàn tất tất cả hạng mục |
| P13 | Tạo phiên kiểm kê | Chọn phạm vi, bắt đầu phiên | Thủ kho | Khi cần kiểm kê |
| P14 | Quét QR kiểm kê | Quét từng thiết bị thực tế | Thủ kho | Trong quá trình kiểm kê |
| P15 | Tiến độ kiểm kê | Realtime: đã quét / chưa / chênh lệch | Thủ kho | Trong quá trình kiểm kê |
| P16 | Kết quả đối chiếu & Ghi chú | Danh sách chênh lệch, nhập nguyên nhân | Thủ kho | Sau khi quét xong |
| P17 | Đóng phiên kiểm kê | Confirm, xuất biên bản | Thủ kho | Kết thúc kiểm kê |
| P18 | Tìm kiếm thiết bị | Tra cứu vị trí, tồn, lịch sử 1 thiết bị | Thủ kho | Tra cứu nhanh |
| P19 | Lịch sử thiết bị | Chuỗi nhập-xuất của 1 thiết bị | Thủ kho | Truy vết |
| P20 | In nhãn QR hàng loạt | Chọn danh sách → in batch | Thủ kho | Nhập lô hàng lớn |
| **P21** | **Danh sách PENDING_QR (PDA)** | Xem danh sách item đã import Excel chưa được gán vị trí; lọc theo batch import | Thủ kho | Trong luồng Khởi tạo tồn kho |
| **P22** | **Quét QR — Gán vị trí** | Quét QR thiết bị → Hiển thị thông tin item; sau đó chọn vị trí Khu/Dãy/Kệ/Tầng để gán | Thủ kho | Key action: gán vị trí vật lý |
| **P23** | **Xác nhận & hoàn tất gán vị trí** | Hiển thị kết quả: item ACTIVE, vị trí đã lưu; nút Quét tiếp / Xem tiến độ | Thủ kho | Sau mỗi lần quét thành công |

### 🖥️ Web Screens — Dashboard & Drill-down (Manager/C-level)

| ID | Tên màn hình | Mục đích | Role | Khi nào dùng |
|---|---|---|---|---|
| W01 | Login Web | Đăng nhập web | Tất cả | Đầu phiên |
| W02 | **Dashboard chính** | Tổng quan 5 ROW: Sensor/Năng lực/Tồn/Cảnh báo/Tasks | Manager, C-level | Hàng ngày |
| W03 | Drill-down: Bản đồ nhiệt độ | Bản đồ mặt bằng kho tô màu theo nhiệt độ từng vùng | Manager | Khi click thẻ Nhiệt độ |
| W04 | Drill-down: Bản đồ độ ẩm | Bản đồ mặt bằng kho tô màu theo độ ẩm | Manager | Khi click thẻ Độ ẩm |
| W05 | Drill-down: Bản đồ PCCN | Vị trí + trạng thái từng cảm biến cháy/khói | Manager | Khi click thẻ PCCN |
| W06 | Drill-down: Người ra/vào | Danh sách lượt ra/vào trong ngày | Manager | Khi click thẻ Người |
| W07 | Drill-down: Mặt bằng kho | Khu vực trống/đầy, diện tích từng khu | Manager | Khi click thẻ Diện tích |
| W08 | Drill-down: Trạng thái giá kệ | Tree grid: Khu > Dãy > Kệ > Tầng + % lấp đầy | Manager | Khi click thẻ Giá kệ |
| W09 | Cảnh báo: Tồn thấp/cao | Danh sách hàng dưới/trên ngưỡng | Manager, C-level | Tab trong ROW 4 |
| W10 | Cảnh báo: Hết hạn/Sắp hết hạn | Danh sách hàng hết hạn, còn N ngày | Manager, C-level | Tab trong ROW 4 |
| W11 | Cảnh báo: Tồn lâu | Hàng chưa xuất quá N ngày | Manager, C-level | Tab trong ROW 4 |
| W12 | Cảnh báo: Cấp 5 / Lỗi hỏng | Hàng được đánh dấu hỏng/lỗi | Manager, C-level | Tab trong ROW 4 |
| W13 | Danh sách phiếu nhập | Lịch sử phiếu nhập (filter, search); nút **[+ Tạo phiếu nhập]**; badge trạng thái PDA (OPEN / SCANNING / SCAN_DONE) | Thủ kho, Manager | Tra cứu + tạo phiếu mới |
| W14 | **Tạo / Chi tiết phiếu nhập** | **Mode Tạo:** nhập nguồn hàng, thêm hạng mục (mã catalog, SL, đơn giá), chuyển OPEN. **Mode Theo dõi:** xem realtime serial đã quét từ PDA, tiến độ từng hạng mục. **Mode Review:** review đầy đủ + Submit | Thủ kho, Manager | Tạo phiếu, theo dõi PDA, submit |
| W15 | Danh sách phiếu xuất | Lịch sử phiếu xuất (filter, search); nút **[+ Tạo phiếu xuất]**; badge trạng thái PDA | Thủ kho, Manager | Tra cứu + tạo phiếu mới |
| W16 | **Tạo / Chi tiết phiếu xuất** | **Mode Tạo:** nhập đơn vị nhận, thêm hạng mục, xem vị trí suggest, chuyển OPEN. **Mode Theo dõi:** xem realtime QR xác nhận từ PDA. **Mode Review:** review + Submit + PDF | Thủ kho, Manager | Tạo phiếu, theo dõi PDA, submit |
| W17 | Tìm kiếm thiết bị (Web) | Tra cứu nhanh tồn + vị trí + lịch sử | Tất cả | Tra cứu |
| W18 | Audit Log Viewer | Tra cứu lịch sử thao tác theo người/thiết bị/thời gian | Admin, Manager | Điều tra |
| **W08b** | **Chi tiết vị trí (Location Detail)** | Side panel / full page khi click vào 1 kệ trong sơ đồ: xem số lượng hàng, sức chứa, lấp đầy %, trạng thái; danh sách hàng phân theo loại (Thường xuyên / Đột xuất / Dự phòng) và theo danh mục | Manager, Thủ kho | Khi click vào kệ/khu trong W07 hoặc W08 |
| **W20** | **Báo cáo giá trị tồn kho** | Tổng giá trị tồn kho nhóm theo mã catalog extension, sắp xếp theo giá trị giảm dần, có filter theo loại hàng, xuất Excel/PDF | Manager, Admin | Theo kỳ báo cáo |
| **W21** | **Báo cáo theo vị trí** | Tổng tồn kho nhóm theo Khu/Dãy/Kệ (người dùng chọn cấp), hiển thị sức chứa, đang dùng, lấp đầy % và giá trị hàng, xuất Excel/PDF | Manager, Admin | Theo kỳ báo cáo |
| **W22** | **Lịch sử xuất nhập theo mã hàng** | Tra cứu toàn bộ giao dịch nhập/xuất của 1 mã catalog (tổng hợp tất cả thiết bị cùng loại), xem biến động giá theo thời gian, tổng nhập / tổng xuất / tồn hiện tại. *(Khác P19/W17: P19/W17 theo thiết bị vật lý; W22 theo mã catalog)* | Manager, Admin, Thủ kho | Khi cần tra cứu lịch sử giao dịch của 1 loại hàng |
| **W23** | **Import Excel — Khởi tạo tồn kho** | Upload file Excel danh sách thiết bị; preview + validate; confirm import → tạo items PENDING_QR + sinh QR; xuất sheet QR để in | Admin, Manager | Khi triển khai hệ thống lần đầu hoặc nhập lô thiết bị chưa số hóa |
| **W24** | **Danh sách PENDING_QR & In QR** | Xem toàn bộ items PENDING_QR (lọc theo batch); xem tiến độ gán vị trí; xuất lại sheet QR nếu cần in thêm | Admin, Manager, Thủ kho | Quản lý luồng Khởi tạo tồn kho |

### ⚙️ Web Screens — Admin

| ID | Tên màn hình | Mục đích | Role | Khi nào dùng |
|---|---|---|---|---|
| A01 | Quản lý cấu trúc kho | CRUD Khu/Dãy/Kệ/Tầng, set diện tích | Admin | Setup ban đầu + khi thay đổi |
| A02 | Quản lý danh mục thiết bị | CRUD chủng loại, đơn vị tính, ngưỡng hạn sử dụng | Admin | Setup + bổ sung |
| A03 | Quản lý người dùng | CRUD users, gán role | Admin | Khi có nhân sự mới/nghỉ |
| A04 | Cấu hình ngưỡng cảnh báo | Ngưỡng nhiệt độ/độ ẩm/tồn thấp/tồn cao/tồn lâu | Admin | Setup + điều chỉnh |
| A05 | Quản lý cảm biến | Danh sách cảm biến, vị trí, trạng thái | Admin | Setup + bảo trì |
| **A06** | **Danh mục chuẩn cấp trên** | Xem + Import danh mục mã chuẩn (`A.xx.xx.xx.xx.xxx`) từ file Excel/CSV — chỉ đọc sau khi import | Admin | Khi nhận danh mục mới từ cấp trên |
| **A07** | **Mã mở rộng đơn vị** | CRUD mã mở rộng gắn với mã chuẩn — xóa bị khóa nếu còn tồn kho | Admin | Khi cần phân loại chi tiết hơn |

### 🖥️ Web Screens — Báo cáo (bổ sung)

| ID | Tên màn hình | Mục đích | Role | Khi nào dùng |
|---|---|---|---|---|
| W19 | Báo cáo tổng hợp theo mã chuẩn | Aggregate tồn kho theo mã `A.xx.xx.xx.xx.xxx` → xuất báo cáo lên cấp trên | Manager, Admin | Theo kỳ báo cáo |

> **Ghi chú bổ sung (2026-05-01):** A06, A07, W19 được thêm sau khi khảo sát bổ sung phát hiện hệ thống danh mục 2 tầng (chuẩn cấp trên + mở rộng đơn vị). Xem chi tiết: `sprints/sprint-4_wireframe/SUPPLEMENT_catalog_management.md`

> **Ghi chú bổ sung (2026-05-04 — lần 1):** W08b, W20, W21, W22 được thêm theo yêu cầu bổ sung nghiệp vụ quản lý kho. Xem chi tiết: `sprints/sprint-4_wireframe/SUPPLEMENT_inventory_management.md`

> **Ghi chú bổ sung (2026-05-04 — lần 2):** Luồng Nhập/Xuất kho được tái thiết kế từ PDA-centric sang **PC+PDA Hybrid**. PDA chỉ scan serial/QR vật lý, không tạo và không submit phiếu. PC Web là nơi tạo phiếu, quản lý hạng mục và submit. Màn hình P03/P07/P08/P12 đổi vai trò; W13–W16 được nâng cấp. RULE_30–33 bổ sung. Xem chi tiết: `sprints/sprint-4_wireframe/SUPPLEMENT_workflow_hybrid_redesign.md`

> **Ghi chú bổ sung (2026-05-04 — lần 3):** Luồng **Khởi tạo tồn kho** (Warehouse Seeding) được bổ sung — số hóa hàng đã có vật lý qua 3 phase: Excel Import → In QR → PDA Gán vị trí. Thêm W23, W24, P21, P22, P23. RULE_34–37 bổ sung.

**Tổng: 50 màn hình** (P01–P23: 23 PDA | W01–W24: 24 Web | A01–A07: 7 Admin — Web)
