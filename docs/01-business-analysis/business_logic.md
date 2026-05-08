# S2.5 — Business Logic: Reverse Engineering, IPO Model & WBS

> **Loại tài liệu:** Business Logic Modeling (Sprint 2.5)  
> **Input từ:** `S2_problem_statement_rootcause_priority.md`  
> **Ngày tạo:** 2026-04-28 | **Trạng thái:** Hoàn thành — chờ Owner review  
> **Tham chiếu bởi:** Sprint 3 — Ideation

---

## GIẢ ĐỊNH ÁP DỤNG (thay cho 3 câu hỏi mở)

| Mã | Giả định | Lý do |
|---|---|---|
| GĐ-1 | Face recognition → v2. Dashboard dùng badge/RFID counter đơn giản | Quá phức tạp cho Level 1, lệch scope quản lý hàng hóa |
| GĐ-2 | Số liệu diện tích/giá kệ = tham số cấu hình do Admin nhập khi setup | Cho phép linh hoạt, không hardcode |
| GĐ-3 | Approval workflow: thiết kế DB sẵn `status/approved_by`, không làm UI MVP | Đáp ứng yêu cầu "có khả năng mở rộng" mà không tăng scope |

---

## 1. PHÂN TÍCH NGƯỢC — REVERSE ENGINEERING

> Đảo ngược từ Điểm Đích → Điểm Xuất Phát

### Outcome (Mục tiêu tối thượng)
> **Quản lý tài sản công nghệ thông tin của nhà nước một cách minh bạch, chính xác và có thể kiểm chứng bất kỳ lúc nào.**

### Output (Bằng chứng/Tài liệu tạo ra)
Để đạt Outcome trên, hệ thống phải tạo ra:

| # | Output | Mô tả | Ai nhận |
|---|---|---|---|
| O-1 | **Phiếu nhập kho điện tử** | Có số phiếu, timestamp, danh sách hàng + vị trí, người thực hiện | Thủ kho, Lưu trữ |
| O-2 | **Phiếu xuất kho điện tử** | Có số phiếu, timestamp, danh sách hàng + serial, đơn vị nhận | Thủ kho, Đơn vị nhận |
| O-3 | **Audit Log bất biến** | Mọi thao tác: Who/When/What/Old→New | Hệ thống (append-only) |
| O-4 | **Tồn kho realtime** | Số lượng chính xác tại mọi thời điểm | Dashboard, Kiểm kê |
| O-5 | **Biên bản kiểm kê** | Đối chiếu thực tế vs hệ thống, danh sách chênh lệch | Quản lý, Lưu trữ |
| O-6 | **Dashboard KPI** | Tồn kho, sensor, cảnh báo, năng lực kho | C-level, Manager |

> **Phát hiện quan trọng:** Phiếu điện tử (O-1, O-2) là bằng chứng pháp lý — đây là MVP-0, phải làm trước dashboard.

### Activities (Thao tác xào nấu dữ liệu)
Để tạo ra các Output trên, các role phải thực hiện:

| Activity | Role | Tạo ra Output |
|---|---|---|
| Quét QR nhận diện thiết bị | Thủ kho | — |
| Ghi nhận thiết bị + vị trí vào phiếu | Thủ kho | → O-1, O-2 |
| Xác nhận hoàn tất giao dịch | Thủ kho | → O-3, O-4 |
| Quét QR kiểm đếm thực tế | Kiểm kê viên | → O-5 |
| Hệ thống tự tổng hợp KPI | Tự động | → O-6 |
| Hệ thống ghi log mọi thao tác | Tự động | → O-3 |

### Input (Đầu vào bắt buộc — bóp chặt ngăn rác dữ liệu)

| Input | Bắt buộc/Tùy chọn | Dùng cho |
|---|---|---|
| Mã QR thiết bị (scan) | **Bắt buộc** | Nhận diện thiết bị trong mọi giao dịch |
| Thông tin yêu cầu xuất (đơn vị, người nhận) | **Bắt buộc** | Tạo phiếu xuất |
| Vị trí đặt hàng (Khu/Dãy/Kệ/Tầng) | **Bắt buộc** khi nhập | Mapping vị trí |
| Danh tính người thực hiện (login) | **Bắt buộc** | Audit log |
| Số lượng (nhập/xuất) | **Bắt buộc** | Cập nhật tồn |
| Serial number | Tùy chọn (30% không có) | Thay bằng QR nội bộ |
| Ghi chú | Tùy chọn | Thông tin bổ sung |

