# S2 — Problem Statement, Root Cause & MVP Priority

> **Loại tài liệu:** Problem Definition (Sprint 2 — Define)  
> **Dự án:** Smart Warehouse Management System  
> **Input từ:** `S1_AS-IS_flow_painpoints_dataflow.md`  
> **Ngày tạo:** 2026-04-28 | **Trạng thái:** Hoàn thành — chờ Owner review  
> **Tham chiếu bởi:** Sprint 2.5 — Business Logic Modeling

---

## 1. GOM NHÓM VẤN ĐỀ (Problem Groups)

Từ 5 Pain Points (Sprint 1), phân thành **4 nhóm vấn đề** theo tầng ảnh hưởng:

| Nhóm | Tên | Đối tượng bị ảnh hưởng | Mức độ |
|:---:|---|---|:---:|
| **A** | Vận hành lõi | Thủ kho (hàng ngày) | 🔴 Critical |
| **B** | Truy vết & Kiểm soát | Toàn bộ tổ chức (pháp lý) | 🔴 Critical |
| **C** | Hiển thị & Quyết định | C-level, Quản lý | 🟡 High |
| **D** | Giám sát môi trường & An toàn | Tài sản vật chất, con người | 🟡 Medium |

### Nhóm A — Vận hành lõi (Core Operations)

| Pain Point | Nguồn gốc |
|---|---|
| Tra cứu vị trí thiết bị chậm & dễ sai | PP#1, PP#2 |
| Ghi nhận serial/số lượng thủ công dễ nhầm | PP#1 |
| Không biết tồn kho chính xác theo thời gian thực | PP#3 |
| 30% thiết bị không có ID duy nhất | PP#2 |

### Nhóm B — Truy vết & Kiểm soát (Traceability & Control)

| Pain Point | Nguồn gốc |
|---|---|
| Không có audit trail — không biết ai làm gì, khi nào | PP#2 |
| Kiểm kê chỉ 2 lần/năm, không realtime | PP#3 |
| Không thể spot-check tồn kho bất kỳ lúc nào | PP#3 |
| Không có phân quyền — mọi người đều xem/sửa được Excel | PP#4 |

### Nhóm C — Hiển thị & Quyết định cấp trên (Management Visibility)

| Pain Point | Nguồn gốc |
|---|---|
| Không có dashboard realtime | PP#4 |
| C-level phải hỏi qua Zalo để biết tình trạng kho | PP#4 |
| Không phát hiện sớm tồn thấp, hàng hết hạn, hàng lỗi | PP#4 |
| Không có KPI hiệu suất kho | PP#4 |

### Nhóm D — Giám sát môi trường & An toàn (Physical Safety)

| Pain Point | Nguồn gốc |
|---|---|
| Không có cảm biến nhiệt độ/độ ẩm kết nối hệ thống | PP#5 |
| Không có cảnh báo cháy/khói realtime | PP#5 |
| Không kiểm soát được người vào/ra kho | PP#5 |
| Không có bản đồ vị trí cảm biến | PP#5 |

---

## 2. PROBLEM STATEMENTS

> **Format chuẩn:** *Người dùng [A] gặp khó khăn [B] vì [C] — dẫn đến [D].*

### Problem Statement A — Vận hành lõi
> **Thủ kho** gặp khó khăn **tra cứu chính xác vị trí và ghi nhận thông tin khi nhập/xuất kho** vì **không có hệ thống định vị thiết bị realtime và không có ID duy nhất cho 30% thiết bị không serial** — dẫn đến mỗi đơn mất trung bình 20 phút và tỷ lệ sai sót thủ công cao.

### Problem Statement B — Truy vết & Kiểm soát
> **Kiểm kê viên và cấp quản lý** gặp khó khăn **xác minh tình trạng tồn kho chính xác bất kỳ lúc nào** vì **không có audit trail tự động và kiểm kê chỉ thực hiện 2 lần/năm bằng phương pháp thủ công** — dẫn đến không phát hiện được sai lệch, mất mát kịp thời và không có căn cứ pháp lý khi cần truy trách nhiệm.

### Problem Statement C — Hiển thị cấp trên
> **Lãnh đạo và cấp quản lý** gặp khó khăn **đưa ra quyết định kịp thời dựa trên dữ liệu kho** vì **không có nền tảng tập trung hoá thông tin — toàn bộ dữ liệu phân tán trong Excel và đầu thủ kho** — dẫn đến phản ứng chậm với các bất thường về tồn kho và mất nhiều thời gian tổng hợp báo cáo.

