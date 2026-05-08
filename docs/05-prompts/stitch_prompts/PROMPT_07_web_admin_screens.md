Design 3 Admin screens for a Smart Warehouse web application. These screens are used by the system administrator to set up and maintain the warehouse configuration.

## Design rules
- Platform: Web browser, desktop 1440px, same sidebar layout as Dashboard
- Colors: Navy #1E3A8A, Emerald #10B981, Orange #EA580C
- Font: Inter
- Style: Clean admin panel, structured forms, tree/table-heavy
- Left sidebar same as dashboard but "⚙️ Cài đặt" is active nav item

---

## SCREEN 1 — Quản lý cấu trúc kho (Warehouse Structure Admin)

**Page title:** "Cấu trúc kho · Khu / Dãy / Kệ / Tầng"

**Top action bar:**
- Left: summary chips: "2 Khu · 5 Dãy · 30 Kệ · 150 Tầng · 73% đã sử dụng"
- Right: "+ Thêm Khu" navy button

**Main content — full-width expandable tree table:**

Column headers: Vị trí | Diện tích (m²) | Số tầng | Thiết bị lưu | % lấp đầy | Trạng thái | Hành động

Tree rows (expand/collapse with ▶▼ toggle):
```
▼ Khu A  |  80m²   |  —   |  1.250  |  65%  | 🟡 Đang dùng  | [+ Thêm dãy] [✏️] [🗑️ disabled]
  ▼ Dãy A1  |  —  |  —  |  450  |  75%  | 🟡  | [+ Thêm kệ] [✏️] [🗑️ disabled]
    ▼ Kệ A1-01  |  —  |  6  |  4  |  67%  | 🟡  | [+ Thêm tầng] [✏️] [🗑️ disabled]
        Tầng 1  |  —  |  —  |  1  |  100%  | 🔴 Đầy  | [✏️] [🗑️ disabled - có hàng]
        Tầng 2  |  —  |  —  |  1  |  100%  | 🔴 Đầy  | [✏️] [🗑️ disabled]
        Tầng 5  |  —  |  —  |  0  |  0%  | 🟢 Trống  | [✏️] [🗑️ enabled]
        Tầng 6  |  —  |  —  |  0  |  0%  | 🟢 Trống  | [✏️] [🗑️ enabled]
    ▷ Kệ A1-02  ...
  ▷ Dãy A2  ...
▷ Khu B  |  120m²  |  —  |  2.200  |  78%  | ...
```

**Delete button rules (shown inline):**
- 🗑️ grayed out with tooltip "Không thể xóa — đang có thiết bị" when any child has items
- 🗑️ red when empty (can delete)
- Confirm modal before delete: "Bạn có chắc muốn xóa Tầng 6? Hành động này không thể hoàn tác."

**Add/Edit modal (slides in from right, 480px panel):**
- "Thêm Kệ mới vào Dãy A1"
- Input: "Tên kệ" (auto-suggest A1-03)
- Number: "Số tầng" stepper [−] 6 [+]
- Number: "Sức chứa mỗi tầng" [−] 1 [+]
- Button: "LƯU" navy | "Hủy" outline

---

## SCREEN 2 — Quản lý người dùng & Phân quyền RBAC

**Page title:** "Người dùng & Phân quyền"

**Top bar:**
- Left: "4 người dùng đang hoạt động"
- Right: "+ Thêm người dùng" navy button

**Role legend (4 pills row):**
- 🟦 Admin · 🟩 Thủ kho · 🟨 Manager · 🟫 Viewer

**Users table:**
- Columns: Tên đăng nhập | Họ tên | Role | Trạng thái | Lần đăng nhập cuối | Hành động
- Row 1: admin.khoa | Nguyễn Văn Khoa | 🟦 Admin | 🟢 Hoạt động | 28/04 08:00 | [✏️] [🔒]
- Row 2: thukho.an | Nguyễn Văn A | 🟩 Thủ kho | 🟢 Hoạt động | 28/04 07:45 | [✏️] [🔒]
- Row 3: manager.lan | Trần Thị Lan | 🟨 Manager | 🟢 Hoạt động | 27/04 17:30 | [✏️] [🔒]
- Row 4: viewer.01 | Lê Văn Bình | 🟫 Viewer | 🔴 Bị khóa | 20/04 09:00 | [✏️] [🔓 Mở khóa]

**Permission matrix section below table:**
- Title: "Ma trận phân quyền"
- Table with features as rows, roles as columns, checkmarks:

| Chức năng          | Admin | Thủ kho | Manager | Viewer |
|--------------------|:-----:|:-------:|:-------:|:------:|
| Nhập kho           |  ✅   |   ✅    |   ❌    |   ❌   |
| Xuất kho           |  ✅   |   ✅    |   ❌    |   ❌   |
| Kiểm kê            |  ✅   |   ✅    |   ❌    |   ❌   |
| Xem dashboard      |  ✅   |   ✅    |   ✅    |   ✅   |
| Xem audit log      |  ✅   |   ❌    |   ✅    |   ❌   |
| Cấu hình hệ thống  |  ✅   |   ❌    |   ❌    |   ❌   |
| Quản lý người dùng |  ✅   |   ❌    |   ❌    |   ❌   |

---

## SCREEN 3 — Cấu hình ngưỡng cảnh báo (Alert Thresholds Config)

**Page title:** "Cấu hình ngưỡng cảnh báo"

**Section 1 — NGƯỠNG MÔI TRƯỜNG:**
Card with form layout:
- Row: 🌡️ "Nhiệt độ" | Min: [18] °C input | Max: [28] °C input | Status: "🟢 Hiện tại 24.5°C — An toàn"
- Row: 💧 "Độ ẩm" | Min: [40] % input | Max: [70] % input | Status: "🟢 Hiện tại 58% — An toàn"
- Toggle: "Gửi cảnh báo ngay khi vượt ngưỡng" — ON (Emerald toggle)

**Section 2 — NGƯỠNG TỒN KHO:**
Card:
- Info text: "Ngưỡng mặc định áp dụng cho toàn bộ danh mục. Có thể cấu hình riêng từng mặt hàng."
- Row: "Tồn tối thiểu mặc định" | [5] units input | "Cảnh báo khi tồn ≤ giá trị này"
- Row: "Tồn tối đa mặc định" | [100] units input | "Cảnh báo khi tồn ≥ giá trị này"
- Row: "Hàng tồn lâu" | [90] days input | "Cảnh báo khi hàng chưa xuất sau N ngày"
- Row: "Sắp hết hạn" | [30] days input | "Cảnh báo trước ngày hết hạn N ngày"

**Section 3 — THỜI GIAN LÀM VIỆC:**
Card:
- "Giờ làm việc: 07:00 — 18:00" (time pickers)
- "Hoạt động ngoài giờ sẽ được đánh dấu bất thường"

**Bottom action bar (sticky):**
- "Khôi phục mặc định" gray outline left
- "LƯU CẤU HÌNH" navy filled right
- Last saved info: "Cấu hình cuối lưu lúc 15:30 — 27/04/2026 bởi admin.khoa"
