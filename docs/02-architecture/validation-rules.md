# S4b — Text Wireframe, Happy Path & Business Rules

> **Loại tài liệu:** Wireframe & Prototype — Part B (Sprint 4)  
> **Đọc cùng với:** `S4a_user_journey_screenlist.md`  
> **Ngày tạo:** 2026-04-28

---

## 1. TEXT WIREFRAME — MÀN HÌNH CỐT LÕI

### 📱 [P02] Home PDA — Thủ kho

```
┌─────────────────────────────┐
│  🏭 Kho CNTT                │
│  Xin chào, Nguyễn Văn A     │
│  08:30 — 28/04/2026         │
├─────────────────────────────┤
│                             │
│   ┌─────────┐ ┌─────────┐  │
│   │  📥     │ │  📤     │  │
│   │  NHẬP   │ │  XUẤT   │  │
│   │  KHO    │ │  KHO    │  │
│   └─────────┘ └─────────┘  │
│                             │
│   ┌─────────┐ ┌─────────┐  │
│   │  🔍     │ │  📊     │  │
│   │  TÌM   │ │  KIỂM   │  │
│   │KIẾM    │ │   KÊ    │  │
│   └─────────┘ └─────────┘  │
│                             │
├─────────────────────────────┤
│  ⚠️ Cảnh báo: 3 mặt hàng   │
│  tồn dưới ngưỡng [Xem →]   │
└─────────────────────────────┘
```

**Logic nút:**
- 4 nút luôn hiển thị, không lock
- Cảnh báo cuối trang: chỉ hiện khi có alert, tap → W09

---

### 📱 [P04 — Bổ sung] Thêm hạng mục nhập kho — Trường đơn giá *(bổ sung 2026-05-04)*

> *Bổ sung field `Đơn giá` vào bước thêm hạng mục khi nhập kho. Sau khi scan QR và chọn mã catalog, thủ kho nhập đơn giá lô hàng này.*

```
┌─────────────────────────────┐
│  ← Nhập kho • Hạng mục 2   │
├─────────────────────────────┤
│  ✅ Đã nhận diện:            │
│  📦 Router Cisco 2960X      │
│  Mã: A.03.04.01.001        │
│  Loại: 🔄 Thường xuyên     │
├─────────────────────────────┤
│  Số lượng nhập:             │
│  [ 50          ] chiếc      │
│                             │
│  Đơn giá nhập (*):          │
│  [ 5,500,000   ] VNĐ/chiếc │
│                             │
│  Giá hiện tại trong hệ thống│
│  → 5,500,000 VNĐ           │
│  (Từ 01/01/2026)           │
│                             │
│  ⚠️ Giá khác hiện tại:     │  ← Hiện khi người dùng nhập
│  Hệ thống sẽ cập nhật lịch │    giá khác giá hệ thống
│  sử giá tự động            │
├─────────────────────────────┤
│  [ TIẾP THEO → ]           │
└─────────────────────────────┘
```

**Logic field Đơn giá (RULE_29):**
- Mặc định: hiển thị giá hiện tại của mã hàng trong hệ thống (giá suggest)
- Thủ kho có thể sửa thành giá thực tế của lô hàng đang nhập
- Nếu giá thay đổi: hiện cảnh báo nhẹ "⚠️ Giá khác hiện tại — hệ thống sẽ cập nhật lịch sử giá"
- Không được để trống, không được = 0 (RULE_29 bắt buộc)
- Sau submit: giá lưu vào `receipt_items.unit_price` và auto-cập nhật `catalog_price_history` nếu khác

---

### 📱 [P10] Xác nhận QR tại vị trí — Xuất kho *(Màn hình pháp lý cốt lõi)*

```
┌─────────────────────────────┐
│  ← Xuất kho • Hạng mục 3/5 │
├─────────────────────────────┤
│  Cần lấy:                   │
│  📦 Router Cisco 2960       │
│  Vị trí: KHU A - DÃY 3     │
│           KỆ 2 - TẦNG 1    │
│  Số lượng yêu cầu: 2 chiếc │
├─────────────────────────────┤
│                             │
│   [  📷 QUÉT QR ĐỂ         │
│      XÁC NHẬN LẤY HÀNG  ]  │
│                             │
├─────────────────────────────┤
│  Sau khi quét:              │
│                             │
│  ✅ KHI KHỚP:               │
│  ┌─────────────────────┐    │
│  │ ✅ ĐÚNG THIẾT BỊ    │    │
│  │ Router Cisco 2960   │    │
│  │ Serial: ABC123456   │    │
│  │ SL thực xuất: [2] ↑↓│    │
│  │ [   XÁC NHẬN   ]   │    │  ← Nút to, xanh lá
│  └─────────────────────┘    │
│                             │
│  ❌ KHI KHÔNG KHỚP:         │
│  ┌─────────────────────┐    │
│  │ ⚠️ SAI THIẾT BỊ!   │    │
│  │ Bạn vừa quét:       │    │
│  │ Switch HP 1910      │    │
│  │ Cần lấy: Router     │    │
│  │ Cisco 2960          │    │
│  │ [Quét lại] [Báo cáo]│    │
│  └─────────────────────┘    │
└─────────────────────────────┘
```

**Logic nút:**
- Nút "XÁC NHẬN": chỉ sáng sau khi QR khớp — **không được skip**
- "Quét lại": reset camera, không thay đổi phiếu
- "Báo cáo": ghi nhận vị trí sai vào hệ thống, thủ kho tìm thủ công