### Problem Statement D — Giám sát môi trường
> **Đội vận hành và lãnh đạo** gặp khó khăn **phát hiện sớm rủi ro môi trường và an toàn trong kho** vì **không có hệ thống thu thập dữ liệu cảm biến tự động** — dẫn đến thiết bị CNTT có thể hỏng do môi trường không phù hợp mà không ai biết kịp thời.

---

## 3. PHÂN TÍCH NGUYÊN NHÂN GỐC (5 Whys Technique)

### Điểm xuất phát quan sát được (bề mặt)
> *"Thủ kho mất 20 phút xử lý 1 đơn xuất kho"*

| Tầng | Câu hỏi | Trả lời | Loại vấn đề |
|:---:|---|---|---|
| **Why 1** | Tại sao mất 20 phút? | Phải tra Excel rồi đi bộ tìm hàng trong kho | Triệu chứng hành vi |
| **Why 2** | Tại sao phải tra Excel? | Không có hệ thống nào cho biết ngay thiết bị đang ở vị trí nào | Thiếu công cụ |
| **Why 3** | Tại sao không có hệ thống vị trí? | Không có CSDL vị trí có cấu trúc + thiết bị không có ID duy nhất | Thiếu dữ liệu nền |
| **Why 4** | Tại sao không có ID duy nhất? | 30% thiết bị không serial và chưa có hệ thống gán mã QR nội bộ | Thiếu định danh |
| **Why 5** | Tại sao chưa gán mã QR? | **Chưa có "Tâm Database" trung tâm** — không có nơi lưu và tra cứu mapping: ID ↔ thiết bị ↔ vị trí ↔ tồn kho | ⭐ Root Cause |

### ⭐ Root Cause Xác Định

```
┌─────────────────────────────────────────────────────────────────┐
│  THIẾU "TÂM DATABASE" TẬP TRUNG                                │
│                                                                   │
│  Hệ thống không có mapping:                                       │
│  ID/QR Thiết bị  ←→  Vị trí vật lý  ←→  Số lượng tồn           │
│                           ↕                                       │
│                   Lịch sử thao tác (Ai / Khi nào / Làm gì)     │
└─────────────────────────────────────────────────────────────────┘
```

**Root Cause này giải thích TẤT CẢ 4 nhóm vấn đề:**

| Nhóm | Vì sao đều xuất phát từ Root Cause này |
|---|---|
| A — Vận hành chậm | Không có DB → phải tra Excel thủ công mỗi lần |
| B — Không truy vết | Không có DB → không thể lưu audit log có cấu trúc |
| C — Không dashboard | Không có DB → không có nguồn data để hiển thị realtime |
| D — Không sensor | Không có DB → không có nơi lưu trữ time-series sensor data |

**Hệ thống đang thiếu:** `Tâm Database` (không phải `Vòng lặp Workflow` hay `Màn hình Portal` — đó là lớp thứ 2 và 3 sau khi có Database).

---

## 4. MA TRẬN ƯU TIÊN (Priority Matrix — Impact × Frequency)

### Bảng chấm điểm (thang 1–5)

| Nhóm | Impact (1–5) | Frequency (1–5) | Tổng | Ưu tiên |
|---|:---:|:---:|:---:|:---:|
| **A — Vận hành lõi** | 5 | 5 | **25** | 🥇 #1 |
| **B — Truy vết & Kiểm soát** | 5 | 4 | **20** | 🥈 #2 |
| **C — Dashboard C-level** | 4 | 3 | **12** | 🥉 #3 |
| **D — Môi trường & An toàn** | 3 | 2 | **6** | #4 |

### Giải thích chấm điểm

**Nhóm A — Impact 5/5:** Ảnh hưởng trực tiếp năng suất hàng ngày (250 phút/ngày lãng phí). Frequency 5/5: 100% đơn nhập/xuất đều bị ảnh hưởng — không có ngoại lệ.

**Nhóm B — Impact 5/5:** Với kho nhà nước, thiếu audit trail = rủi ro pháp lý cao, không thể quy trách nhiệm khi mất tài sản. Frequency 4/5: Mỗi thao tác đều thiếu audit log; kiểm kê 2 lần/năm tạo ra "blind period" 6 tháng.

**Nhóm C — Impact 4/5:** Ảnh hưởng chất lượng quyết định nhưng không block vận hành hàng ngày. Frequency 3/5: C-level cần thông tin theo tuần/tháng, không phải mỗi giờ.

**Nhóm D — Impact 3/5:** Rủi ro thực nhưng xác suất sự cố mỗi ngày thấp. Frequency 2/5: Sự cố môi trường không xảy ra thường xuyên.

---

## 5. MVP BOUNDARY — PHÂN RANH GIỚI PHẠM VI

