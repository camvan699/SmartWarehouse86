Design a 5-screen mobile flow for the Inventory Check process (Kiểm kê) in a Smart Warehouse PDA app. This flow works fully OFFLINE — no internet required.

## Design rules
- Platform: PDA mobile, 5–6 inch, offline-first
- Colors: Navy #1E3A8A, Emerald #10B981, Orange #EA580C, Red #DC2626
- Font: Inter, tap targets min 56px
- Key UX: Warehouse keeper walks the entire warehouse scanning items — UI must be clear at a glance, high contrast, progress always visible

---

## Screen 1 — Tạo phiên kiểm kê (Start Inventory Session)

**Header:** Navy bar "Kiểm kê kho" | offline badge "📶 Offline · Sẽ đồng bộ sau"

**Content:**
- Large section title: "Chọn phạm vi kiểm kê" (20px bold)
- 3 option cards (radio style, tap to select), each 72px height, rounded 12px, navy border when selected:
  - Option A: "🏭 Toàn bộ kho" — subtitle "5.000 thiết bị · ~3–4 giờ" — orange warning chip "Phạm vi lớn"
  - Option B: "📦 Theo khu" → shows sub-picker: [Khu A] [Khu B] [Khu C] as pills
  - Option C: "🔖 Theo chủng loại" → shows category dropdown

- Info card (light blue border): "📌 Hệ thống sẽ snapshot tồn kho ngay lúc bắt đầu. Kết quả đối chiếu dựa trên snapshot này."

- Divider
- "Người thực hiện: Nguyễn Văn A" (auto-filled, gray)
- "Ngày: 28/04/2026 · 09:00" (auto)

**Bottom button:** Navy full-width "BẮT ĐẦU KIỂM KÊ" 64px height

---

## Screen 2 — Quét QR kiểm kê (Scan Items)

**Header:** "Kiểm kê · Khu A" | progress chip "47 / 120" in navy

**Top 45% — Camera zone (dark background):**
- Camera viewfinder with animated white corner brackets
- Large progress bar below viewfinder: "████████░░░░░  39% · 47/120 thiết bị"
- 3 live counters in a row (pill chips):
  - "✅ 45" on Emerald background
  - "⚠️ 2" on Orange background  
  - "❓ 73" on gray background

**Bottom 55% — white card area:**
- Last scanned item (slides up from bottom each scan):
  - Item name: "Switch HP 1910-24G" bold
  - Status: "✅ Khớp — SL DB: 3 · SL thực: 3" in Emerald
  - Timestamp: "09:14:32"
- Previous item (faded, smaller): "Router Cisco 2960X — ✅ Khớp"

**Floating bottom bar:**
- Left: "⏸ Dừng & lưu nháp" (gray outline button)
- Right: "Xem chênh lệch (2)" (orange badge button)

---

## Screen 3 — Phát hiện chênh lệch (Mismatch Detected — interruption screen)

This screen pops up when a scanned item doesn't match DB records.

**Full-screen orange overlay (not blocking, dismissible):**

**Header section (orange #EA580C):**
- "⚠️ PHÁT HIỆN CHÊNH LỆCH" white bold 22px
- Subtitle: "Thiết bị vừa quét không khớp số liệu"

**Detail card (white on orange background):**
- Row: "Tên thiết bị: Switch HP 1910-24G"
- Row: "Vị trí: Khu A · Dãy 2 · Kệ 1 · Tầng 3"
- Divider
- Two column comparison:
  - Left column (navy): "Theo DB" / "3 chiếc"
  - Right column (orange): "Thực tế" / "2 chiếc"
  - Difference row: "Chênh lệch: −1 chiếc"

**Action area:**
- Input field: "Ghi chú nguyên nhân (bắt buộc)" — keyboard shows
- Placeholder: "VD: 1 chiếc đang sửa chữa tại..."
- Two buttons:
  - "Quét lại" — white outline (to re-verify)
  - "GHI NHẬN & TIẾP TỤC" — navy filled

---

## Screen 4 — Tiến độ kiểm kê realtime (Progress Overview)

**Header:** "← Tiến độ kiểm kê" | "Khu A · 28/04/2026"

**Large progress circle (center top, 120px diameter):**
- Circular progress: 78% filled in Emerald
- Center text: "78%" bold 24px
- Below circle: "94/120 thiết bị"

**3 stat cards in a row:**
- Card 1 (Emerald bg): "✅ Khớp" / "91"
- Card 2 (Orange bg): "⚠️ Chênh lệch" / "3"
- Card 3 (gray bg): "❓ Chưa quét" / "26"

**Section: "CHÊNH LỆCH PHÁT HIỆN (3)"**
Each chênh lệch row (tap to see detail):
- Row 1: "Switch HP 1910" · "DB:3 → Thực:2" · "−1" red chip · "Đã ghi chú ✓"
- Row 2: "Cáp quang LC-LC" · "DB:0 → Thực:5" · "+5" orange chip · "Chưa ghi chú ⚠️"
- Row 3: "RAM DDR4 8GB" · "DB:10 → Thực:10" · note: "Vị trí sai — cần cập nhật"

**Bottom buttons:**
- "Tiếp tục quét" — navy outline, left
- "Xem thiết bị chưa quét" — gray outline, right

---

## Screen 5 — Đóng phiên & Biên bản (Close Session & Report)

**Header:** "Đóng phiên kiểm kê" | date

**Summary card (navy background, white text, rounded 16px):**
- "📊 KẾT QUẢ KIỂM KÊ · Khu A"
- Grid 2×2:
  - "Tổng quét: 120/120" — ✅
  - "Khớp hoàn toàn: 115"
  - "Chênh lệch: 5 mục"
  - "Thời gian: 2h 34ph"

**Section: "5 CHÊNH LỆCH CẦN XỬ LÝ"**
- List of 5 items, each with: name | DB vs Actual | note status chip
- Items with missing note have orange "Chưa ghi chú" chip — tap to add

**Warning text:** "⚠️ Tất cả chênh lệch phải có ghi chú trước khi đóng phiên"

**Bottom button states:**
- DISABLED (gray) when any mismatch has no note: "ĐÓNG PHIÊN (còn 1 chưa ghi chú)"
- ENABLED (navy) when all noted: "ĐÓNG PHIÊN VÀ XUẤT BIÊN BẢN ✓"

**After closing — success screen:**
- Emerald full screen overlay
- ✅ "Kiểm kê hoàn tất!"
- "Biên bản BK-20260428-001 đã lưu"
- "📶 Sẽ đồng bộ khi có kết nối LAN"
- Button: "📄 Xem biên bản" | "🏠 Về trang chủ"