---

## 2. MÔ PHỎNG XUÔI — IPO MODEL THEO TỪNG ROLE

> Output của role này = Input của role tiếp theo. Xác lập đường xích không đứt gãy.

### Sơ đồ xích IPO tổng thể

```mermaid
flowchart LR
    subgraph EXT["🏢 Bên ngoài kho"]
        REQ["Đơn vị yêu cầu xuất"]
        SUP["Nhà cung cấp / Đơn vị cấp hàng"]
    end

    subgraph WK["👤 Thủ kho"]
        WK1["Nhập kho\n(QR scan + vị trí)"]
        WK2["Xuất kho\n(QR scan + xác nhận)"]
        WK3["Kiểm kê\n(QR scan toàn kho)"]
    end

    subgraph DB["💾 Database (Tâm Database)"]
        DB1[/"Inventory\n(tồn kho)"/]
        DB2[/"Transactions\n(phiếu nhập/xuất)"/]
        DB3[/"Audit Log\n(immutable)"/]
        DB4[/"Locations\n(vị trí)"/]
        DB5[/"Sensor Data\n(time-series)"/]
    end

    subgraph MGR["📊 Manager / C-level"]
        MGR1["Dashboard\n(KPI + Cảnh báo)"]
    end

    SUP -->|"Phiếu giao hàng"| WK1
    REQ -->|"Yêu cầu xuất\n(intake form)"| WK2

    WK1 -->|"Phiếu nhập + QR + Vị trí"| DB1
    WK1 --> DB2
    WK1 --> DB3
    WK1 --> DB4

    WK2 -->|"Phiếu xuất + QR confirmed"| DB1
    WK2 --> DB2
    WK2 --> DB3

    WK3 -->|"Kết quả đối chiếu"| DB1
    WK3 --> DB3

    DB1 --> MGR1
    DB2 --> MGR1
    DB5 --> MGR1
```

---

### IPO — Role: Thủ kho / Luồng Nhập kho

| Tầng | Nội dung |
|---|---|
| **INPUT** | Phiếu giao hàng từ NCC; Thiết bị vật lý; PDA đã đăng nhập; Thông tin vị trí dự kiến |
| **PROCESS** | **(1) PC Web tạo phiếu nhập** (chọn mã catalog, nhập SL, đơn giá, chuyển OPEN) → **(2) PDA xem phiếu OPEN**, chọn phiếu → **(3) PDA quét QR vật lý** từng thiết bị (hoặc tạo QR mới nếu chưa có) → **(4) PDA chọn vị trí** đặt từng item → **(5) PDA báo hoàn tất quét** (SCAN_DONE) → **(6) PC Web review** kết quả scan (serial, vị trí) → **(7) PC Web Submit** |
| **OUTPUT** | Phiếu nhập điện tử (O-1) + Tồn kho updated (O-4) + Audit log ghi nhận (O-3) + Vị trí được mapping (DB4) |
| **→ Input của** | Dashboard (O-4 → O-6); Luồng Xuất kho (DB4 dùng để gợi ý vị trí) |

### IPO — Role: Thủ kho / Luồng Xuất kho

| Tầng | Nội dung |
|---|---|
| **INPUT** | Yêu cầu xuất (đơn vị, danh sách hàng cần); PDA đã đăng nhập; Dữ liệu vị trí từ DB4 |
| **PROCESS** | **(1) PC Web tạo phiếu xuất** (nhập đơn vị nhận, chọn mã catalog + SL yêu cầu, xem vị trí gợi ý, chuyển OPEN) → **(2) PDA xem phiếu OPEN**, chọn phiếu → **(3) PDA xem hạng mục + vị trí gợi ý**, đến vị trí → **(4) PDA quét QR xác nhận lấy đúng hàng** (bước pháp lý — không được bỏ qua) → **(5) PDA ghi SL thực xuất** → **(6) PDA báo hoàn tất** (SCAN_DONE) → **(7) PC Web review + đơn vị nhận xác nhận** → **(8) PC Web Submit** |
| **OUTPUT** | Phiếu xuất điện tử (O-2) + Tồn kho giảm (O-4) + Audit log (O-3) |
| **→ Input của** | Dashboard alerts (nếu tồn xuống dưới ngưỡng → trigger alert) |

