Design 4 connected web screens for the Smart Warehouse management system. These screens handle location detail drill-down, inventory value reporting, location-based reporting, and item transaction history. Use the same design system as the other screens in this project.

## Design rules
- Platform: Web browser, desktop 1440px wide
- Colors: Navy #1E3A8A (primary), Orange #EA580C (warning), Emerald #10B981 (safe/ok), Red #DC2626 (danger), Background #F8FAFC
- Font: Inter
- Style: Clean, data-dense but readable, industrial dashboard feel
- Navigation: Persistent left sidebar (240px, same as other screens) + top header bar

---

## SCREEN 1 — W08b: Chi tiết vị trí (Location Detail Panel)

**Trigger:** Opens as a right-side slide-in panel (480px wide) when user clicks any shelf in the warehouse map (W07) or shelf grid (W08).

**Panel header:**
- Breadcrumb: "KHU A · Dãy A1 · Kệ A1-01"
- Close button (×) top right

**Section 1 — Capacity overview (compact, 100px):**
- "Sức chứa: 6 tầng · Đang dùng: 4 · Trống: 2"
- Horizontal fill bar: [████████████░░░░░░░░] "67% lấp đầy"
- Status chip: 🟡 "Gần đầy" (orange chip — >50% but <100%)

**Section 2 — Item type filter tabs:**
- Tab row: [Tất cả (3)] [🔄 Thường xuyên (2)] [⚡ Đột xuất (1)] [🛡️ Dự phòng (0)]
- Active tab has Navy underline

**Section 3 — Items grouped by type:**

Group "🔄 HÀNG THƯỜNG XUYÊN" (Navy small header):
- Mini table: Mã mở rộng | Tên hàng | SL | Tầng | Đơn giá TT
  - Row 1: A.03.04.01.001 | Router Cisco 2960X | 2 | T1, T2 | 5.5 tr
  - Row 2: A.03.04.02.001 | Switch HP 1910 | 3 | T3 | 3.2 tr
- Each row: clicking on item name navigates to W17 filtered for that catalog code

Group "⚡ HÀNG ĐỘT XUẤT" (Orange small header):
- Row: A.05.01.03.002 | UPS APC 1000VA | 1 | T4 | 8.0 tr

Group "🛡️ HÀNG DỰ PHÒNG" (Gray small header):
- Empty state: "── Không có hàng dự phòng tại vị trí này ──" centered gray italic

**Panel footer:**
- Button: "📄 Xuất báo cáo vị trí này" (Navy outline) — triggers async PDF
- Link: "← Quay lại sơ đồ" (closes panel)

---

## SCREEN 2 — W20: Báo cáo giá trị tồn kho

**Page title:** "Báo cáo giá trị tồn kho · 28/04/2026"

**Filter bar (below title):**
- "Nhóm theo:" toggle [Mã mở rộng ▼] [Mã chuẩn]
- "Loại hàng:" pill filter [Tất cả ✓] [🔄 Thường xuyên] [⚡ Đột xuất] [🛡️ Dự phòng]
- "Trạng thái: ACTIVE only" — gray informational note (RULE_25)

**Summary section (3 stat cards in a row, 120px height):**
- Card 1: "TỔNG GIÁ TRỊ" — "15.7 tỷ VNĐ" bold 32px Navy
- Card 2: "TRANG BỊ" — "12.5 tỷ" Emerald + mini horizontal bar 80%
- Card 3: "VẬT TƯ" — "3.2 tỷ" Orange + mini horizontal bar 20%

**Main table:**
- Columns: Mã mở rộng | Tên hàng | Loại | SL tồn | Đơn giá hiện tại | Tổng giá trị | % tổng
- Rows sorted by total value descending:
  - A.03.04.02.001 | Máy chủ Dell R740 | 🔄 | 45 | 85,000,000 | 3,825,000,000 | 24.4%
  - A.03.04.01.001 | Router Cisco 2960X | 🔄 | 250 | 5,500,000 | 1,375,000,000 | 8.8%
  - A.05.01.03.002 | UPS APC 1000VA | ⚡ | 120 | 8,000,000 | 960,000,000 | 6.1%
  - ... more rows ...
- Last row: "TỔNG CỘNG" bold | — | — | — | — | 15,700,000,000 | 100%
- Small footnote below table: "* Đơn giá hiện tại = giá có hiệu lực tại thời điểm báo cáo (RULE_28)"

**Action bar (bottom of content):**
- Button: "📥 Xuất Excel" (Emerald solid)
- Button: "📄 Xuất PDF" (Navy outline)
- Both buttons show loading spinner then "✅ Đang chuẩn bị... Tải xuống khi sẵn sàng"