---

### 📱 [P15] Tiến độ kiểm kê — Realtime

```
┌─────────────────────────────┐
│  ← Kiểm kê • Khu A         │
│  Tiến độ: 47/120 thiết bị  │
│  ████████░░░░░░░░  39%      │
├─────────────────────────────┤
│  ✅ Đã xác nhận: 45         │
│  ⚠️ Chênh lệch:  2          │
│  ❓ Chưa quét:   73         │
├─────────────────────────────┤
│  [  📷 QUÉT TIẾP  ]        │
├─────────────────────────────┤
│  Chênh lệch phát hiện:      │
│  • Switch HP-1910 (Kệ B2)  │
│    DB: 3 | Thực tế: 2 ⚠️   │
│  • Cáp quang LC (Kệ A1)    │
│    DB: 0 | Thực tế: 5 ⚠️   │
├─────────────────────────────┤
│  [Dừng & lưu nháp]  [Xong] │
│  "Xong" chỉ hiện khi = 100%│
└─────────────────────────────┘
```

---

### 🖥️ [W02] Dashboard C-level — Full Layout

```
┌────────────────────────────────────────────────────────────────┐
│  🏭 Smart Warehouse  |  Kho CNTT Trung tâm  |  22:15 28/04   │
│  [🔔 3]  [👤 Admin]                                           │
├────────────────────────────────────────────────────────────────┤
│  ROW 1 — MÔI TRƯỜNG & AN TOÀN                                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌───────┐ │
│  │ 🌡️ Nhiệt độ │ │ 💧 Độ ẩm    │ │ 🔥 PCCN      │ │ 👥    │ │
│  │  24.5°C      │ │  58%         │ │  AN TOÀN ✅  │ │ Ra/Vào│ │
│  │ [min chart]  │ │ [min chart]  │ │ 12/12 cảm    │ │  8    │ │
│  │ ✅ Ổn định   │ │ ✅ Ổn định   │ │ biến OK      │ │CBNV: 7│ │
│  │ Ngưỡng:18-28 │ │ Ngưỡng:40-70│ │              │ │Lạ: 1  │ │
│  └──────────────┘ └──────────────┘ └──────────────┘ └───────┘ │
│  ↑ Click → drill-down bản đồ chi tiết từng thẻ                 │
├────────────────────────────────────────────────────────────────┤
│  ROW 2 — NĂNG LỰC KHO                                         │
│  ┌───────────────────────────┐ ┌───────────────────────────┐   │
│  │ 📐 Diện tích khả dụng    │ │ 🗄️ Giá kệ trống           │   │
│  │  120 / 200 m²  (60%)     │ │  180 / 500 kệ  (36%)      │   │
│  │  [████████░░] 60% trống  │ │  [███░░░░░░░] 64% đã dùng │   │
│  └───────────────────────────┘ └───────────────────────────┘   │
│  ↑ Click → mặt bằng chi tiết       ↑ Click → tree grid        │
├────────────────────────────────────────────────────────────────┤
│  ROW 3 — TỔNG HỢP TỒN KHO                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Trang bị: 3.200 thiết bị    Vật tư: 1.800 đơn vị    │    │
│  │  Giá trị trang bị: 12.5 tỷ  Giá trị vật tư: 3.2 tỷ  │    │
│  └────────────────────────────────────────────────────────┘    │
├────────────────────────────────────────────────────────────────┤
│  ROW 4 — CẢNH BÁO TỒN KHO                                     │
│  [Tồn thấp/cao ▼] [Hết hạn] [Tồn lâu] [Lỗi hỏng]           │
│  ┌────────┬──────────────────┬──────┬──────┬───────────┐       │
│  │ Mã     │ Tên thiết bị     │ Tồn  │Ngưỡng│ Trạng thái│       │
│  ├────────┼──────────────────┼──────┼──────┼───────────┤       │
│  │ TB-001 │ Router Cisco 2960│  2   │ Min:5│ 🔴 Thấp   │       │
│  │ TB-015 │ Switch HP 1910   │ 45   │Max:30│ 🟠 Cao    │       │
│  └────────┴──────────────────┴──────┴──────┴───────────┘       │
├────────────────────────────────────────────────────────────────┤
│  ROW 5 — VIỆC CẦN XỬ LÝ                                       │
│  📥 Phiếu nhập đang chờ: 2   📤 Phiếu xuất đang chờ: 5      │
│  [Xem phiếu nhập →]          [Xem phiếu xuất →]              │
└────────────────────────────────────────────────────────────────┘
```

---

### ⚙️ [A01] Admin — Cấu trúc kho

```
┌──────────────────────────────────────────────────┐
│  ⚙️ Quản lý cấu trúc kho                         │
│  [+ Thêm Khu]                                    │
├──────────────────────────────────────────────────┤
│  ▼ Khu A (80m²)                     [Sửa][Xóa]  │
│    ▼ Dãy A1                         [Sửa][Xóa]  │
│       ▼ Kệ A1-01 (6 tầng)          [Sửa][Xóa]  │
│          • Tầng 1  [Trống] 0/1      [Chi tiết]  │
│          • Tầng 2  [Có hàng] 1/1   [Chi tiết]  │
│       ▷ Kệ A1-02                   [Sửa][Xóa]  │
│    ▷ Dãy A2                         [Sửa][Xóa]  │
│  ▷ Khu B (120m²)                    [Sửa][Xóa]  │
├──────────────────────────────────────────────────┤
│  Tổng: 2 Khu | 5 Dãy | 30 Kệ | 150 Tầng        │
│  Đã dùng: 110/150 (73%)                          │
└──────────────────────────────────────────────────┘
```

