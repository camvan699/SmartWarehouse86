# S3 — Solution Design: TO-BE Flow, System Modules & Solution Audit

> **Loại tài liệu:** Ideation & Solution Design (Sprint 3)  
> **Input từ:** `S2.5_business_logic_IPO_WBS.md`  
> **Ngày tạo:** 2026-04-28 | **Trạng thái:** Hoàn thành — chờ Owner review  
> **Tham chiếu bởi:** Sprint 4 — Wireframe & Prototype

---

## 1. MAPPING VẤN ĐỀ → GIẢI PHÁP

### Root Cause cần giải: *Thiếu "Tâm Database" trung tâm*

| Chiến thuật | Mô tả | Đánh giá |
|---|---|---|
| **Option A** — Excel nâng cao (VBA/Macro) | Cải tiến file Excel hiện tại, thêm macro tự động | ❌ Không giải được audit log bất biến. Không hỗ trợ QR/PDA. Không multi-user. |
| **Option B** — Off-the-shelf WMS | Mua phần mềm WMS có sẵn (SAP, Oracle, Odoo...) | ❌ Chi phí cao, cấu hình phức tạp, khó tùy chỉnh nghiệp vụ đặc thù kho nhà nước. Phần lớn yêu cầu cloud/internet. |
| **Option C** — Custom Web App + PDA | Xây dựng web app chạy LAN, PDA dùng browser quét QR | ✅ Chi phí kiểm soát, tùy chỉnh đúng nghiệp vụ, hỗ trợ offline-first, mở rộng được. |

### ✅ Lựa chọn: Option C — Custom Web App + PDA QR

**Lý do chọn:**
- Đáp ứng yêu cầu LAN-only, không internet
- Hỗ trợ offline trên PDA + sync khi có kết nối
- Thiết kế theo đúng nghiệp vụ kho nhà nước (không thừa, không thiếu)
- Kiểm soát được audit log bất biến
- Có thể mở rộng multi-warehouse ở v2

---

## 2. TO-BE FLOW — LUỒNG TƯƠNG LAI

> **Triết lý thiết kế:** Hệ thống là **"Trợ lý dọn rác"** (gợi ý, tự động, thân thiện) — KHÔNG phải **"Cảnh sát bắt phạt"** (form phức tạp, màn hình đỏ, ép buộc).

### 📥 TO-BE: Luồng Nhập kho (PC+PDA Hybrid)

> **Mô hình mới:** PC tạo phiếu + quản lý hạng mục. PDA chỉ scan serial/QR xác nhận hàng vật lý.

```mermaid
flowchart TD
    A1["💻 PC Web: Mở W13\n→ Tạo phiếu nhập mới"]
    A1 --> A2["Nhập nguồn hàng\nThêm hạng mục: mã catalog, SL, đơn giá\n(theo RULE_29)"]
    A2 --> A3["Chuyển phiếu sang OPEN\n→ Phiếu xuất hiện trên PDA"]

    A3 --> B["📱 PDA: Thủ kho mở P03\n→ Thấy danh sách phiếu OPEN"]
    B --> C["Chọn phiếu → P04\n→ Thấy danh sách hạng mục"]
    C --> D{"Thiết bị đã có\nQR chưa?"}

    D -->|Đã có| E["📱 Quét QR vật lý\n→ Hệ thống xác nhận serial"]
    D -->|Chưa có| F["Tap 'Tạo QR mới' — P05\n→ Nhập thông tin thiết bị\n→ Hệ thống sinh QR\n→ In nhãn tại chỗ"]
    F --> E

    E --> G["Chọn vị trí đặt — P06\n(Khu/Dãy/Kệ/Tầng — hệ thống gợi ý)"]
    G --> H{"Còn item\ntrong hạng mục?"}
    H -->|Có| E
    H -->|Không| I{"Còn hạng mục\nkhác?"}
    I -->|Có| C
    I -->|Không| J["P07: Bấm 'Đã quét xong'\n→ Phiếu chuyển SCAN_DONE"]

    J --> K["💻 PC Web: Xem kết quả PDA\n(W14 — serial, vị trí từng item)"]
    K --> L["Review → Submit"]
    L --> M["✅ AUTO: Tồn kho +\nPrice history cập nhật\nAudit log ghi\nVị trí mapping"]
    M --> N["📄 Xuất PDF phiếu nhập"]
```

