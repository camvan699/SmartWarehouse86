Design a 5-screen mobile flow for the PDA Import Support process (Nhập kho — PDA phase) in a Smart Warehouse app.

> ⚠️ **WORKFLOW NOTE (updated 2026-05-04):** PDA no longer creates receipts. Receipts are created on PC Web (W14). PDA only handles the physical scanning phase: viewing open receipts, scanning QR/serial for each item, assigning locations, and marking as done.

## Design rules
- Platform: PDA mobile app, 5–6 inch screen
- Colors: Navy #1E3A8A (primary), Emerald #10B981 (success), Orange #EA580C (warning)
- Font: Inter, tap targets min 56px height
- Each screen has: Navy header bar with back arrow + title + step indicator, white content area, sticky action button at bottom

---

## Screen 1 — Danh sách phiếu nhập OPEN (P03)

**Header:** \"← Nhập kho\" | badge \"3 phiếu đang chờ\"

**Content:**
- Section label (uppercase gray): \"PHIẾU NHẬP CẦN XỬ LÝ\"
- Info banner (light blue): \"📋 Phiếu được tạo từ PC — Bạn chỉ cần quét hàng vật lý\"
- Receipt card list, each card:
  - Receipt number: \"NK-20260504-003\" (bold)
  - Source: \"Nguồn: Tổng cục CNTT\"
  - Progress bar: \"Đã quét 0/5 hạng mục\" with gray progress bar
  - Status chip: Orange \"OPEN\"
  - Tap anywhere on card to open

**Bottom:** No button (list interaction only)

---

## Screen 2 — Chi tiết phiếu nhập (PDA) (P04)

**Header:** \"← NK-20260504-003\" | subtitle \"5 hạng mục\"

**Content:**
- Info row: \"Nguồn: Tổng cục CNTT · 28/04/2026\"
- Divider
- Section \"DANH SÁCH HẠNG MỤC\"
  - Item row 1: \"Router Cisco 2960X · Cần: 3\" | progress chip: \"Đã quét: 0/3\" | Orange dot
  - Item row 2: \"Cáp quang LC-LC · Cần: 10\" | \"Đã quét: 0/10\" | Orange dot
  - Item row 3 (done example): \"Switch HP 1910 · Cần: 2\" | Emerald chip \"✅ Đủ 2/2\"
- Tap an item row → go to Screen 3 (scan for that item)

**Bottom sticky button:** Navy \"BẮT ĐẦU QUÉT\" (or next incomplete item auto-selected)

---

## Screen 3 — Quét QR xác nhận item (P05)

**Header:** \"← Quét hàng\" | \"Router Cisco 2960X · 0/3 đã quét\"

**Top section (navy background, 40% screen height):**
- Camera viewfinder rectangle with animated corner brackets (white)
- Text below: \"Quét QR để xác nhận item vật lý\"
- Small \"💡 Hoặc nhập serial thủ công\" text link

**Bottom section (white card sliding up):**
- After successful scan, show result card:
  - Green checkmark icon (Emerald)
  - Device name: \"Router Cisco 2960X\" (bold 18px)
  - Chip: \"✅ Khớp phiếu nhập\"
  - Serial: \"SN: FCW2350L0VG\"
  - Counter update: \"Đã quét: 1/3\"
- Two buttons: \"Quét item tiếp\" (outline) | \"Chọn vị trí →\" (navy filled)

**Floating button bottom-left:** \"+ Tạo QR mới\" (orange, for devices without QR — sub-flow same as before)

---

## Screen 4 — Chọn vị trí nhập (P06)

**Header:** \"← Chọn vị trí\" | item name \"Router Cisco 2960X · item 1\" as subtitle

**Content:**
- Emerald banner at top: \"💡 Gợi ý: Khu A · Dãy 2 · Kệ 3 · Tầng 1 (còn trống)\"
- Section \"CHỌN VỊ TRÍ ĐẶT HÀNG\"
- 4 cascading selector rows, each full-width, with chevron:
  - \"Khu:\" → dropdown [Khu A ✓] [Khu B] [Khu C]
  - \"Dãy:\" → [Dãy 1] [Dãy 2 ✓] [Dãy 3]
  - \"Kệ:\" → [Kệ 1] [Kệ 2] [Kệ 3 ✓]
  - \"Tầng:\" → [Tầng 1 ✓] [Tầng 2] [Tầng 3]
- Selected location summary card (Emerald left border): \"Khu A · Dãy 2 · Kệ 3 · Tầng 1 · Sức chứa: còn 4 chỗ\"

**Bottom button:** Navy \"XÁC NHẬN VỊ TRÍ → TIẾP TỤC QUÉT\"

---

## Screen 5 — Báo hoàn tất quét (P07)

**Header:** \"← Tổng kết\" | receipt number \"NK-20260504-003\"

**Content:**
- Info row: \"Nguồn: Tổng cục CNTT · 04/05/2026\"
- Divider
- Section \"KẾT QUẢ QUÉT\"
  - Item card 1: \"Router Cisco 2960X · Quét: 3/3 · Khu A/Dãy 2/Kệ 3/Tầng 1\" | Emerald ✅
  - Item card 2: \"Cáp quang LC-LC · Quét: 10/10 · Khu B/Dãy 1/Kệ 1/Tầng 2\" | Emerald ✅
- Divider
- Total row: \"Tổng: 2 hạng mục · 13 thiết bị đã quét\"
- Info banner (light blue): \"📋 Bước tiếp theo: Mở PC Web để review và hoàn tất phiếu nhập\"

**Bottom button:** Navy full-width \"BÁO XONG — CHỜ PC DUYỆT ✓\" (56px, sends SCAN_DONE status)

After tapping: Show confirmation overlay: \"✅ Đã gửi thông báo cho PC · Vui lòng chờ Manager review và submit\"
