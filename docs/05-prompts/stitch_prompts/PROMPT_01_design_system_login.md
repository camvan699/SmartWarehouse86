Create a mobile app design system and login screen for a Smart Warehouse Management System used in a Vietnamese government IT equipment warehouse.

## Global Design System

**App name:** Smart Warehouse (Kho Thông Minh)  
**Platform:** Mobile app (PDA handheld device), screen size 5–6 inch, used in warehouse environment — bright lighting, gloves sometimes worn.

**Color palette:**
- Primary (Navy): #1E3A8A — headers, primary buttons, active states
- Warning (Orange): #EA580C — caution alerts, pending states
- Success (Emerald): #10B981 — confirmed, safe, OK states
- Danger (Red): #DC2626 — errors, critical alerts, mismatches
- Background: #F8FAFC (light gray-white)
- Card surface: #FFFFFF
- Text primary: #1E293B
- Text secondary: #64748B

**Typography:** Inter font family
- Page title: 20px Bold
- Section label: 14px Semibold uppercase
- Body: 16px Regular
- Button text: 18px Semibold

**Component rules:**
- All tap targets minimum 56px height (warehouse gloves)
- Corner radius: 12px on cards, 8px on buttons
- Heavy drop shadows on action cards
- Bottom navigation bar with 4 icons

---

## Screen 1 — Login Screen (PDA)

Design a clean login screen for the PDA app.

Layout (top to bottom):
- Top 30%: Navy (#1E3A8A) background with white warehouse icon (🏭) centered, app name "Smart Warehouse" in white 22px bold, subtitle "Hệ thống quản lý kho thông minh" in light blue 14px
- Middle 40%: White card with rounded corners (16px) containing:
  - Input field: "Tên đăng nhập" with person icon on left, navy border on focus
  - Input field: "Mật khẩu" with lock icon, show/hide password toggle
  - Large navy button "ĐĂNG NHẬP" full width, 56px height, white bold text
- Bottom 30%: Light gray background, small text "Phiên bản 1.0 — Nội bộ LAN"
- No social login, no "forgot password" (internal system)

State to show: Empty form, ready to type.
