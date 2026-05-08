Design a complete C-level Dashboard web application flow with 10 connected screens. This is the management view for warehouse directors and department heads — they must grasp the warehouse status in under 30 seconds, then drill into any area for detail.

## Design rules
- Platform: Web browser, desktop 1440px wide, also works at 1280px
- Colors: Navy #1E3A8A (primary), Orange #EA580C (warning), Emerald #10B981 (safe/ok), Red #DC2626 (danger), Background #F8FAFC
- Font: Inter
- Style: Clean, data-dense but readable, industrial dashboard feel — NOT a consumer app
- Navigation: Persistent left sidebar (240px) + top header bar + main content area

---

## GLOBAL LAYOUT (applies to all screens)

**Left Sidebar (Navy #1E3A8A background, white text, 240px):**
- Top: warehouse logo 🏭 + "Smart Warehouse" white bold + "Kho CNTT Trung tâm" gray-300 small
- Navigation items (each 48px height, white icon + white text, Emerald left bar when active):
  - 📊 Tổng quan (Dashboard) — ACTIVE on screen 1
  - 🌡️ Môi trường & An toàn
  - 📐 Năng lực kho
  - 📦 Tồn kho
  - ⚠️ Cảnh báo
  - 📋 Phiếu nhập/xuất
  - 📜 Lịch sử thao tác
  - ⚙️ Cài đặt
- Bottom of sidebar: user avatar + "Admin Kho · Nguyễn Văn X" + logout icon

**Top Header bar (white, border-bottom, 64px):**
- Left: current page title (bold 20px)
- Right: "🔔 3 cảnh báo" orange badge button + refresh icon + last updated "Cập nhật: 22:15:03"

---

## SCREEN 1 — Tổng quan Dashboard (Main Overview)

**Page title:** "Tổng quan kho — 28/04/2026"

**ROW 1 — KPI Môi trường & An toàn (4 cards, equal width, 160px height each):**

Card 1 — Nhiệt độ:
- Icon: 🌡️ (32px) + label "NHIỆT ĐỘ" uppercase gray small
- Value: "24.5°C" bold 36px Navy
- Mini sparkline chart (last 24h, 80px wide, Emerald line)
- 3 micro-stats row: "Min: 22°C · TB: 23.8°C · Max: 26°C"
- Status chip: "✅ Ổn định" Emerald background
- Ngưỡng: "An toàn: 18°C – 28°C" gray tiny
- Full card is clickable → goes to Screen 2

Card 2 — Độ ẩm:
- Icon: 💧 + label "ĐỘ ẨM"
- Value: "58%" bold 36px Navy
- Mini sparkline chart (Emerald line)
- "Min: 52% · TB: 57% · Max: 63%"
- Status chip: "✅ Ổn định" Emerald
- "An toàn: 40% – 70%"
- Clickable → Screen 3

Card 3 — Cảm biến PCCN:
- Icon: 🔥 + label "CẢM BIẾN PCCN"
- Value: "AN TOÀN" bold 24px Emerald
- Sub-row: "12/12 cảm biến hoạt động tốt"
- Row of 12 tiny green dots (each = 1 sensor)
- Status chip: "✅ Không có sự cố"
- Clickable → Screen 4

Card 4 — Người ra/vào hôm nay:
- Icon: 👥 + label "RA/VÀO HÔM NAY"
- Value: "8" bold 36px Navy (total)
- Two sub-values side by side:
  - "CBNV: 7" in small Emerald chip
  - "Người lạ: 1" in small Orange chip
- Clickable → Screen 5

**ROW 2 — Năng lực kho (2 cards, half width each, 120px height):**

Card 1 — Diện tích:
- Label: "DIỆN TÍCH KHẢ DỤNG"
- Value: "120 / 200 m²"
- Horizontal bar: [████████░░░░] "60% còn trống" gray label
- Clickable → Screen 6

Card 2 — Giá kệ:
- Label: "GIÁ KỆ TRỐNG"
- Value: "180 / 500 kệ"
- Horizontal bar: [████████████░░░░░░░░] "36% trống"
- Clickable → Screen 7

**ROW 3 — Tổng hợp tồn kho (1 full-width card, 100px):**
- "TỔNG HỢP TỒN KHO" label
- 4 stats in a row:
  - "Trang bị: 3.200 thiết bị" | "Vật tư: 1.800 đơn vị" | "Giá trị trang bị: 12.5 tỷ VNĐ" | "Giá trị vật tư: 3.2 tỷ VNĐ"

**ROW 4 — Bảng cảnh báo tồn kho (full-width, tabbed table):**
- Tab bar: [Tồn thấp/cao (5) ▼] [Hết hạn (2)] [Tồn lâu (8)] [Lỗi hỏng (3)]
- Active tab "Tồn thấp/cao" shown:
  - Table columns: Mã hàng | Tên thiết bị | Loại | Tồn hiện tại | Ngưỡng | Trạng thái | Hành động
  - Row 1: TB-001 | Router Cisco 2960X | Trang bị | 2 | Min: 5 | 🔴 Tồn thấp | [Xem chi tiết]
  - Row 2: VT-015 | Cáp mạng CAT6 (cuộn) | Vật tư | 45 | Max: 30 | 🟠 Tồn cao | [Xem chi tiết]
  - Row 3: TB-033 | RAM DDR4 8GB | Trang bị | 0 | Min: 3 | 🔴 Hết hàng | [Xem chi tiết]
- Pagination: "Hiển thị 1–5 / 5 mục"

**ROW 5 — Việc cần xử lý (full-width, 80px):**
- Two counters side by side:
  - "📥 Phiếu nhập đang chờ: 2" — navy link button "Xem →"
  - "📤 Phiếu xuất đang chờ: 5" — navy link button "Xem →"

---

## SCREEN 2 — Drill-down: Bản đồ nhiệt độ

**Breadcrumb:** "Tổng quan → Môi trường → Nhiệt độ"
**Page title:** "Bản đồ nhiệt độ kho · Realtime"

**Main content (left 65%):**
- Floor plan map of warehouse (200m² rectangular layout)
- Map divided into zones: Khu A, Khu B, Khu C
- Each zone colored as heatmap gradient:
  - Khu A: light yellow (22–24°C) — SAFE
  - Khu B: light orange (25–26°C) — WARNING approaching upper limit
  - Khu C: light green (20–22°C) — COOL, optimal
- Each sensor shown as small circle on map with temperature reading tooltip
- Legend bar at bottom: [Cool] ←→ [Warm] with color gradient + temperature scale

**Right panel (35%):**
- "BIẾN ĐỘNG TRONG NGÀY" title
- Large line chart showing 24h temperature trend:
  - X-axis: 00:00 to current time
  - Y-axis: 15°C to 35°C
  - Emerald band: safe zone 18–28°C
  - Orange dashed lines: upper/lower thresholds
  - Blue line: actual readings
  - Min/Max/Avg annotations
- Below chart: "Lịch sử cảnh báo hôm nay: Không có" in gray

**Bottom:** Navigation row "[← Độ ẩm]  [PCCN →]" to switch between sensor maps

---

## SCREEN 3 — Drill-down: Bản đồ độ ẩm

**Same layout as Screen 2 but for humidity:**
- Floor map with blue-gradient heatmap:
  - Khu A: light blue (55–60%) — SAFE
  - Khu B: medium blue (65–68%) — approaching limit
  - Khu C: very light (50–52%) — low but safe
- Right panel: 24h humidity trend chart (same style, safe zone 40–70%)
- Bottom navigation: "[← Nhiệt độ]  [PCCN →]"

---

## SCREEN 4 — Drill-down: Bản đồ cảm biến PCCN

**Page title:** "Trạng thái cảm biến PCCN · 12/12 hoạt động"

**Main floor map (left 65%):**
- Warehouse floor plan with 12 sensor icons placed at actual positions
- Each sensor icon: 🔥 circle
  - Emerald border + green dot = ACTIVE, no alarm
  - Red border + flashing = ALARM (show 0 in alarm state for this screen)
- Hover tooltip shows: "Cảm biến #07 · Khu B Dãy 3 · Lần kiểm tra cuối: 5 phút trước · Trạng thái: Bình thường"

**Right panel (35%):**
- List of all 12 sensors:
  - Each row: sensor number | location | last check | status chip
  - All showing: "🟢 Bình thường"
  - Battery level indicator for each (if wireless)
- Section "Lịch sử sự cố": "Không có sự cố trong 30 ngày qua" — Emerald text

**Top alert banner when alarm:** Would show Red full-width banner "🚨 CẢNH BÁO: Cảm biến #05 phát hiện khói — Khu B"

---

## SCREEN 5 — Drill-down: Chi tiết người ra/vào

**Page title:** "Lượt ra/vào hôm nay · 28/04/2026"

**Summary row (3 stat cards):**
- "Tổng lượt: 8" (Navy)
- "CBNV: 7" (Emerald)
- "Người lạ / Chưa đăng ký: 1" (Orange)

**Timeline list (main content):**
- Chronological list of entries:
  - 07:45 | "→ VÀO" badge navy | "Nguyễn Văn A · Thủ kho" | "badge #001"
  - 08:00 | "→ VÀO" | "Trần Thị B · Kiểm kê" | "badge #002"
  - 09:30 | "→ VÀO" | "⚠️ Người chưa đăng ký" orange chip | "Camera cổng chính" | [Xem hình]
  - 10:15 | "← RA" | "Nguyễn Văn A" | duration "2h 30ph"
  - ... more rows
- Each row: time | direction arrow | person | badge/camera info | duration if exited

**Filter bar:** [Tất cả] [CBNV] [Người lạ] [Đang trong kho]

---

## SCREEN 6 — Drill-down: Mặt bằng kho chi tiết

**Page title:** "Mặt bằng kho · Diện tích khả dụng"

**Main floor map (full width):**
- Detailed warehouse floor plan (200m²)
- Each zone colored:
  - Emerald fill = khu vực còn trống
  - Navy fill = khu vực đã có hàng
  - Gray = lối đi, không thể dùng
- Each zone has label overlay: "Khu A · 80m² · 60% trống"
- Click on zone → side panel opens with zone detail

**Side panel (slides in from right when zone clicked):**
- "Khu A — Chi tiết"
- "Diện tích: 80m² · Trống: 48m²"
- "Số kệ: 15 · Đang dùng: 9"
- "Thiết bị đang lưu: 1.250"
- Button: "Xem giá kệ chi tiết →"

**Legend:** Emerald = Trống | Navy = Có hàng | Gray = Lối đi

---

## SCREEN 7 — Drill-down: Trạng thái giá kệ (Tree Grid)

**Page title:** "Trạng thái giá kệ · Toàn bộ kho"

**Filter bar:** [Tất cả] [Còn trống] [Đã đầy] [Khu A ▼] [Khu B ▼] [Khu C ▼]

**Tree grid table (expandable rows):**
- Columns: Vị trí | Sức chứa | Đang dùng | Trống | % lấp đầy | Trạng thái

Row structure (expand/collapse):
```
▼ Khu A (80m²)           —      —      —    —        —
  ▼ Dãy A1               —      —      —    —        —
    ▼ Kệ A1-01           6 tầng  4      2   67%   🟡 Gần đầy
        Tầng 1            1      1      0   100%  🔴 Đầy
        Tầng 2            1      1      0   100%  🔴 Đầy
        Tầng 3            1      1      0   100%  🔴 Đầy
        Tầng 4            1      1      0   100%  🔴 Đầy
        Tầng 5            1      0      1    0%   🟢 Trống
        Tầng 6            1      0      1    0%   🟢 Trống
    ▷ Kệ A1-02           6 tầng  2      4   33%   🟢 Còn nhiều
  ▷ Dãy A2               ...
▷ Khu B                  ...
```
- Status chips: 🔴 Đầy | 🟡 Gần đầy (>80%) | 🟢 Còn nhiều | ⬜ Trống hoàn toàn
- Click on any Tầng row → opens tooltip showing what's stored there

---

## SCREEN 8 — Bảng cảnh báo: Hết hạn / Sắp hết hạn (Tab drill-down from ROW 4)

**Page title:** "Cảnh báo hàng hết hạn · 28/04/2026"

**Tab bar (same as dashboard Row 4):** [Tồn thấp/cao] [Hết hạn (2) ▼ ACTIVE] [Tồn lâu] [Lỗi hỏng]

**Alert summary row:**
- "🔴 Đã hết hạn: 1 mặt hàng"
- "🟠 Sắp hết hạn (trong 30 ngày): 1 mặt hàng"

**Table:**
- Columns: Mã | Tên thiết bị | Loại | SL tồn | Ngày hết hạn | Còn lại | Vị trí | Hành động
- Row 1: TB-099 | Pin UPS APC 12V | Vật tư | 4 | 15/04/2026 | 🔴 Đã hết hạn 13 ngày | Khu C Kệ 3 | [Đánh dấu xử lý]
- Row 2: TB-021 | Mực in HP LaserJet | Vật tư | 2 | 25/05/2026 | 🟠 Còn 27 ngày | Khu A Kệ 1 | [Đánh dấu xử lý]

**Action button (top right):** "Xuất báo cáo PDF" navy outline button

---

## SCREEN 9 — Danh sách phiếu xuất chờ xử lý (from ROW 5 click)

**Page title:** "Phiếu xuất đang chờ · 5 phiếu"

**Filter row:** [Tất cả (5)] [Hôm nay (3)] [Hôm qua (2)] | Search bar

**Table:**
- Columns: Số phiếu | Đơn vị nhận | Ngày tạo | Số hạng mục | Người tạo | Trạng thái | Hành động
- Row 1: XK-20260428-005 | Phòng Kỹ thuật | 28/04 09:10 | 3 hạng mục | Nguyễn Văn A | 🟡 Đang xử lý | [Xem]
- Row 2: XK-20260428-004 | Ban Giám đốc | 28/04 08:30 | 1 hạng mục | Nguyễn Văn A | 🟡 Đang xử lý | [Xem]
- Row 3: XK-20260427-012 | Phòng Hành chính | 27/04 16:00 | 7 hạng mục | Trần Thị B | 🟠 Chờ lâu (18h) | [Xem] [Nhắc nhở]

- Rows with "Chờ lâu" (>12h) highlighted with orange left border

---

## SCREEN 10 — Chi tiết 1 phiếu xuất (from clicking Xem in Screen 9)

**Breadcrumb:** "Dashboard → Phiếu xuất → XK-20260428-005"
**Page title:** "Phiếu xuất XK-20260428-005"

**Status banner (top, full width):**
- Orange background: "🟡 Đang xử lý · Tạo lúc 09:10 · Thủ kho: Nguyễn Văn A"

**Two-column layout:**

Left column (60%):
- Card "THÔNG TIN PHIẾU":
  - Số phiếu: XK-20260428-005
  - Đơn vị nhận: Phòng Kỹ thuật
  - Người nhận: Trần Văn B · 0912345678
  - Ngày tạo: 28/04/2026 09:10
  - Người tạo: Nguyễn Văn A

- Card "DANH SÁCH HẠNG MỤC":
  - Table: STT | Tên thiết bị | SL yêu cầu | SL đã xuất | Trạng thái QR | Vị trí
  - Row 1: Router Cisco | 2 | 2 | ✅ QR xác nhận | Khu A Kệ 2
  - Row 2: Cáp HDMI | 5 | 0 | ⏳ Chưa xuất | Khu B Kệ 1
  - Row 3: Bộ chuyển đổi | 1 | 0 | ⏳ Chưa xuất | Khu A Kệ 3

Right column (40%):
- Card "LỊCH SỬ THAO TÁC" (mini audit log):
  - 09:10 — Tạo phiếu bởi Nguyễn Văn A
  - 09:45 — Xuất Router Cisco (2 chiếc) — QR confirmed
  - 09:46 — Hệ thống: Tồn Router còn 3/5 — gần ngưỡng min
  - ... (live log updates)

- Button: "📄 Xuất PDF phiếu" (navy outline)

Show the full connected flow: Screen 1 is the main hub, arrows/labels showing which element on Screen 1 leads to each drill-down screen (2–10).