**Thay đổi so với AS-IS:**
| | AS-IS | TO-BE |
|---|---|---|
| Tạo phiếu | Thủ công (Excel) | **PC Web** — có hạng mục, SL, đơn giá |
| Scan hàng | Không có | **PDA** quét serial/QR từng thiết bị vật lý |
| Submit | Không có | **PC Web** — sau khi review kết quả PDA |
| Cập nhật tồn | Trễ/bỏ sót | Tức thì sau Submit (PC) |
| Audit | Không có | Tự động, bất biến |

---

### 📤 TO-BE: Luồng Xuất kho (PC+PDA Hybrid)

> **Mô hình mới:** PC tạo phiếu + Submit. PDA đến kệ lấy đúng hàng (bước pháp lý giữ nguyên).

```mermaid
flowchart TD
    A1["PC Web: Mo W15\nTao phieu xuat moi"]
    A1 --> A2["Nhap don vi nhan\nThem hang muc: ma catalog, SL yeu cau\nHe thong hien thi vi tri goi y"]
    A2 --> A3["Chuyen phieu sang OPEN\nPhieu hien thi tren PDA"]

    A3 --> B["PDA: Thu kho mo P08\nThay danh sach phieu xuat OPEN"]
    B --> C["Chon phieu -> P09\nThay hang muc + vi tri goi y"]
    C --> D["Den vi tri theo goi y\nQuet QR thiet bi thuc te - P10"]
    D --> E{"QR khop\nphieu?"}
    E -->|Khop| F["Confirmed - Ghi SL thuc xuat - P11"]
    E -->|Khong khop| G["Canh bao: Sai thiet bi\nQue lai - RULE_04"]
    G --> D
    F --> H{"Con hang muc?"}
    H -->|Co| C
    H -->|Khong| I["P12: Bam Da quet xong\nPhieu chuyen SCAN_DONE"]

    I --> J["PC Web: Xem ket qua PDA\nW16 - serial, SL thuc xuat"]
    J --> K["Review -> Submit - RULE_33"]
    K --> L["AUTO: Ton kho -\nAudit log\nAlert neu ton xuong nguong"]
    L --> M["PDF phieu xuat\nDon vi nhan xac nhan"]
```

**Điểm cốt lõi:** Bước "Quét QR xác nhận lấy đúng hàng" (P10) là bằng chứng pháp lý — không được bỏ qua.

---

### 📊 TO-BE: Luồng Kiểm kê

```mermaid
flowchart TD
    A["Thủ kho tạo phiên kiểm kê\n(chọn phạm vi: toàn kho / khu / chủng loại)"]
    A --> B["HỆ THỐNG: Snapshot tồn kho\ntại thời điểm bắt đầu"]
    B --> C["Thủ kho di chuyển từng khu\n→ Quét QR từng thiết bị"]
    C --> D["📱 Màn hình PDA hiển thị REALTIME:\n✅ Đã quét / ❓ Chưa quét / ⚠️ Dư/Thiếu"]
    D --> E{"Hết phạm vi\nkiểm kê?"}
    E -->|Chưa| C
    E -->|Xong| F["Hệ thống tổng hợp:\nDanh sách Thừa / Thiếu / Không tìm thấy"]
    F --> G["Thủ kho xem danh sách chênh lệch\n→ Ghi nguyên nhân từng mục"]
    G --> H["Tap 'Đóng phiên kiểm kê'"]
    H --> I["✅ AUTO: Tồn kho điều chỉnh\nAudit log ghi nhận\nBiên bản kiểm kê xuất PDF"]
```

**Cải tiến quan trọng:** Kiểm kê từ "N ngày" → có thể làm **spot-check bất kỳ lúc nào** trong 1–2 giờ.

