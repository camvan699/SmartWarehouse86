Design a 5-screen flow for the Warehouse Seeding process (Khởi tạo tồn kho) in a Smart Warehouse system. This flow spans both PC Web (2 screens) and PDA mobile (3 screens).

> ⚠️ **WORKFLOW NOTE:** This is NOT a regular import flow. This flow is used to digitize existing physical assets that are already in the warehouse but not yet in the database. There is no supplier, no receipt document — this is initial data seeding. The 3-phase workflow: PC uploads Excel → Print QR labels → PDA physically assigns each item to a shelf location.

## Design rules
- PC screens: Web browser, desktop 1440px, same sidebar layout as Dashboard (Navy #1E3A8A sidebar, 240px)
- PDA screens: Mobile 5–6 inch, tap targets min 56px
- Colors: Navy #1E3A8A (primary), Emerald #10B981 (success/ACTIVE), Orange #EA580C (pending/warning), Red #DC2626 (error)
- Font: Inter
- Key UX: Progress tracking is critical — staff need to know how many items still need location assignment

---

## SCREEN 1 (Web) — W23: Import Excel — Khởi tạo tồn kho

**Page title:** "Khởi tạo tồn kho · Import danh sách thiết bị"

**Left sidebar:** Same as Dashboard. "⚙️ Cài đặt" or "📦 Tồn kho" active depending on nav.

**Main content — 3-step wizard layout:**

**Step indicator at top:** [① Upload] — [② Xem trước] — [③ Xác nhận] with step 1 active (navy circle + navy connector line)

**STEP 1 active — Upload zone (centered card, 400px wide, 220px height):**
- Large dashed border (gray, 2px, rounded 16px)
- Center: cloud upload icon (48px, navy) + "Kéo thả file Excel vào đây" (18px navy bold) + "hoặc" (gray) + "[Chọn file từ máy tính]" (navy link button)
- Below: gray small text "Hỗ trợ: .xlsx, .xls · Dung lượng tối đa: 10MB"

**Below upload zone — Template download:**
- Info card (light blue left border): "📥 Tải file template mẫu để nhập đúng định dạng" + "[Tải Template]" navy outline button
- Column guide (collapsible): "Bắt buộc: catalog_code | item_name | quantity · Tuỳ chọn: serial_number | unit_price | notes"

**STEP 2 — Preview & Validate (show as completed/transition state):**
After file upload, show validation table:
- Green header bar: "✅ Xử lý thành công · 8/10 dòng hợp lệ"
- Data table with columns: # | Mã catalog | Tên thiết bị | SL | Đơn giá | Trạng thái
  - Valid rows: white background, "✅ Hợp lệ" green chip in status column
  - Error rows: light red background (#FEF2F2), "❌ Sai mã catalog" red chip
- Below table: summary chips "✅ Hợp lệ: 8" (emerald) + "❌ Lỗi: 2" (red)
- Two action buttons: "[Sửa file & Upload lại]" (gray outline) + "[Bỏ qua dòng lỗi · Tiếp tục →]" (navy filled)

**STEP 3 — Xác nhận:**
- Confirmation card (Emerald light background):
  - "Sẽ tạo 8 items với trạng thái PENDING_QR"
  - "Hệ thống sẽ tự động sinh QR code cho từng item"
  - "Sheet QR sẽ sẵn sàng để in ngay sau khi xác nhận"
- Two buttons: "[❌ Hủy]" (red outline) + "[✅ Xác nhận Import →]" (navy filled, 48px height)

---

## SCREEN 2 (Web) — W24: Danh sách PENDING_QR & In QR

**Page title:** "Khởi tạo tồn kho · Quản lý PENDING_QR"

**Top summary bar (4 stat cards, horizontal):**
- Card 1: "⏳ PENDING_QR" — "2" in orange large number — "Chưa gán vị trí"
- Card 2: "✅ ACTIVE hôm nay" — "6" emerald — "Đã gán xong"
- Card 3: "📦 Tổng batch này" — "8" navy
- Card 4: "📈 Tiến độ" — horizontal mini progress bar "████████░░ 75%"

**Filter bar:**
- Dropdown: "[Tất cả batch ▼]" + "[Tất cả trạng thái ▼]" + search input "[🔍 Tìm theo tên, mã...]"
- Right: "[🖨️ In QR đã chọn]" (orange) + "[📄 In toàn batch]" (navy outline) buttons

**Batch section header:**
- "📦 Batch #001 — Import 04/05/2026 09:00 — 8 items"
- Progress bar (thin, 6px): ████████░░ "75% · 6/8 đã gán vị trí" — orange text

**Data table:**
Columns: ☐ | QR Preview | Tên thiết bị | Mã catalog | Serial | Trạng thái | Hành động

Rows:
- Row 1 (ACTIVE): ☑ | [small QR image 32px] | "Router Cisco 2960X" | A.03.04.01.001 | FCW001 | "✅ ACTIVE" (emerald chip) | "Xem →"
- Row 2 (ACTIVE): similar
- Row 3 (PENDING): ☐ | [small QR image] | "Switch HP 24P" | A.03.04.02.001 | — | "⏳ PENDING_QR" (orange chip) | "In QR"
- Row 4 (PENDING): similar, orange row background highlight

**Footer:** "[+ Import batch mới]" navy button | "[Lịch sử import ↗]" gray link

---

## SCREEN 3 (PDA) — P21: Danh sách PENDING_QR (PDA)

**Header:** Orange bar (#EA580C) "🏷️ Gán vị trí" | white text | back arrow "←"

**Sub-header bar (white, border-bottom):**
- "Còn 2 thiết bị chờ gán vị trí" (orange bold)
- Batch filter pill: "[Batch 001 ✓]" (selected, orange bg) "[Tất cả]"

**Content — Item card list:**
Each item card (white, rounded 12px, 80px height, orange left border):
- Left: "⏳" icon (24px orange)
- Main: item name bold "Switch HP ProCurve 24P" (16px) + catalog code "A.03.04.02.001" (12px gray)
- Right: "[Bắt đầu quét →]" orange outline button (44px height)

Show 2 PENDING cards then:
- Divider line "— Đã gán hôm nay —"
- 2 ACTIVE cards (emerald left border, "✅" icon, grayed out text) below

**Bottom counter bar (white, border-top):**
- "✅ Đã gán hôm nay: 6 thiết bị" (emerald text, centered)

---

## SCREEN 4 (PDA) — P22: Quét QR — Gán vị trí

Design TWO states of this screen:

**Header:** Navy "← Gán vị trí · Quét QR" | "Switch HP 24P" subtitle

**STATE A — Scanning (default):**

Top 50% — camera zone (dark #0F172A background):
- Large camera viewfinder with animated white corner brackets
- White text below: "Quét QR trên thiết bị vật lý"
- Small link: "✏️ Nhập thủ công" (white, 12px)

Bottom 50% — white card:
- Gray text centered: "Đưa mã QR vào khung để nhận dạng..."
- Divider
- Item being processed: "Đang chờ quét cho: Switch HP ProCurve 24P" (navy, 14px)

**STATE B — QR Recognized (show as primary detailed state):**

Full white card slides up (80% screen height), covering camera:
- "✅ QR nhận dạng được" (emerald, 14px)
- Item name: "Switch HP ProCurve 24P" (navy bold 20px)
- "Mã: A.03.04.02.001" (gray 13px)
- "Serial: SW-2024-003" (monospace 13px, orange bg chip)
- Divider
- "Chọn vị trí đặt thiết bị này:" (bold 15px)
- 4 cascade selector rows (each 52px, chevron right, border-bottom):
  - "Khu:" → "[Khu A ▼]"
  - "Dãy:" → "[Dãy 2 ▼]"
  - "Kệ:" → "[Kệ 3 ▼]"
  - "Tầng:" → "[Tầng 1 ▼]"
- Location summary card (emerald left-border): "Khu A · Dãy 2 · Kệ 3 · Tầng 1 · Còn 4 chỗ trống"
- Bottom: Two buttons "[❌ Hủy]" (gray outline) "[✅ Xác nhận gán vị trí]" (emerald filled, 56px)

---

## SCREEN 5 (PDA) — P23: Xác nhận & hoàn tất gán vị trí

**Header:** Navy "← Gán vị trí" | back arrow

**Success confirmation card (full-width, center of screen):**
- Giant "✅" icon (72px, emerald, with circular emerald-100 background)
- "Gán vị trí thành công!" (20px navy bold, center)
- Item details card (light emerald bg, rounded 12px, padding 16px):
  - "Switch HP ProCurve 24P" (bold 16px)
  - Row: "📍 Khu A · Dãy 2 · Kệ 3 · Tầng 1"
  - Row: "🏷️ Serial: SW-2024-003"
  - Row: "✅ Trạng thái: ACTIVE" (emerald bold)

**Progress tracker (below card):**
- Mini progress bar: ████████░░ "7/8 thiết bị đã gán" (orange text)
- "Còn lại: 1 thiết bị" (gray 13px)

**Bottom two buttons (full-width stacked):**
- "[📱 Quét thiết bị tiếp theo]" — Orange filled, 56px height
- "[📋 Xem danh sách]" — Gray outline, 48px height

Show the success state. The progress bar shows 7/8 complete (87%).