### IPO — Role: Thủ kho / Luồng Kiểm kê

| Tầng | Nội dung |
|---|---|
| **INPUT** | Phiên kiểm kê được khởi tạo; PDA; Danh sách tồn kho hiện tại từ DB |
| **PROCESS** | (1) Tạo phiên kiểm kê (toàn kho hoặc theo khu) → (2) Di chuyển từng kệ, quét QR thiết bị thực tế → (3) Hệ thống tự đối chiếu thực tế vs DB → (4) Hiển thị chênh lệch (thừa/thiếu/không tìm thấy) → (5) Thủ kho ghi chú lý do chênh lệch → (6) Đóng phiên + xuất biên bản |
| **OUTPUT** | Biên bản kiểm kê (O-5) + Tồn kho điều chỉnh (O-4) + Audit log (O-3) |
| **→ Input của** | Báo cáo định kỳ; Dashboard (tồn kho sau điều chỉnh) |

### IPO — Role: Manager/C-level / Dashboard & Giám sát

| Tầng | Nội dung |
|---|---|
| **INPUT** | Tồn kho realtime (DB1); Lịch sử giao dịch (DB2); Sensor data (DB5); Cấu hình ngưỡng cảnh báo |
| **PROCESS** | Hệ thống tự tổng hợp: tính KPI, đối chiếu ngưỡng, phân loại cảnh báo, tổng hợp năng lực kho |
| **OUTPUT** | Dashboard hiển thị (O-6): KPI cards, capacity, alerts, pending tasks |
| **→ Input của** | Quyết định quản lý (bổ sung hàng, điều chỉnh ngưỡng, xử lý sự cố) |

---

## 3. WORK BREAKDOWN STRUCTURE (WBS)

> Phân rã nghiệp vụ thành micro-tasks nhỏ nhất để không rò rỉ khi lên Tech Design.

### WBS-1: Nhập kho

```
1. NHẬP KHO
├── 1.1 PC Web: Tạo phiếu nhập (W13/W14)
│   ├── 1.1.1 Chọn loại phiếu (nhập từ NCC / nhập nội bộ / nhập trả về)
│   ├── 1.1.2 Nhập thông tin nguồn hàng (tên NCC / đơn vị)
│   ├── 1.1.3 Thêm hạng mục: chọn mã catalog, nhập SL yêu cầu, nhập đơn giá (RULE_29)
│   ├── 1.1.4 Hệ thống tự sinh số phiếu (auto)
│   └── 1.1.5 Chuyển phiếu sang OPEN → hiển thị trên PDA
├── 1.2 PDA: Scan vật lý từng hạng mục (P03→P07)
│   ├── 1.2.1 PDA xem danh sách phiếu OPEN, chọn phiếu
│   ├── 1.2.2 Quét QR thiết bị đã có trong hệ thống
│   ├── 1.2.3 [NEW] Gán QR mới cho thiết bị chưa có QR
│   │   ├── 1.2.3a Nhập thông tin thiết bị (tên, chủng loại, serial nếu có)
│   │   ├── 1.2.3b Hệ thống sinh mã QR nội bộ
│   │   └── 1.2.3c In nhãn QR → dán vật lý lên thiết bị
│   └── 1.2.4 Chọn vị trí đặt (Khu/Dãy/Kệ/Tầng) cho từng item vừa scan
├── 1.3 PDA: Báo hoàn tất quét
│   ├── 1.3.1 Xem tổng kết: SL yêu cầu vs đã quét
│   └── 1.3.2 Bấm "Đã xong" → phiếu chuyển SCAN_DONE
├── 1.4 PC Web: Review và Submit (W14)
│   ├── 1.4.1 Review danh sách hạng mục (serial, vị trí từng item)
│   ├── 1.4.2 PC Web Submit (RULE_33 — PDA không được submit)
│   └── 1.4.3 [AUTO] Hệ thống: cập nhật tồn + price history + audit log + đóng phiếu
└── 1.5 Xuất phiếu nhập (PDF / in)
```

### WBS-2: Xuất kho