**Logic nút:**
- Xóa Khu/Dãy/Kệ: **disabled** nếu còn thiết bị bên trong — RULE_08
- Thêm cấp con: chỉ hiện khi expand cấp cha

---

## 2. HAPPY PATH — CLICK FLOW

### Nhập kho (End-to-end)

```
P01 Login → P02 Home → [Tap Nhập kho]
→ P03 Tạo phiếu nhập (nhập nguồn hàng)
→ P04 Quét QR hạng mục
  → [QR có trong DB] → nhận diện ngay
  → [QR chưa có] → P05 Tạo QR mới → quay lại P04
→ Nhập số lượng
→ P06 Chọn/xác nhận vị trí
→ [Còn hạng mục khác] → P04
→ [Hết hạng mục] → P07 Review & Submit
→ [AUTO] Tồn kho + | Audit log | Phiếu PDF
→ P02 Home ✅
```

### Xuất kho (End-to-end)

```
P02 Home → [Tap Xuất kho]
→ P08 Tạo phiếu xuất (nhập đơn vị nhận)
→ P09 Thêm hạng mục (tìm/quét QR mẫu)
  → Hệ thống hiển thị: Vị trí hiện tại = Khu A - Dãy 3 - Kệ 2 - Tầng 1
→ Thủ kho di chuyển đến vị trí
→ P10 Quét QR tại vị trí
  → [Khớp] → P11 Nhập SL thực xuất → [Còn hạng mục] → P09
  → [Không khớp] → Cảnh báo → Quét lại
→ [Hết hạng mục] → P12 Review & Submit
→ [AUTO] Tồn kho - | Audit log | Alert nếu tồn thấp | Phiếu PDF
→ P02 Home ✅
```

### Kiểm kê (End-to-end)

```
P02 Home → [Tap Kiểm kê]
→ P13 Tạo phiên (chọn phạm vi)
  → [AUTO] Snapshot tồn kho hiện tại
→ P14 Quét QR từng thiết bị (lặp)
→ P15 Xem tiến độ realtime (song song)
→ [Quét xong phạm vi]
→ P16 Xem chênh lệch → Ghi nguyên nhân từng mục
→ P17 Đóng phiên
  → [AUTO] Tồn kho điều chỉnh | Audit log | Biên bản PDF
→ P02 Home ✅
```

---

## 3. VALIDATION LOGIC & BUSINESS RULES REGISTRY

### Business Rules

| Rule ID | Mô tả | Áp dụng tại | Loại |
|---|---|---|---|
| **RULE_01** | Mỗi thiết bị phải có QR Code duy nhất — không được trùng | P04, P05 | Bất biến |
| **RULE_02** | Số lượng xuất ≤ số lượng tồn hiện tại | P11 | Bất biến |
| **RULE_03** | Không thể xuất thiết bị đã được đánh dấu Lỗi/Hỏng | P09, P10 | Bất biến |
| **RULE_04** | Bước "Quét QR xác nhận" (P10) không được bỏ qua — không có nút Skip | P10 | Bất biến |
| **RULE_05** | Phiếu nhập/xuất đã Submit không được sửa/xóa | W13-W16 | Bất biến |
| **RULE_07** | Audit Log là append-only — không update, không delete, kể cả Admin | DB level | Bất biến |
| **RULE_08** | Không thể xóa Khu/Dãy/Kệ/Tầng khi còn thiết bị bên trong | A01 | Bất biến |
| **RULE_09** | Không thể xóa QR Code của thiết bị còn trong kho (tồn > 0) | A02 | Bất biến |
| **RULE_10** | Thủ kho chỉ thấy phiếu của mình; Manager thấy tất cả | W13-W16 | RBAC |
| **RULE_11** | Viewer chỉ có quyền GET — không có bất kỳ quyền ghi nào | Toàn hệ thống | RBAC |
| **RULE_12** | Kiểm kê đang chạy: không thể thực hiện xuất kho trên cùng phạm vi | P08, P13 | Conflict |
| **RULE_13** | Số lượng tồn không được xuống âm — hệ thống từ chối giao dịch | P11 | Bất biến |
| **RULE_14** | Cảm biến PCCN kích hoạt → alert ngay lập tức, không delay | Alert Engine | Realtime |
| **RULE_15** | Mã mở rộng đơn vị bắt buộc phải bắt đầu bằng mã chuẩn cấp trên tương ứng | A06, A07 | Bất biến |
| **RULE_16** | Không được tạo/sửa/xóa mã chuẩn cấp trên — chỉ Admin import từ file được phép ghi | A06 | Bất biến |
| **RULE_17** | Không thể xóa mã mở rộng nếu còn thiết bị gắn với mã đó (tồn > 0) | A07 | Bất biến |
| **RULE_18** | Mọi thiết bị nhập kho BẮt BUỘC phải gắn với 1 mã mở rộng hợp lệ | P04, P05 | Bất biến |
| **RULE_19** | Báo cáo lên cấp trên chỉ dùng mã 11 ký tự chuẩn (strip extension, aggregate SL) | W19 | Bất biến |
| **RULE_20** | Extension slug = đúng 3 chữ số (001–999), hệ thống auto-increment per mã cha — người dùng KHÔNG được tự nhập số | A07 | Bất biến |
| **RULE_21** | Thiết bị không tìm được mã chuẩn cấp trên tương ứng → **BLOCK nhập kho**, không được tự khai mã ngoài danh mục | P04, P05 | Bất biến |
| **RULE_22** | Khi xuất kho làm qty về 0 → hệ thống AUTO xóa mapping vị trí (`item_locations`) của thiết bị đó. Khi xuất một phần (qty còn > 0) → vị trí giữ nguyên. Không một vị trí nào được có 2 item khác nhau cùng chiếm | P12, Submit | Bất biến |
| **RULE_29** | Khi thủ kho nhập kho (P04/P05): bắt buộc nhập `đơn giá` khi chọn mã catalog extension. Giá này lưu vào `receipt_items.unit_price`. Nếu giá khác giá hiện tại của mã hàng → hệ thống tự động cập nhật `catalog_price_history` (theo RULE_27, nguồn `source='RECEIPT'`) trong cùng TX-01. Nếu giá giống hiện tại → không tạo bản ghi giá mới | **W14** (PC tạo phiếu — nhập đơn giá), POST /receipts/{id}/submit | Bất biến |
| **RULE_30** | Phiếu nhập/xuất ở trạng thái `OPEN` mới hiển thị trên PDA (P03, P08). PDA **không thể** thấy phiếu `DRAFT`. Manager thấy tất cả phiếu của mọi thủ kho; Thủ kho chỉ thấy phiếu được giao cho mình | P03, P08, GET /receipts?status=OPEN | RBAC |
| **RULE_31** | PDA **không được** thêm mới hoặc xóa hạng mục trong phiếu. PDA chỉ được cập nhật trạng thái scan của từng hạng mục (serial đã quét + vị trí) | P04, P09, PATCH /receipt-items/{id}/scan | Bất biến |
| **RULE_32** | Số lượng serial đã quét trên PDA phải ≤ số lượng yêu cầu trong phiếu. Không thể quét nhiều item hơn SL được phê duyệt trên PC | P04/P05 (nhập), P10/P11 (xuất) | Bất biến |
| **RULE_33** | Chỉ PC Web (W14, W16) mới có thể Submit hoặc Void phiếu. PDA chỉ được đánh dấu `SCAN_DONE` (báo hoàn tất quét) — không có quyền submit hay void | W14, W16 | Bất biến |