---

### 📊 TO-BE: Luồng C-level Dashboard

```
Mở Browser → Login → Dashboard hiển thị ngay (không cần chờ báo cáo)

┌─────────────────────────────────────────────────────────────────┐
│  ROW 1 — KPI Môi trường & An toàn (4 thẻ lớn)                 │
│  [🌡️ Nhiệt độ] [💧 Độ ẩm] [🔥 PCCN] [👥 Người ra/vào]       │
│  Mỗi thẻ: Giá trị hiện tại + mini chart + trạng thái          │
│  Click → trang bản đồ chi tiết kho                             │
├─────────────────────────────────────────────────────────────────┤
│  ROW 2 — Năng lực kho (2 thẻ)                                  │
│  [Diện tích khả dụng: X/Y m²]  [Giá kệ trống: A/B]           │
│  Click → Chi tiết mặt bằng / Tree view giá kệ                 │
├─────────────────────────────────────────────────────────────────┤
│  ROW 3 — Tổng hợp tồn kho (1 thẻ)                             │
│  Tổng SL tồn (Trang bị / Vật tư) | Tổng giá trị               │
├─────────────────────────────────────────────────────────────────┤
│  ROW 4 — Bảng cảnh báo tồn kho (Tab/Filter)                   │
│  [Tab: Tồn thấp/cao] [Tab: Hết hạn/Sắp hết] [Tab: Tồn lâu]  │
│  [Tab: Cấp 5 / Lỗi hỏng]                                      │
├─────────────────────────────────────────────────────────────────┤
│  ROW 5 — Việc cần xử lý                                       │
│  Phiếu xuất đang chờ: N | Phiếu nhập đang chờ: M             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. MVP BOUNDARY — XÁC NHẬN VÀ BỔ SUNG

> Rà soát lại từ Sprint 2, bổ sung 1 điểm phát hiện từ Sprint 2.5.

### ✅ MUST HAVE (MVP v1)

| # | Module | Ghi chú |
|---|---|---|
| **MVP-1** | QR Identity System | Gán QR nội bộ cho thiết bị không serial |
| **MVP-2** | Location Database | Cấu trúc Khu/Dãy/Kệ/Tầng, mapping thiết bị–vị trí |
| **MVP-3** | Import Flow (PC+PDA Hybrid) | **PC Web** tạo phiếu (hạng mục, SL, đơn giá). **PDA** scan serial/QR xác nhận từng item + assign vị trí. **PC Web** review và submit |
| **MVP-4** | Export Flow (PC+PDA Hybrid) | **PC Web** tạo phiếu (hạng mục, SL, gợi ý vị trí). **PDA** đến kệ quét QR xác nhận đúng hàng (bước pháp lý). **PC Web** review và submit |
| **MVP-5** | Inventory Check (PDA) | Kiểm kê: quét QR realtime, đối chiếu, đóng phiên |
| **MVP-6** | Realtime Inventory | Tồn kho cập nhật tức thì sau mỗi giao dịch |
| **MVP-7** | Immutable Audit Log | Ghi nhận mọi thao tác, không xóa/sửa được |
| **MVP-8** | C-level Dashboard | 5 Row KPI theo yêu cầu (Sensor + Năng lực + Tồn + Cảnh báo + Tasks) |
| **MVP-9** | RBAC | Phân quyền Admin / Thủ kho / Viewer / Manager |
| **MVP-10** | Offline Sync | PDA làm việc offline, sync khi có LAN *(Bổ sung từ Sprint 2.5)* |
| **MVP-11** | Sensor Integration | Đọc nhiệt độ, độ ẩm, PCCN — hiển thị dashboard |
| **MVP-12** | Catalog Management | Quản lý danh mục 2 tầng: mã chuẩn cấp trên (import, chỉ đọc) + mã mở rộng đơn vị (CRUD). Xuất báo cáo aggregate theo mã chuẩn *(Bổ sung từ khảo sát Sprint 4)* |

### ⏳ NICE TO HAVE (v2)

| Module | Lý do lùi v2 |
|---|---|
| Approval Workflow UI | DB đã có trường sẵn (status/approved_by), không cần UI ngay |
| Slotting Optimization | Gợi ý vị trí tối ưu — cần dữ liệu lịch sử, làm sau khi có data |
| Face Recognition | Hệ thống con độc lập, phức tạp, lệch scope quản lý hàng hóa |
| Multi-warehouse | Cần validate model 1 kho trước |
| E-signature | Tích hợp ký số cho phiếu — cần hạ tầng PKI |
| Mobile App native | MVP dùng mobile browser trên PDA, app native ở v2 |

### ❌ OUT OF SCOPE

- Vendor management, đấu thầu, mua sắm
- Tích hợp cloud/internet
- Kết nối hệ thống kế toán/ERP

---

## 4. SYSTEM MODULES

```
┌──────────────────────────────────────────────────────────┐
│              SMART WAREHOUSE — SYSTEM MODULES            │
├──────────────────────────────────────────────────────────┤
│  PDA Layer (Offline-first)                               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                 │
│  │  Import  │ │  Export  │ │Inventory │                 │
│  │  Module  │ │  Module  │ │  Module  │                 │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘                 │
│       └────────────┼────────────┘                        │
│                    │ Offline Queue → Sync                 │
├────────────────────▼─────────────────────────────────────┤
│  Core Backend                                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐  │
│  │   QR     │ │ Location │ │Inventory │ │  Audit Log │  │
│  │Identity  │ │  Module  │ │  Engine  │ │  Module    │  │
│  └──────────┘ └──────────┘ └──────────┘ └────────────┘  │
│  ┌──────────┐ ┌──────────┐                               │
│  │  Alert   │ │  RBAC    │                               │
│  │  Engine  │ │  Module  │                               │
│  └──────────┘ └──────────┘                               │
├──────────────────────────────────────────────────────────┤
│  Sensor & External Layer                                 │
│  ┌──────────────────────┐                                │
│  │  Sensor Integration  │ (Temp/Humidity/PCCN/Counter)  │
│  └──────────────────────┘                                │
├──────────────────────────────────────────────────────────┤
│  Management Layer                                        │
│  ┌──────────────────────┐                                │
│  │  Dashboard Module    │ (C-level KPI + Drill-down)    │
│  └──────────────────────┘                                │
└──────────────────────────────────────────────────────────┘
```

### Mô tả từng Module

| Module | Chức năng | MVP? |
|---|---|---|
| **QR Identity** | Quản lý định danh thiết bị: tạo QR, gán serial, danh mục chủng loại | ✅ MVP |
| **Location** | Quản lý cấu trúc kho (Khu/Dãy/Kệ/Tầng), mapping thiết bị ↔ vị trí | ✅ MVP |
| **Import** | **PC Web** tạo phiếu (hạng mục, SL, đơn giá) → **PDA** scan QR xác nhận serial từng item + vị trí → **PC Web** review và submit | ✅ MVP |
| **Export** | **PC Web** tạo phiếu (hạng mục, SL, vị trí gợi ý) → **PDA** đến kệ quét QR xác nhận đúng hàng (bước pháp lý) → **PC Web** review và submit | ✅ MVP |
| **Inventory Check** | Kiểm kê trên PDA: khởi tạo phiên, quét QR, đối chiếu realtime, đóng phiên | ✅ MVP |
| **Inventory Engine** | Tính toán tồn kho realtime, quản lý ngưỡng min/max, hàng hết hạn/tồn lâu | ✅ MVP |
| **Audit Log** | Ghi nhận mọi thao tác (Who/When/What/Old→New), immutable, không xóa được | ✅ MVP |
| **Alert Engine** | Trigger cảnh báo: tồn thấp/cao, hết hạn, sensor vượt ngưỡng | ✅ MVP |
| **RBAC** | Phân quyền 4 role: Admin / Thủ kho / Manager / Viewer | ✅ MVP |
| **Offline Sync** | PDA offline queue → batch sync khi có LAN, conflict resolution | ✅ MVP |
| **Sensor Integration** | Thu thập time-series từ cảm biến nhiệt độ/độ ẩm/PCCN/counter | ✅ MVP |
| **Dashboard** | C-level view: 5 ROW KPI, drill-down pages, bản đồ kho | ✅ MVP |
| **Catalog** | Danh mục 2 tầng: import mã chuẩn cấp trên (read-only) + CRUD mã mở rộng đơn vị. Báo cáo aggregate. | ✅ MVP |
| **Reports** | Báo cáo thống kê: theo giá trị tồn kho (W20), theo vị trí (W21), lịch sử xuất nhập theo mã hàng (W22). Xuất Excel/PDF async. | ✅ MVP |
| **Price History** | Lịch sử giá theo mã catalog extension: append-only, theo dõi biến động giá theo thời gian, tra cứu giá tại thời điểm giao dịch (RULE_27/28). | ✅ MVP |
| **Approval Workflow** | UI duyệt phiếu nhập/xuất (DB schema đã có sẵn) | ⏳ v2 |
| **Slotting Engine** | Gợi ý vị trí tối ưu dựa trên ML/rules từ lịch sử | ⏳ v2 |
| **Face Recognition** | Camera AI nhận diện CBNV/người lạ | ⏳ v2 |

---

## 5. KIỂM ĐỊNH 6 LĂNG KÍNH (Solution Audit)

### 🔍 Lăng kính 1 — Problem Fit: Bắt đúng bệnh chưa?

| Root Cause | Module giải quyết | Verdict |
|---|---|---|
| Không có ID thiết bị | QR Identity Module | ✅ Giải được — mọi thiết bị có QR |
| Không có vị trí trong DB | Location Module | ✅ Giải được — mapping realtime |
| Ghi nhận thủ công chậm | Import/Export Module (PDA) | ✅ Giải được — quét QR thay Excel |
| Không có audit trail | Audit Log Module | ✅ Giải được — immutable log |
| Không có tồn realtime | Inventory Engine | ✅ Giải được — cập nhật tức thì |
| Không có visibility C-level | Dashboard Module | ✅ Giải được — realtime dashboard |

**Verdict: ✅ Problem Fit đạt — 6/6 root causes được giải**

---

### 🔍 Lăng kính 2 — Operational Fit: Khả thi ngoài đời thực?

| Tiêu chí | Đánh giá |
|---|---|
| LAN-only, không internet | ✅ Web app chạy local server trong mạng nội bộ |
| PDA offline + sync | ✅ Offline queue + batch sync khi có LAN |
| 3 nhân sự vận hành | ✅ Interface đơn giản, 3 nhân sự đủ dùng |
| Khả năng tiếp cận công nghệ tốt | ✅ Không cần training phức tạp — quét QR là chính |
| Không có barcode scanner chuyên dụng | ✅ PDA camera đọc QR — không cần phần cứng thêm |
| In nhãn QR | ⚠️ Cần máy in nhãn — chi phí nhỏ, cần confirm |

**Verdict: ✅ Operational Fit đạt — 1 điểm cần confirm (máy in nhãn QR)**

---

### 🔍 Lăng kính 3 — User Fit: Ai xài sướng, ai xài mệt?

| Role | Trải nghiệm | Điểm cần chú ý |
|---|---|---|
| **Thủ kho** | 🟢 Sướng hơn nhiều — PDA gợi ý vị trí, không phải nhớ, không phải gõ Excel | Interface PDA phải tối giản, font lớn, tap target lớn |
| **Manager/C-level** | 🟢 Sướng — dashboard realtime thay vì chờ báo cáo Excel | Cần thiết kế dashboard "đọc trong 30 giây" |
| **Kiểm kê viên** | 🟢 Sướng — quét QR thay đếm tay, thấy chênh lệch ngay | Luồng kiểm kê phải offline hoàn toàn (kho có thể không có LAN đều) |
| **Admin hệ thống** | 🟡 Trung tính — cần setup ban đầu (khu/dãy/kệ, ngưỡng cảnh báo) | Cần UI admin rõ ràng, không phức tạp |

**Verdict: ✅ User Fit đạt — lưu ý thiết kế PDA interface**

---

### 🔍 Lăng kính 4 — System Fit: App nào bị thay thế?

| Thay thế | Bằng |
|---|---|
| File Excel tồn kho master | → Inventory Engine realtime |
| File Excel phiếu nhập/xuất | → Import/Export Module |
| Ghi chú tay serial | → QR Identity + Audit Log |
| Hỏi Zalo để biết tồn kho | → Dashboard Module |
| Đếm tay kiểm kê | → Inventory Check Module (PDA) |

**Verdict: ✅ System Fit đạt — toàn bộ Excel được thay thế. Zalo chỉ còn dùng cho liên lạc thông thường.**

---

### 🔍 Lăng kính 5 — Impact Fit: Giảm lead-time bao nhiêu?

| Chỉ số | AS-IS | TO-BE | Cải thiện |
|---|---|---|---|
| Thời gian xử lý 1 đơn xuất | ~20 phút | ~5–7 phút | **↓ 65–75%** |
| Tra cứu vị trí | 1–2 phút/hạng mục × 15 | Hiển thị ngay trên PDA | **↓ ~95%** |
| Kiểm kê toàn kho | 3–5 ngày | 2–4 giờ | **↓ ~90%** |
| Thời gian C-level lấy thông tin | 10–30 phút (hỏi Zalo) | Tức thì (mở dashboard) | **↓ ~100%** |
| Phát hiện tồn thấp | Sau kiểm kê (6 tháng/lần) | Tức thì sau mỗi giao dịch | **↓ từ tháng → giây** |

**Verdict: ✅ Impact Fit cao — cải thiện đáng kể mọi KPI vận hành**

---

### 🔍 Lăng kính 6 — Empathetic Fit: Cởi trói hay thêm gánh nặng?

**Kiểm tra từng điểm tiếp xúc:**

| Điểm tiếp xúc | Thiết kế "Trợ lý" | Tránh thiết kế "Cảnh sát" |
|---|---|---|
| Gợi ý vị trí nhập hàng | ✅ Hệ thống gợi ý — thủ kho có thể override | ❌ Không ép buộc vào vị trí duy nhất hệ thống chọn |
| Cảnh báo tồn thấp | ✅ Thông báo thân thiện, màu vàng/cam | ❌ Không block thao tác, không màn hình đỏ ép xử lý ngay |
| Kiểm kê | ✅ Thủ kho thấy tiến độ realtime, biết còn bao nhiêu chưa quét | ❌ Không tạo áp lực thời gian, không SLA timeout |
| Phiếu xuất chưa hoàn tất | ✅ Lưu nháp, có thể tiếp tục sau | ❌ Không auto-delete draft sau N phút |
| Dashboard C-level | ✅ Thông tin đọc trong 30 giây, drill-down khi cần | ❌ Không hiển thị quá nhiều số liệu trên cùng 1 màn hình |

**Verdict: ✅ Empathetic Fit đạt — hệ thống được thiết kế như trợ lý, không như cảnh sát**

---

## 6. KẾT LUẬN SPRINT 3

**Giải pháp đã được chọn:** Custom Web App + PDA QR, chạy LAN, offline-first.

**TO-BE Flow đã vẽ xong** cho 4 luồng chính: Nhập kho, Xuất kho, Kiểm kê, Dashboard.

**12 System Modules MVP đã được định nghĩa** — không thiếu, không thừa.

**Solution Audit 6/6 lăng kính đạt.**

**Điểm cần confirm với Owner trước Sprint 4:**
- ⚠️ Cần máy in nhãn QR — loại nào, mua hay thuê?
- ⚠️ Định dạng phiếu nhập/xuất PDF cần theo mẫu cụ thể của đơn vị không?

---

*Tài liệu này là input cho: Sprint 4 — Wireframe & Prototype Design*  
*Ngày tạo: 2026-04-28 | Sprint: sprint-3_ideation*
