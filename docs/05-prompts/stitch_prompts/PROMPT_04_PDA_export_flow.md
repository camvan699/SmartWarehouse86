Design a 5-screen mobile flow for the PDA Export Support process (Xuất kho — PDA phase) in a Smart Warehouse PDA app.

> ⚠️ **WORKFLOW NOTE (updated 2026-05-04):** PDA no longer creates export receipts. Receipts are created on PC Web (W16). PDA only handles the physical pick phase: viewing open receipts, going to suggested locations, scanning QR to confirm correct items (legal proof), recording actual quantities, and marking as done.

This is the most critical flow — Screen 3 (QR confirmation at shelf) is mandatory legal proof and cannot be skipped.

## Design rules
- Platform: PDA mobile, 5–6 inch
- Colors: Navy #1E3A8A, Emerald #10B981 (success/match), Red #DC2626 (mismatch/error), Orange #EA580C (warning)
- Font: Inter, tap targets min 56px
- Critical UX: The QR confirmation screen (Screen 3) must feel HIGH-STAKES — green vs red states must be unmistakably different

---

## Screen 1 — Danh sách phiếu xuất OPEN (P08)

**Header:** Navy bar \"← Xuất kho\" | badge \"2 phiếu đang chờ\"

**Content:**
- Section label: \"PHIẾU XUẤT CẦN THỰC HIỆN\"
- Info banner (light blue): \"📋 Phiếu được tạo từ PC — Bạn chỉ cần đến kho lấy hàng\"
- Receipt card list, each card:
  - Receipt number: \"XK-20260504-005\" (bold)
  - Receiver: \"Đơn vị nhận: Phòng Kỹ thuật — Tầng 3\"
  - Progress bar: \"Đã xác nhận 0/3 hạng mục\" with gray progress bar
  - Status chip: Orange \"OPEN\"
  - Tap anywhere on card to open

---

## Screen 2 — Chi tiết phiếu xuất + Vị trí gợi ý (P09)

**Header:** \"← XK-20260504-005\" | subtitle \"3 hạng mục cần lấy\"

**Content:**
- Info row: \"Đơn vị nhận: Phòng KT · 04/05/2026\"
- Warning note (orange, small): \"⚠️ Không thể thêm hoặc xóa hạng mục trên PDA\"
- Divider
- Section \"DANH SÁCH HẠNG MỤC + VỊ TRÍ\"
  - Item row 1: \"Router Cisco 2960X · Cần: 2\" | location badge \"📍 KHU A · DÃY 3 · KỆ 2 · T1\" | Orange dot \"Chưa xong\"
  - Item row 2: \"Cáp quang LC-LC · Cần: 5\" | location badge \"📍 KHU B · DÃY 1 · KỆ 1 · T2\" | Orange dot
  - Item row 3 (done): \"Switch HP 1910 · Cần: 1\" | Emerald chip \"✅ Xác nhận xong\"
- Tap a row → go to Screen 3 (QR confirmation at that location)

**Bottom sticky button:** Navy \"ĐI LẤY HÀNG → QUÉT QR XÁC NHẬN\"

---

## Screen 3 — XÁC NHẬN QR TẠI VỊ TRÍ (P10 — THE MOST CRITICAL SCREEN)

Design TWO states of this screen showing SUCCESS and MISMATCH:

**Header:** \"Xác nhận lấy hàng\" | location badge \"Khu A · Dãy 3 · Kệ 2 · Tầng 1\"

**Top instruction card (navy background):**
- \"📦 Cần lấy: Router Cisco 2960X\"
- \"Số lượng yêu cầu: 2 chiếc\"
- \"Đến đúng vị trí và quét mã QR trên thiết bị\"

**Camera viewfinder (large, center):**
- Dark background, white corner bracket animations
- Text: \"Đưa QR code vào khung\"

**STATE A — SUCCESS (show as primary):**
Full-screen Emerald (#10B981) overlay slides up:
- Giant ✅ icon (80px, white)
- \"ĐÚNG THIẾT BỊ\" in white bold 24px
- \"Router Cisco 2960X\" white 18px
- \"Serial: FCW2350L0VG\" white 14px monospace
- Divider — go to Screen 4 (record qty)

**STATE B — MISMATCH (show as secondary smaller preview):**
Full-screen Red (#DC2626) overlay:
- Giant ❌ icon
- \"SAI THIẾT BỊ!\" white bold 24px
- \"Bạn vừa quét: Switch HP 1910\"
- \"Cần lấy: Router Cisco 2960X\"
- Two buttons: \"QUÉT LẠI\" (white outline) | \"BÁO CÁO\" (white filled)
- Note: NO way to bypass/skip this error

---

## Screen 4 — Ghi SL thực xuất (P11)

**Header:** \"← Ghi số lượng\" | item \"Router Cisco 2960X\"

**Content:**
- Confirmed item summary card (Emerald left border):
  - \"✅ Đã xác nhận: Router Cisco 2960X\"
  - \"Serial: FCW2350L0VG\"
  - \"Vị trí: Khu A · Dãy 3 · Kệ 2 · Tầng 1\"
- Divider
- Section \"SỐ LƯỢNG THỰC XUẤT\"
  - Large number stepper: [−] **2** [+] (56px buttons)
  - Note below: \"Yêu cầu: 2 · Tối đa có thể lấy: 5\"
  - If quantity < requested: show orange info \"⚠️ Xuất một phần — PC sẽ ghi nhận chênh lệch\"

**Bottom button:** Navy \"XÁC NHẬN ĐÃ LẤY → MỤC TIẾP THEO\"

---

## Screen 5 — Báo hoàn tất quét (P12)

**Header:** \"← Tổng kết\" | \"XK-20260504-005\"

**Content:**
- Info row: \"Đơn vị nhận: Phòng KT · 04/05/2026\"
- Divider
- Section \"KẾT QUẢ XÁC NHẬN\"
  - Item card 1: \"Router Cisco 2960X · Lấy: 2/2 · ✅ QR xác nhận\" | Emerald
  - Item card 2: \"Cáp quang LC-LC · Lấy: 5/5 · ✅ QR xác nhận\" | Emerald
  - Item card 3: \"Switch HP 1910 · Lấy: 1/1 · ✅ QR xác nhận\" | Emerald
- Divider
- Total: \"Tổng: 3 hạng mục · 8 thiết bị đã xuất\"
- Info banner (light blue): \"📋 Bước tiếp theo: Mở PC Web để review và hoàn tất phiếu xuất\"

**Bottom button:** Navy full-width \"BÁO XONG — CHỜ PC DUYỆT ✓\" (64px, sends SCAN_DONE status)

After tapping: \"✅ Đã gửi thông báo cho PC · Vui lòng chờ Manager review và submit\"