```
2. XUẤT KHO
├── 2.1 PC Web: Tạo phiếu xuất (W15/W16)
│   ├── 2.1.1 Nhập thông tin đơn vị nhận (tên, người đại diện)
│   ├── 2.1.2 Thêm hạng mục: chọn mã catalog, nhập SL yêu cầu
│   ├── 2.1.3 Hệ thống hiển thị vị trí gợi ý (từ inventory + item_locations)
│   ├── 2.1.4 Hệ thống tự sinh số phiếu (auto)
│   └── 2.1.5 Chuyển phiếu sang OPEN → hiển thị trên PDA
├── 2.2 PDA: Thực hiện lấy hàng (P08→P12)
│   ├── 2.2.1 PDA xem danh sách phiếu xuất OPEN, chọn phiếu
│   ├── 2.2.2 Xem hạng mục + vị trí gợi ý (không được thêm/xóa hạng mục — RULE_31)
│   ├── 2.2.3 Thủ kho di chuyển đến vị trí hiển thị trên PDA
│   ├── 2.2.4 Quét QR thiết bị tại vị trí để xác nhận đúng hàng (bước pháp lý)
│   └── 2.2.5 Hệ thống match QR scan vs danh sách phiếu
├── 2.3 PDA: Ghi nhận và báo hoàn tất
│   ├── 2.3.1 Ghi SL thực xuất (có thể < SL yêu cầu — partial ok)
│   └── 2.3.2 Bấm "Đã xong" → phiếu chuyển SCAN_DONE
├── 2.4 PC Web: Review và Submit (W16)
│   ├── 2.4.1 Review kết quả PDA (serial, SL thực xuất, vị trí)
│   ├── 2.4.2 Đơn vị nhận xác nhận (digital confirmation hoặc ghi chú giấy)
│   ├── 2.4.3 PC Web Submit (RULE_33)
│   └── 2.4.4 [AUTO] Hệ thống: trừ tồn + audit log + đóng phiếu
│               └── [AUTO] Trigger alert nếu tồn xuống dưới ngưỡng
└── 2.5 Xuất phiếu xuất (PDF / in)
```

### WBS-3: Kiểm kê

```
3. KIỂM KÊ
├── 3.1 Khởi tạo phiên kiểm kê
│   ├── 3.1.1 Chọn phạm vi (toàn kho / theo khu / theo chủng loại)
│   └── 3.1.2 Hệ thống snapshot tồn kho tại thời điểm bắt đầu
├── 3.2 Thực hiện kiểm đếm thực tế
│   ├── 3.2.1 Thủ kho di chuyển từng khu/kệ
│   ├── 3.2.2 Quét QR từng thiết bị thực tế
│   └── 3.2.3 Hệ thống realtime đối chiếu: tìm thấy / chưa tìm thấy
├── 3.3 Xử lý chênh lệch
│   ├── 3.3.1 Hệ thống liệt kê: Thừa / Thiếu / Không tìm thấy QR
│   ├── 3.3.2 Thủ kho ghi nguyên nhân cho từng chênh lệch
│   └── 3.3.3 Thủ kho điều chỉnh số liệu (có ghi audit log)
└── 3.4 Đóng phiên kiểm kê
    ├── 3.4.1 Xác nhận đã xử lý hết chênh lệch
    ├── 3.4.2 [AUTO] Tồn kho được cập nhật theo kết quả kiểm kê
    └── 3.4.3 Xuất biên bản kiểm kê (PDF)
```

### WBS-4: Quản lý tồn kho liên tục (Background)

```
4. QUẢN LÝ TỒN KHO (chạy liên tục — hệ thống tự động)
├── 4.1 [AUTO] Cập nhật tồn sau mỗi giao dịch nhập/xuất/kiểm kê
├── 4.2 [AUTO] So sánh tồn với ngưỡng cảnh báo → push alert
│   ├── 4.2.1 Tồn thấp (dưới ngưỡng min)
│   ├── 4.2.2 Tồn cao (vượt ngưỡng max)
│   └── 4.2.3 Tồn = 0 (hết hàng)
├── 4.3 [AUTO] Phát hiện hàng sắp hết hạn / đã hết hạn
├── 4.4 [AUTO] Phát hiện hàng tồn lâu (quá N ngày không xuất)
└── 4.5 [MANUAL] Thủ kho đánh dấu hàng lỗi/hỏng → cập nhật trạng thái
```

### WBS-5: Giám sát môi trường (Background)