| **RULE_24** | Mỗi mã `catalog_extension` bắt buộc phải khai báo `item_type_tag` (THUONG_XUYEN / DOT_XUAT / DU_PHONG) khi tạo mới tại A07. Đồng thời phải nhập ít nhất 1 bản ghi giá vào `catalog_price_history` — không thể tạo mã mở rộng mà chưa có giá | A07, POST /catalog/extensions | Bất biến |
| **RULE_25** | Báo cáo giá trị tồn kho (W20) chỉ tính `items.status = ACTIVE`. Loại trừ DISPOSED, IN_TRANSIT, MAINTENANCE | W20, GET /reports/value | Bất biến |
| **RULE_26** | Báo cáo vị trí (W21): Dòng Tổng phải bằng tổng các dòng con. Hệ thống validate server-side trước khi trả dữ liệu | W21, GET /reports/location | Bất biến |
| **RULE_27** | Lịch sử giá của 1 mã hàng là append-only: không được UPDATE hay DELETE bản ghi giá cũ. Khi cập nhật giá mới: INSERT row mới với `effective_from` = ngày hiệu lực, đồng thời UPDATE `effective_to` của row hiện tại = ngày hiệu lực - 1. Thao tác này phải trong 1 DB transaction | A07 (tab Cập nhật giá), POST /catalog/extensions/{id}/prices | Bất biến |
| **RULE_28** | Báo cáo giá trị W20 dùng giá hiện tại (`effective_to IS NULL`). Màn hình lịch sử W22 hiển thị giá có hiệu lực tại thời điểm giao dịch để tính giá trị từng phiếu nhập/xuất | W20, W22 | Bất biến |

### Validation Input

| Field | Rule | Error Message |
|---|---|---|
| Số lượng nhập/xuất | > 0, là số nguyên | "Số lượng phải lớn hơn 0" |
| Vị trí (Khu/Dãy/Kệ/Tầng) | Phải chọn đủ 4 cấp | "Vui lòng chọn vị trí đầy đủ" |
| Đơn vị nhận (xuất) | Không được rỗng | "Vui lòng nhập đơn vị nhận" |
| QR Code mới | Unique trong DB | "Mã QR đã tồn tại" |
| Ngày hết hạn thiết bị | Không được là ngày quá khứ khi nhập | "Ngày hết hạn không hợp lệ" |
| Nguồn hàng (nhập) | Không được rỗng | "Vui lòng nhập nguồn hàng" |

### Double-booking & Conflict Prevention

| Tình huống | Cơ chế phòng ngừa |
|---|---|
| 2 thủ kho cùng xuất 1 thiết bị cùng lúc | Optimistic locking: kiểm tra tồn tại thời điểm Submit — nếu không đủ → báo lỗi |
| Kiểm kê đang chạy + xuất kho cùng khu | RULE_12: block tạo phiếu xuất trên khu đang kiểm kê |
| Offline PDA submit + Web submit cùng 1 thiết bị | Sync queue xử lý tuần tự, timestamp làm tiebreaker |
| **Xuất hàng ra rồi nhập hàng khác vào cùng vị trí** | **RULE_22: Khi qty → 0, AUTO xóa item_locations. Vị trí trở thành trống và sẵn sàng cho lần nhập tiếp theo. Nhập kho luôn yêu cầu chọn vị trí (P06) — không kế thừa vị trí cũ.** |