### ✅ MUST HAVE (Giải quyết Root Cause — MVP v1)

| # | Module | Giải quyết pain point nào |
|---|---|---|
| **MVP-1** | **QR Identification System** — Gán QR nội bộ cho mọi thiết bị (kể cả thiết bị không serial) | PP#2: 30% không serial |
| **MVP-2** | **Digital Location Database** — CSDL vị trí Khu/Dãy/Kệ/Tầng + mapping với thiết bị | PP#1, #2: Tra cứu chậm |
| **MVP-3** | **PDA Import/Export Module** — Nhập xuất bằng quét QR, offline-first + sync LAN | PP#1: 20 phút/đơn |
| **MVP-4** | **Immutable Audit Log** — Ghi nhận mọi thao tác (Who/When/What/Old→New), không xóa được | PP#2, #3: Không truy vết |
| **MVP-5** | **Realtime Inventory** — Tồn kho cập nhật tự động sau mỗi nhập/xuất | PP#3: Kiểm kê 2 lần/năm |
| **MVP-6** | **C-level Dashboard** — KPI cards, sensor data, cảnh báo tồn kho | PP#4, #5: Không visibility |
| **MVP-7** | **RBAC** — Phân quyền người dùng theo vai trò (Admin/Thủ kho/Viewer/Manager) | PP#3: Không kiểm soát |

### ⏳ NICE TO HAVE (v2 — Sau khi MVP ổn định)

- Approval workflow cho phiếu nhập/xuất (UI screen, không chỉ DB field)
- Slotting optimization — hệ thống gợi ý vị trí đặt hàng tối ưu
- Face recognition đầy đủ (phân biệt CBNV/người lạ tự động)
- Multi-warehouse — mở rộng cho nhiều kho
- Tích hợp hệ thống kế toán/tài chính
- Mobile app cho iOS/Android (MVP dùng PDA browser)

### ❌ OUT OF SCOPE (Không làm trong dự án này)

- Vendor management (quản lý nhà cung cấp)
- Đấu thầu và mua sắm
- Tích hợp internet/cloud (yêu cầu LAN only)
- ERP integration
- Barcode laser scanner (dùng QR camera thay thế)

---

## 6. CÂU HỎI MỞ CẦN OWNER XÁC NHẬN

> Những câu hỏi này ảnh hưởng trực tiếp đến phạm vi Sprint 2.5 và kiến trúc kỹ thuật.

| # | Câu hỏi | Tại sao quan trọng | Tác động nếu không rõ |
|---|---|---|---|
| **Q1** | **Face recognition** (phân biệt CBNV/người lạ trên dashboard) — có trong MVP hay v2? | Đây là hệ thống con độc lập (camera AI + face DB + enrollment flow), rất khác scope quản lý hàng hóa | Nếu MVP: tăng scope 30–40%, thêm 2–3 sprint |
| **Q2** | Số liệu diện tích trên dashboard (ví dụ: 1500/2500 m²) — là số ví dụ hay thực tế kho? | Kho được mô tả 200 m², con số 2500 m² không khớp | Nếu thực tế: cần mapping mặt bằng chính xác ngay từ đầu |
| **Q3** | Approval workflow — "có khả năng mở rộng" nghĩa là: (A) thiết kế schema DB sẵn trường `status/approved_by` nhưng không làm UI, hay (B) cần làm UI approval flow trong MVP? | Ảnh hưởng UX design Sprint 4 và số lượng feature | Nếu cần UI: thêm 1 sprint |

---

## 7. KẾT LUẬN SPRINT 2

**Vấn đề đã được định nghĩa chính xác và có cấu trúc.**

**Root Cause duy nhất** cho toàn bộ 4 nhóm vấn đề:
> *Thiếu "Tâm Database" trung tâm — mapping: ID/QR Thiết bị ↔ Vị trí ↔ Tồn kho ↔ Lịch sử thao tác.*

**Top 3 module MVP giải quyết root cause (theo thứ tự ưu tiên):**
1. QR Identification System — đặt ID duy nhất cho mọi thiết bị
2. Digital Location Database — số hóa vị trí Khu/Dãy/Kệ/Tầng
3. PDA Import/Export Module — thay thế hoàn toàn Excel trong vận hành

**Bước tiếp theo:** Sau khi Owner xác nhận 3 câu hỏi mở → tiến vào **Sprint 2.5: Business Logic Modeling** (Reverse Engineering + IPO + WBS).

---

*Tài liệu này là input cho: Sprint 2.5 — Business Logic Modeling*  
*Ngày tạo: 2026-04-28 | Sprint: sprint-2_define*