```
5. GIÁM SÁT MÔI TRƯỜNG (chạy liên tục)
├── 5.1 [AUTO] Thu thập dữ liệu cảm biến nhiệt độ/độ ẩm định kỳ
├── 5.2 [AUTO] So sánh với ngưỡng an toàn → push alert nếu vượt ngưỡng
├── 5.3 [AUTO] Nhận tín hiệu cảm biến PCCN (cháy/khói) → alert ngay lập tức
├── 5.4 [AUTO] Ghi nhận lượt ra/vào kho (badge/RFID counter)
└── 5.5 [AUTO] Lưu time-series data → phục vụ biểu đồ trend trên dashboard
```

---

## 4. AUDIT QUY TRÌNH

### Phát hiện bước rườm rà / có thể tối ưu

| # | Bước hiện tại | Vấn đề | Đề xuất |
|---|---|---|---|
| A1 | Thủ kho nhập số phiếu thủ công | Dễ trùng, không có chuẩn | **Tự động sinh** theo format `NK-YYYYMMDD-XXX` / `XK-YYYYMMDD-XXX` |
| A2 | Cập nhật tồn kho sau giao dịch | Đang làm thủ công trong Excel | **Tự động** sau khi thủ kho submit phiếu |
| A3 | Ghi audit log | Không có trong hệ thống hiện tại | **Tự động** — hệ thống tự ghi, không cho user can thiệp |
| A4 | Tính toán KPI dashboard | Phải tổng hợp Excel định kỳ | **Tự động** — tính realtime từ DB |
| A5 | Trigger cảnh báo tồn thấp | Không có — phải kiểm tra tay | **Tự động** — background job sau mỗi giao dịch xuất |

### Xác nhận không có bước thừa trong WBS

- ✅ Bước "gán QR mới" (1.2.2): cần thiết vì 30% thiết bị chưa có QR
- ✅ Bước "xác nhận lấy đúng hàng bằng QR" (2.3.2): cần thiết để chống lấy nhầm
- ✅ Bước "snapshot tồn kho khi bắt đầu kiểm kê" (3.1.2): cần thiết để đối chiếu
- ✅ Bước "ghi nguyên nhân chênh lệch" (3.3.2): bắt buộc với kho nhà nước — pháp lý
- ⚠️ Bước "ký nhận giấy" (2.4.2): tạm thời giữ lại vì yêu cầu pháp lý, có thể digital hoá ở v2

### 🔒 AUDIT ĐÃ ĐÓNG KHÓA

> Không thêm bớt business logic sau bước này. Mọi thay đổi phải qua Sprint mới.

---

## 5. KẾT LUẬN SPRINT 2.5

**Đường xích IPO đã được xác lập:**

```
NCC/Cấp trên                                            C-level/Manager
     │                                                         ▲
     │ Phiếu giao hàng                              Dashboard (O-6)
     ▼                                                         │
Thủ kho [Nhập] ──QR+Vị trí──→ Tâm Database ──Tổng hợp──────────┘
                                    │    ▲
Đơn vị yêu cầu                     │    │ Tồn updated
     │                             │    │
     │ Yêu cầu xuất                ▼    │
     └──────────→ Thủ kho [Xuất] ──QR confirmed──→ Audit Log
                                         │
                 Thủ kho [Kiểm kê] ──Đối chiếu──→ Biên bản
```

**5 nhóm WBS được khóa:**
1. Nhập kho — 5 nhóm task, 15 micro-tasks
2. Xuất kho — 5 nhóm task, 13 micro-tasks
3. Kiểm kê — 4 nhóm task, 11 micro-tasks
4. Quản lý tồn kho — 5 auto-tasks
5. Giám sát môi trường — 5 auto-tasks

**Phát hiện mới so với Sprint 2:**
- Phiếu điện tử (nhập/xuất) là MVP-0, phải làm trước dashboard
- Bước "Gán QR cho thiết bị mới" cần được thiết kế như một sub-flow chính thức
- 5 bước có thể tự động hoá hoàn toàn — giảm thao tác thủ công đáng kể
- Cần Intake Form cho yêu cầu xuất dù chưa có approval workflow (bắt đầu xích IPO đúng chỗ)

---

*Tài liệu này là input cho: Sprint 3 — Ideation (TO-BE Flow + MVP Boundary + System Modules)*  
*Ngày tạo: 2026-04-28 | Sprint: sprint-2.5_business_logic*