---

## 4. INTERNAL REVIEW — AUDIT PROTOTYPE

### Checklist tự kiểm tra

| # | Câu hỏi | Kết quả |
|---|---|---|
| 1 | Có bước click nào thừa không? | ✅ Luồng nhập: 5 bước; xuất: 6 bước — hợp lý |
| 2 | Có điểm nào người dùng không hiểu không? | ⚠️ P10 (Xác nhận QR) cần onboarding lần đầu — thêm tooltip |
| 3 | Còn thao tác thủ công nào chưa số hóa? | ✅ Tất cả đã số hóa. "Ký nhận giấy" là quy định pháp lý, không thể bỏ |
| 4 | Còn phụ thuộc vào Zalo/File/Excel không? | ✅ Không — Excel bị thay hoàn toàn |
| 5 | Màn hình nào quá nhiều thông tin? | ⚠️ W02 Dashboard dày — cần kiểm tra trên màn hình 1080p thực tế |
| 6 | Có edge case nào chưa cover? | ✅ "Xuất một phần" đã cover (RULE_02 cho phép SL xuất < yêu cầu) |
| 7 | PDA interface đủ đơn giản cho thủ kho đang mang hàng? | ✅ 4 nút lớn, font lớn, tap target ≥ 48px |
| 8 | Offline hoàn toàn? | ✅ P13-P17 (Kiểm kê) offline hoàn toàn; P03-P12 (Nhập/Xuất) offline queue |

### Phát hiện và bổ sung

- **[+] Thêm P18 Tìm kiếm thiết bị:** Thủ kho cần tra cứu nhanh mà không cần tạo phiếu → bổ sung vào Screen List
- **[+] Thêm P19 Lịch sử thiết bị:** Truy vết chuỗi nhập-xuất của 1 thiết bị
- **[+] Thêm P20 In nhãn QR hàng loạt:** Khi nhập lô lớn, cần in nhiều nhãn cùng lúc
- **[!] RULE_07 phải implement ở tầng DB:** Không được chỉ implement ở application layer

### 🔒 PROTOTYPE AUDIT ĐÃ ĐÓNG KHÓA

> Mọi thay đổi UX/flow sau bước này phải qua Sprint mới. Không thêm màn hình không có trong Screen List.

---

*Tài liệu này là input cho: Sprint 5 — Detailed Dataflow Design*  
*Ngày tạo: 2026-04-28 | Sprint: sprint-4_wireframe*

---

> **📌 Bổ sung (2026-05-01):** RULE_15 – RULE_19 được thêm sau khi khảo sát bổ sung phát hiện hệ thống danh mục 2 tầng. Màn hình A06, A07, W19 được bổ sung vào `S4a`. Xem chi tiết phân tích: `sprints/sprint-4_wireframe/SUPPLEMENT_catalog_management.md`

> **📌 Bổ sung (2026-05-04):** RULE_24 – RULE_28 được thêm theo yêu cầu bổ sung nghiệp vụ quản lý kho. Màn hình W08b, W20, W21, W22 được bổ sung vào `S4a`. Xem chi tiết: `sprints/sprint-4_wireframe/SUPPLEMENT_inventory_management.md`

---

## 5. TEXT WIREFRAME — MÀN HÌNH BỔ SUNG (2026-05-04)

### 🖥️ [W08b] Chi tiết vị trí — Location Detail Panel

> *Mở ra khi click vào 1 kệ trong sơ đồ W07 (Mặt bằng kho) hoặc W08 (Trạng thái giá kệ). Trên desktop: side panel trượt từ phải. Trên mobile/tablet: full page.*

```
┌────────────────────────────────────────────────────────────────┐
│  ← Bản đồ kho  |  KHU A · Dãy A1 · Kệ A1-01                 │
├────────────────────────────────────────────────────────────────┤
│  TỔNG QUAN VỊ TRÍ                                              │
│  Sức chứa: 6 tầng   Đang dùng: 4 tầng   Trống: 2 tầng        │
│  Lấp đầy: [████████████░░░░░░░░] 67%                          │
│  Trạng thái: 🟡 Gần đầy (>80% = Đầy | >0% = Còn chỗ)        │
├────────────────────────────────────────────────────────────────┤
│  HÀNG THEO CHỦNG LOẠI                                          │
│  [Tất cả (3)] [🔄 Thường xuyên (2)] [⚡ Đột xuất (1)] [🛡️ Dự phòng (0)] │
├────────────────────────────────────────────────────────────────┤
│  🔄 HÀNG THƯỜNG XUYÊN                                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Mã mở rộng      │ Tên hàng       │ SL  │ Tầng │ Đ.giá  │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │ A.03.04.01.001  │ Router Cisco   │  2  │ T1,T2│ 5.5tr  │  │
│  │ A.03.04.02.001  │ Switch HP 1910 │  3  │ T3   │ 3.2tr  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                │
│  ⚡ HÀNG ĐỘT XUẤT                                              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ A.05.01.03.002  │ UPS APC 1000VA │  1  │ T4   │ 8.0tr  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                │
│  🛡️ HÀNG DỰ PHÒNG                                             │
│  ── Không có hàng dự phòng tại vị trí này ──                  │
├────────────────────────────────────────────────────────────────┤
│  [📄 Xuất báo cáo vị trí này]   [← Quay lại sơ đồ]          │
└────────────────────────────────────────────────────────────────┘
```