---

## SCREEN 3 — W21: Báo cáo tồn kho theo vị trí

**Page title:** "Báo cáo tồn kho theo vị trí · 28/04/2026"

**Level selector (radio pills):**
- [● Khu] [○ Dãy] [○ Kệ]
- Currently showing Khu level

**Main table:**
- Columns: Vị trí | Sức chứa (tầng) | Đang dùng | Trống | Lấp đầy % | Trạng thái | Giá trị hàng
- Rows:
  - Khu A | 150 | 110 | 40 | 73% | 🟡 Gần đầy | 8,500,000,000
  - Khu B | 200 | 120 | 80 | 60% | 🟢 Còn chỗ | 5,200,000,000
  - Khu C | 150 | 60 | 90 | 40% | 🟢 Còn chỗ | 2,000,000,000
- Footer row (bold, light Navy background): "Tổng cộng" | 500 | 290 | 210 | 58% | — | 15,700,000,000
- Small footnote: "* Dòng Tổng = sum các dòng con (RULE_26)"

**Status chips:**
- 🔴 Đầy (100%) — Red chip
- 🟡 Gần đầy (≥80%) — Orange chip
- 🟢 Còn chỗ (<80% and >0%) — Emerald chip
- ⬜ Trống (0%) — Gray chip

**Click on any zone row:** triggers opening of W08b side panel filtered for that zone.

**Action bar:** same as W20 — Excel + PDF export buttons

---

## SCREEN 4 — W22: Lịch sử xuất nhập theo mã hàng

**Entry point:** Accessible from Catalog management screens (A07) or from W20 report by clicking a catalog code.

**Page title:** "Lịch sử xuất nhập · A.03.04.01.001"

**Item header card (full width, Navy left border 4px):**
- "Router Cisco 2960X"
- "Mã mở rộng: A.03.04.01.001 · Mã chuẩn: A.03.04.01 · Loại: 🔄 Thường xuyên"

**Summary stats row (4 cards):**
- "Tổng đã nhập: 320 thiết bị" (Emerald)
- "Tổng đã xuất: 70 thiết bị" (Orange)
- "Tồn kho hiện tại: 250 thiết bị" (Navy bold)
- "Giá trị tồn hiện tại: 1.375 tỷ VNĐ" (Navy)

**Price history section (collapsible, default collapsed):**
- Header: "💰 Lịch sử giá [▼ Xem]" — clicking expands
- When expanded shows table:
  - Columns: Thời gian hiệu lực | Đơn giá | Ghi chú | Người cập nhật
  - Row 1: 01/01/2026 → nay | 5,500,000 VNĐ | Cập nhật theo QĐ số 12/2025 | Admin Kho
  - Row 2: 01/06/2025 → 31/12/2025 | 4,800,000 VNĐ | Giá nhập ban đầu | Admin Kho
  - "Giá hiện tại" row has Emerald left border
  - Historical rows are gray/muted

**Transaction history section:**
- Filter bar: [Tất cả] [📥 Nhập kho] [📤 Xuất kho] | Date range: [01/01/2026] → [28/04/2026]
- Table columns: Ngày | Loại | Số lượng | Đơn vị / Nguồn | Số phiếu | Giá tại thời điểm | Giá trị | Liên kết
- Rows (newest first):
  - 28/04/2026 | 📥 Nhập kho | +50 | NCC Viettel | NK-20260428-003 | 5,500,000 | 275,000,000 | [Xem phiếu]
  - 15/04/2026 | 📤 Xuất kho | -5 | Phòng IT | XK-20260415-007 | 5,500,000 | 27,500,000 | [Xem phiếu]
  - 20/03/2026 | 📥 Nhập kho | +100 | NCC Viettel | NK-20260320-001 | 5,500,000 | 550,000,000 | [Xem phiếu]
  - 15/06/2025 | 📥 Nhập kho | +177 | NCC ABC Corp | NK-20250615-002 | 4,800,000 | 849,600,000 | [Xem phiếu]
- Positive qty rows: Emerald +50 text
- Negative qty rows: Red -5 text
- Footnote: "* Giá tại thời điểm = giá có hiệu lực khi giao dịch xảy ra (RULE_28)"

**Action bar:** "📥 Xuất Excel" + "📄 Xuất PDF"

---

Show Screen 1 as a panel overlaid on top of W08 (shelf grid). Show Screens 2, 3, 4 as standalone full-page views. Connect them: in W20 clicking a catalog code row opens W22. In W21 clicking a zone row opens W08b panel.
