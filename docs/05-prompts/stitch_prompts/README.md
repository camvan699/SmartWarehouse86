# 📐 Stitch Prompts — Smart Warehouse UI Flows

> **Mục đích:** Tập hợp các prompt dùng cho Google Stitch để tạo UI mockup từng luồng.  
> **Cách dùng:** Mở Google Stitch → New Project → Paste toàn bộ nội dung trong từng file `PROMPT_XX_*.md` vào ô prompt.

---

## Design System chung (áp dụng cho TẤT CẢ prompts)

```
Color Palette:
- Primary:   Navy    #1E3A8A
- Warning:   Orange  #EA580C  
- Success:   Emerald #10B981
- Danger:    Red     #DC2626
- Background: #F8FAFC (light) / #0F172A (dark surfaces)
- Surface:    White / #1E293B
- Text:       #1E293B / #F1F5F9

Typography: Inter (Google Font)
Style: Industrial clean, high-contrast, mobile-first on PDA

Icons: Use Unicode emoji as placeholder (🔍📦📥📤📊)
```

---

## Danh sách file prompt

| File | Luồng | Số màn hình |
|---|---|---|
| `PROMPT_01_design_system_global.md` | Design system + Login chung | 2 |
| `PROMPT_02_PDA_home_navigation.md` | PDA Home — Thủ kho (6 nút, bổ sung Gán vị trí) | 1 |
| `PROMPT_03_PDA_import_flow.md` | Luồng Nhập kho (PDA scan phase) | 5 màn |
| `PROMPT_04_PDA_export_flow.md` | Luồng Xuất kho (PDA scan phase) | 5 màn |
| `PROMPT_05_PDA_inventory_flow.md` | Luồng Kiểm kê (PDA offline) | 5 màn |
| `PROMPT_06_web_dashboard_clevel_full_flow.md` | Dashboard C-level (Web) — 10 màn hình kết nối | 10 màn |
| `PROMPT_07_web_admin_screens.md` | Admin — Cấu trúc kho + RBAC + Catalog | 3 màn |
| **`PROMPT_08_location_detail_and_reports.md`** | **W08b Chi tiết vị trí + W20 BC Giá trị + W21 BC Vị trí + W22 Lịch sử mã hàng** | **4 màn** |
| **`PROMPT_09_seeding_flow.md`** | **Luồng Khởi tạo tồn kho: W23 Import Excel + W24 PENDING_QR + P21 Danh sách + P22 Quét QR + P23 Xác nhận** | **5 màn** |

> **Tổng: 40 màn hình** được phủ bởi Stitch Prompts (trong tổng 50 màn hình của hệ thống)

---

*Folder: `SST_documents/stitch_prompts/`*  
*Tham chiếu từ: S4a_user_journey_screenlist.md + S4b_wireframe_validation_rules.md*  
*Cập nhật: 2026-05-04 — Thêm PROMPT_08 (báo cáo) + PROMPT_09 (Warehouse Seeding); cập nhật PROMPT_02 (6 nút PDA Home)*