**Logic nút:**
- Tab filter [Tất cả / Thường xuyên / Đột xuất / Dự phòng]: filter theo `item_type_tag`
- Click tên hàng → mở W17 (tìm kiếm thiết bị) lọc theo mã đó
- "Xuất báo cáo vị trí này": trigger async PDF cho vị trí đang xem

---

### 🖥️ [W20] Báo cáo giá trị tồn kho

```
┌────────────────────────────────────────────────────────────────┐
│  📊 Báo cáo giá trị tồn kho · 28/04/2026                      │
│  Nhóm theo: [Mã mở rộng ▼] [Mã chuẩn]                        │
│  Loại hàng: [Tất cả] [Thường xuyên] [Đột xuất] [Dự phòng]   │
│  Trạng thái: [ACTIVE] (chỉ hàng đang trong kho — RULE_25)    │
├────────────────────────────────────────────────────────────────┤
│  TỔNG GIÁ TRỊ TỒN KHO: 15.7 tỷ VNĐ                          │
│  [████████████████░░░░] Trang bị: 12.5 tỷ (80%)              │
│  [████░░░░░░░░░░░░░░░░] Vật tư:    3.2 tỷ (20%)              │
├──────────────────────┬──────┬──────────┬───────────────────────┤
│ Mã / Tên hàng        │ SL   │ Đ.giá TT │ Tổng giá trị          │
├──────────────────────┼──────┼──────────┼───────────────────────┤
│ A.03.04.01.001       │      │          │                       │
│ Router Cisco 2960X   │ 250  │ 5.5 tr   │ 1.375 tỷ              │
│ A.03.04.02.001       │      │          │                       │
│ Máy chủ Dell R740    │  45  │ 85 tr    │ 3.825 tỷ              │
│ ...                  │      │          │                       │
├──────────────────────┴──────┴──────────┴───────────────────────┤
│  * Đơn giá hiện tại = giá có effective_to IS NULL (RULE_28)   │
│  [📥 Xuất Excel]  [📄 Xuất PDF]                               │
└────────────────────────────────────────────────────────────────┘
```

---

### 🖥️ [W21] Báo cáo tồn kho theo vị trí

```
┌────────────────────────────────────────────────────────────────┐
│  📍 Báo cáo tồn kho theo vị trí · 28/04/2026                  │
│  Cấp hiển thị: [● Khu] [○ Dãy] [○ Kệ]                       │
├──────────┬──────────┬───────────┬───────┬──────────┬──────────┤
│ Vị trí   │ Sức chứa │ Đang dùng │ Trống │ Lấp đầy  │ GT hàng  │
├──────────┼──────────┼───────────┼───────┼──────────┼──────────┤
│ Khu A    │ 150 t    │ 110       │  40   │ 73%  🟡  │ 8.5 tỷ   │
│ Khu B    │ 200 t    │ 120       │  80   │ 60%  🟢  │ 5.2 tỷ   │
│ Khu C    │ 150 t    │  60       │  90   │ 40%  🟢  │ 2.0 tỷ   │
├──────────┼──────────┼───────────┼───────┼──────────┼──────────┤
│ **Tổng** │ **500 t**│ **290**   │**210**│ **58%**  │**15.7 tỷ**│
└──────────┴──────────┴───────────┴───────┴──────────┴──────────┘
│  * Dòng Tổng = sum các dòng con (RULE_26)                     │
│  [📥 Xuất Excel]  [📄 Xuất PDF]                               │
└────────────────────────────────────────────────────────────────┘
```

**Trạng thái lấp đầy:** 🔴 Đầy (100%) | 🟡 Gần đầy (≥80%) | 🟢 Còn chỗ (<80%) | ⬜ Trống (0%)

---

### 🖥️ [W22] Lịch sử xuất nhập theo mã hàng

> *Tra cứu theo mã catalog extension — tổng hợp tất cả thiết bị cùng loại. Khác W17 (theo thiết bị vật lý).*

