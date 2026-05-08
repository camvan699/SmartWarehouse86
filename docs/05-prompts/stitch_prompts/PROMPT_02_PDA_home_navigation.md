Design the Home screen (dashboard) for a warehouse keeper (Thủ kho) using a PDA mobile app in a Smart Warehouse system.

## Context
- User: Warehouse keeper (Thủ kho), works physically in warehouse
- Device: PDA handheld, 5–6 inch screen
- Colors: Primary Navy #1E3A8A, Success Emerald #10B981, Warning Orange #EA580C
- Font: Inter, large tap targets (min 56px)
- Workflow: PDA is support device — receipts/issues are created on PC Web. PDA handles: scanning, location assignment, inventory checks.

---

## Screen — PDA Home (Thủ kho)

**Header bar (Navy #1E3A8A background):**
- Left: white warehouse icon 🏭 + text "Kho CNTT Trung tâm"
- Right: small notification bell icon with orange badge showing "3"
- Below header: small text showing logged-in user "Nguyễn Văn A · Thủ kho" and current time "08:30 — 28/04/2026"

**Main content (white background):**

6 action cards in a 2×3 grid (2 columns, 3 rows), each card:
- Height: 110px, full rounded corners (16px)
- Heavy shadow
- Large emoji icon (48px) centered top
- Bold label text centered bottom (16px)

Card 1 (row 1, left): Navy #1E3A8A background, white text
- Icon: 📥
- Label: "NHẬP KHO"
- Subtitle: "Quét hàng vào phiếu" (gray-300, 11px)

Card 2 (row 1, right): Navy #1E3A8A background, white text
- Icon: 📤
- Label: "XUẤT KHO"
- Subtitle: "Xác nhận lấy hàng"

Card 3 (row 2, left): white background, navy text, navy border
- Icon: 🔍
- Label: "TÌM KIẾM"
- Subtitle: "Tra cứu thiết bị"

Card 4 (row 2, right): white background, navy text, navy border
- Icon: 📊
- Label: "KIỂM KÊ"
- Subtitle: "Đối chiếu tồn kho"

Card 5 (row 3, left): Orange #EA580C background, white text
- Icon: 🏷️
- Label: "GÁN VỊ TRÍ"
- Subtitle: "Khởi tạo tồn kho"
- Small badge top-right: "3 chờ" (white chip, 10px) — shows count of PENDING_QR items

Card 6 (row 3, right): white background, navy text, navy border
- Icon: 👤
- Label: "TÀI KHOẢN"
- Subtitle: "Đổi ca / đăng xuất"

**Alert banner at bottom (above bottom nav):**
- Orange background (#EA580C), white text
- Text: "⚠️ 3 mặt hàng tồn dưới ngưỡng an toàn"
- Right side: "Xem →" tap link in white underline

**Bottom navigation bar (white, top border):**
- 4 tabs: Home (active, navy), Phiếu, Tìm kiếm, Tài khoản
- Active tab has navy underline indicator

Show the screen in its normal state with the orange alert banner visible. The "GÁN VỊ TRÍ" card should show a "3 chờ" badge because there are 3 PENDING_QR items waiting to be assigned.