```
┌────────────────────────────────────────────────────────────────┐
│  📋 Lịch sử xuất nhập · Mã: A.03.04.01.001                    │
│  Tên: Router Cisco 2960X · Loại: 🔄 Thường xuyên              │
├────────────────────────────────────────────────────────────────┤
│  TỔNG QUAN                                                     │
│  Tổng đã nhập: 320 thiết bị  |  Tổng đã xuất: 70  |  Tồn: 250│
│  Giá hiện tại: 5.5 tr/cái (từ 01/01/2026)                    │
│  [Xem lịch sử giá ▼]                                          │
│  ┌───────────────────────────────────────────────────────┐    │
│  │ Thời gian       │ Đơn giá    │ Ghi chú                │    │
│  │ 01/01/2026 →    │ 5.500.000  │ Cập nhật theo QĐ 12/25 │    │
│  │ 01/06/2025 →    │ 4.800.000  │ Giá nhập ban đầu       │    │
│  └───────────────────────────────────────────────────────┘    │
├────────────────────────────────────────────────────────────────┤
│  LỊCH SỬ GIAO DỊCH                                            │
│  Lọc: [Tất cả] [Nhập kho] [Xuất kho] | Từ: [01/01/2026]      │
├──────────┬──────┬──────┬──────────────┬───────────┬───────────┤
│ Ngày     │ Loại │  SL  │ Đơn vị       │ Giá tại TĐ│ Giá trị  │
├──────────┼──────┼──────┼──────────────┼───────────┼───────────┤
│ 28/04/26 │ 📥NK │ +50  │ NCC Viettel  │ 5.5 tr    │ 275 tr    │
│ 15/04/26 │ 📤XK │  -5  │ Phòng IT     │ 5.5 tr    │  27.5 tr  │
│ 20/03/26 │ 📥NK │ +100 │ NCC Viettel  │ 5.5 tr    │ 550 tr    │
│ 10/01/26 │ 📤XK │  -2  │ BGĐ          │ 5.5 tr    │  11 tr    │
│ 15/06/25 │ 📥NK │ +177 │ NCC ABC      │ 4.8 tr    │ 849.6 tr  │
├──────────┴──────┴──────┴──────────────┴───────────┴───────────┤
│  * Giá tại TĐ = giá có hiệu lực tại thời điểm giao dịch     │
│    (RULE_28 — dùng catalog_price_history)                     │
│  [📥 Xuất Excel]  [📄 Xuất PDF]                               │
└────────────────────────────────────────────────────────────────┘
```

**Logic nút:**
- "Xem lịch sử giá": toggle bảng giá (collapsible)
- Click vào 1 dòng giao dịch → mở W14 hoặc W16 (chi tiết phiếu nhập/xuất tương ứng)
- Filter loại (Nhập/Xuất) và khoảng thời gian áp dụng real-time không cần reload

---

## 4. BỔ SUNG — LUỒNG KHỞI TẠO TỒN KHO (2026-05-04)

> **Mục đích:** Số hóa hàng hóa đã có vật lý trong kho nhưng chưa có trong DB.  
> **Khác với nhập kho:** Không có phiếu, không có NCC — đây là seeding data nền.

---

### 🖥️ [W23] Import Excel — Khởi tạo tồn kho

```
┌──────────────────────────────────────────────────────────────┐
│  🏭 Smart Warehouse  │  Khởi tạo tồn kho              [?]   │
├──────────────────────────────────────────────────────────────┤
│  BƯỚC 1: UPLOAD FILE EXCEL                                   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  📄 Kéo thả file Excel vào đây                       │   │
│  │     hoặc  [Chọn file từ máy tính]                    │   │
│  │  Hỗ trợ: .xlsx, .xls | Max: 10MB                    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  [📥 Tải template mẫu]                                       │
│  Columns bắt buộc: catalog_code | item_name | quantity       │
│  Columns tuỳ chọn: serial_number | unit_price | notes        │
├──────────────────────────────────────────────────────────────┤
│  BƯỚC 2: PREVIEW & VALIDATE                                  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ # │ Mã catalog │ Tên thiết bị   │ SL │ Đơn giá  │ Trạng thái │
│  │ 1 │ A.01.01.01 │ Router Cisco   │ 5  │ 5,500,000│ ✅ Hợp lệ  │
│  │ 2 │ A.01.01.02 │ Switch 24 Port │ 3  │ 3,200,000│ ✅ Hợp lệ  │
│  │ 3 │ A.99.99.99 │ ???            │ 2  │ -        │ ❌ Sai mã   │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  Tổng: 10 dòng | ✅ Hợp lệ: 8 | ❌ Lỗi: 2                  │
│  [Sửa file & Upload lại]   [Bỏ qua dòng lỗi & Tiếp tục]    │
├──────────────────────────────────────────────────────────────┤
│  BƯỚC 3: XÁC NHẬN IMPORT                                    │
│  Sẽ tạo 8 items (status = PENDING_QR) + sinh QR code        │
│  [❌ Hủy]                    [✅ Xác nhận Import]            │
└──────────────────────────────────────────────────────────────┘
```

**Logic nút:**
- Upload: accept .xlsx/.xls, max 10MB, validate ngay client-side trước khi gửi server
- "Bỏ qua dòng lỗi": import những dòng hợp lệ, skip dòng lỗi (ghi log)
- "Xác nhận Import": disabled cho đến khi preview thành công và >= 1 dòng hợp lệ
- Sau import: tự động redirect → W24

---

### 🖥️ [W24] Danh sách PENDING_QR & In QR

```
┌──────────────────────────────────────────────────────────────┐
│  🏭 Smart Warehouse  │  Khởi tạo tồn kho — PENDING_QR       │
├──────────────────────────────────────────────────────────────┤
│  Lọc: [Tất cả batch] ▼  [Tất cả loại] ▼  [🔍 Tìm kiếm]    │
│                                                              │
│  Batch #001 — Import 2026-05-04 09:00 — 8 items            │
│  Tiến độ: ████████░░ 6/8 đã gán vị trí                     │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ ☐│ QR     │ Tên thiết bị   │ Mã catalog │ Trạng thái  │  │
│  │ ☑│ [QR]   │ Router Cisco   │ A.01.01.01 │ ✅ ACTIVE    │  │
│  │ ☑│ [QR]   │ Router Cisco   │ A.01.01.01 │ ✅ ACTIVE    │  │
│  │ ☐│ [QR]   │ Switch 24 Port │ A.01.01.02 │ ⏳ PENDING_QR│  │
│  │ ☐│ [QR]   │ Switch 24 Port │ A.01.01.02 │ ⏳ PENDING_QR│  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  Chọn: 2 items ☑  [🖨️ In QR đã chọn]  [📄 In toàn batch]  │
├──────────────────────────────────────────────────────────────┤
│  [+ Import batch mới]              [Xem lịch sử import]     │
└──────────────────────────────────────────────────────────────┘
```

**Logic nút:**
- "In QR": xuất PDF A4 grid (8 QR/trang, kèm tên + mã catalog dưới QR)
- PENDING_QR items: hiển thị màu vàng/cam. ACTIVE items: màu xanh
- Chỉ có thể chọn để in lại; không thể edit sau khi import

---

### 📱 [P21] Danh sách PENDING_QR (PDA)

```
┌─────────────────────────────┐
│  ← Gán vị trí              │
│  Tổng PENDING: 2 items      │
├─────────────────────────────┤
│  Batch 001 — 04/05/2026     │
│  ┌───────────────────────┐  │
│  │ ⏳ Switch 24 Port      │  │
│  │    A.01.01.02          │  │
│  │    [Bắt đầu quét →]   │  │
│  └───────────────────────┘  │
│  ┌───────────────────────┐  │
│  │ ⏳ Switch 24 Port      │  │
│  │    A.01.01.02          │  │
│  │    [Bắt đầu quét →]   │  │
│  └───────────────────────┘  │
├─────────────────────────────┤
│  ✅ Đã gán hôm nay: 6      │
└─────────────────────────────┘
```

**Logic nút:**
- Chỉ hiển thị items PENDING_QR (RULE_37)
- "Bắt đầu quét" → P22
- Hiển thị counter đã gán trong ca làm việc để theo dõi tiến độ

---

### 📱 [P22] Quét QR — Gán vị trí

```
┌─────────────────────────────┐
│  ← Gán vị trí • Quét QR   │
├─────────────────────────────┤
│                             │
│   ┌─────────────────────┐  │
│   │                     │  │
│   │   📷 Camera active  │  │
│   │   [Viewfinder]      │  │
│   │                     │  │
│   └─────────────────────┘  │
│                             │
│  Hoặc nhập thủ công:       │
│  [________________] [Tìm]  │
│                             │
├─────────────────────────────┤
│  Đang chờ quét QR...       │
└─────────────────────────────┘
```

**Sau khi quét thành công:**

```
┌─────────────────────────────┐
│  ← Gán vị trí              │
├─────────────────────────────┤
│  ✅ QR nhận dạng được       │
│                             │
│  Switch HP ProCurve 24P     │
│  Mã: A.01.01.02             │
│  Serial: SW-2024-003        │
│                             │
│  Chọn vị trí đặt:          │
│  Khu: [Khu A ▼]            │
│  Dãy: [Dãy 2 ▼]            │
│  Kệ:  [Kệ 3 ▼]             │
│  Tầng:[Tầng 1 ▼]           │
│                             │
│  [❌ Hủy]  [✅ Xác nhận]   │
└─────────────────────────────┘
```

**Logic nút:**
- Dropdown Khu/Dãy/Kệ/Tầng: cascade filter (chọn Khu → Dãy trong Khu đó)
- "Xác nhận": gọi API TX-08, item → ACTIVE
- Nếu QR không nhận dạng: hiển thị lỗi, cho phép quét lại

---

### 📱 [P23] Xác nhận & hoàn tất gán vị trí

```
┌─────────────────────────────┐
│  ← Gán vị trí              │
├─────────────────────────────┤
│                             │
│         ✅                  │
│   Gán vị trí thành công!   │
│                             │
│  Switch HP ProCurve 24P     │
│  Khu A / Dãy 2 / Kệ 3      │
│  Tầng 1                     │
│  Trạng thái: ACTIVE ✅      │
│                             │
├─────────────────────────────┤
│  Tiến độ batch: 7/8         │
│  Còn lại: 1 item            │
│                             │
│  [📱 Quét item tiếp theo]  │
│  [📋 Xem danh sách]        │
└─────────────────────────────┘
```

**Logic nút:**
- "Quét item tiếp theo" → P22 (tiếp tục scan)
- "Xem danh sách" → P21

---

## 5. BUSINESS RULES BỔ SUNG — WAREHOUSE SEEDING (2026-05-04)

| Rule | Tên | Nội dung |
|---|---|---|
| **RULE_34** | Excel Import Validation | `catalog_extension_id` phải tồn tại trong DB; `serial_number` (nếu có) phải unique toàn hệ thống; `quantity` phải > 0; dòng lỗi phải được báo cáo rõ trước khi confirm import |
| **RULE_35** | PENDING_QR Status | Items từ Excel import có `status = PENDING_QR`; chưa được tính vào `inventory.qty`; không hiển thị trong Dashboard KPI và báo cáo tồn kho (W19–W22) |
| **RULE_36** | Kích hoạt qua PDA | Chỉ khi PDA quét QR và xác nhận vị trí thành công → item mới chuyển `ACTIVE`, `inventory.qty += 1`, `item_locations` được INSERT (TX-08). Không có cơ chế bypass |
| **RULE_37** | PENDING_QR Visibility | Items PENDING_QR không xuất hiện trong: Dashboard KPI, W17 Tìm kiếm, W19–W22 Báo cáo, P18 Tìm kiếm PDA. Chỉ xuất hiện trong W24 và P21 |

