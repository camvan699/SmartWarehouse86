# S6 — Reverse Engineering & Logic Validation

> **Sprint:** 6 — Double Check All Logic  
> **Phương pháp:** Reverse Engineering → Forward Simulation (IPO)  
> **Ngày tạo:** 2026-05-02 | **Trạng thái:** ✅ Đã hoàn thành — Đóng khóa  
> **Input từ:** S2.5 + S3 + S4a + S4b + S5 (toàn bộ Sprint 1–5)

---

## PHƯƠNG PHÁP LUẬN

```
BƯỚC 1 — REVERSE (Đảo ngược):
  Outcome (Lợi ích tổ chức)
    ↑ ngược lên
  Output (Bằng chứng / Artifact sinh ra)
    ↑ ngược lên
  Activities / Process (Thao tác của từng Role)
    ↑ ngược lên
  Input (Dữ liệu bắt buộc thu thập)

BƯỚC 2 — FORWARD (Mô phỏng xuôi):
  Đóng vai từng nhân sự → chạy lại Input → Process → Output
  Output của role này = Input của role tiếp theo
```

---

## 1. LUỒNG NHẬP KHO — REVERSE ENGINEERING

### Bước 1: Reverse (Từ Outcome ngược về Input)

| Tầng | Nội dung |
|---|---|
| **OUTCOME** | Ban lãnh đạo biết chính xác kho đang có gì, ở đâu, bao nhiêu — không cần hỏi thủ kho |
| **OUTPUT** | Phiếu nhập PDF có chữ ký số + Tồn kho tăng đúng số lượng + Vị trí mapping trong DB + Audit log |
| **ACTIVITIES** | **PC Web:** tạo phiếu (hạng mục, SL, đơn giá) → chuyển OPEN. **PDA:** xem phiếu OPEN, quét QR serial từng item, chọn vị trí, báo SCAN_DONE. **PC Web:** review → submit. **Hệ thống:** atomic commit 4 bảng (inventory, item_locations, receipts, catalog_price_history nếu giá thay đổi) |
| **INPUT** | Nguồn hàng, QR code thiết bị, Mã catalog mở rộng hợp lệ, Vị trí (Khu/Dãy/Kệ/Tầng), Số lượng, Đơn giá (RULE_29) |


### 🔍 Reviewer Check — Nhập kho

| # | Câu hỏi Reviewer | Phát hiện | Hành động |
|---|---|---|---|
| 1 | Input bắt buộc nào có thể bị thiếu khi submit? | Catalog mã chưa có → RULE_21 chặn. Vị trí chưa chọn → validation P06 | ✅ Đã cover |
| 2 | Nếu QR máy in hỏng giữa chừng, phiếu đang DRAFT thì sao? | DRAFT có thể bỏ (DELETE) bất kỳ lúc nào | ✅ Đã cover |
| 3 | Nhập cùng lúc 2 thủ kho, 1 thiết bị vào 2 khu khác nhau? | TX-05 tạo item unique QR → chỉ 1 row item_locations | ✅ Đã cover |
| 4 | Sau khi submit, ai phê duyệt phiếu nhập? | Hiện tại: không có bước duyệt — thủ kho tự submit | ⚠️ **GAP:** Kho nhà nước thường cần Manager duyệt. Cần xác nhận nghiệp vụ |
| 5 | PDF sinh ra đồng bộ hay async? Nếu lỗi PDF, phiếu có bị rollback không? | PDF async, không trong TX | ✅ Đúng thiết kế |

> **⚠️ PHÁT HIỆN MỚI — Điểm 4:** Luồng nhập kho hiện tại **không có bước Manager duyệt** sau khi thủ kho submit. Với kho nhà nước, quy trình thường là: Thủ kho lập phiếu → Thủ trưởng ký duyệt → Mới cộng tồn. **Cần owner xác nhận:** MVP có cần bước duyệt không, hay thủ kho có quyền tự chốt?

---

## 2. LUỒNG XUẤT KHO — REVERSE ENGINEERING

### Bước 1: Reverse

| Tầng | Nội dung |
|---|---|
| **OUTCOME** | Đơn vị nhận có hàng đúng chủng loại, đúng số lượng. Kho biết chính xác đã xuất gì, cho ai, ai lấy |
| **OUTPUT** | Phiếu xuất PDF + Tồn kho giảm + item_locations xóa nếu qty=0 (RULE_22) + Audit log + Alert nếu tồn thấp |
| **ACTIVITIES** | **PC Web:** tạo phiếu xuất (đơn vị nhận, hạng mục, SL yêu cầu) → hệ thống gợi ý vị trí → chuyển OPEN. **PDA:** xem phiếu OPEN, xem vị trí gợi ý từng hạng mục, di chuyển đến kệ, quét QR xác nhận lấy đúng hàng (RULE_04 — bước pháp lý), ghi SL thực xuất, báo SCAN_DONE. **PC Web:** review kết quả PDA → Submit. **Hệ thống:** atomic commit TX-02 (inventory-, item_locations xóa nếu qty=0, audit_log) |
| **INPUT** | Đơn vị nhận, QR thiết bị tại vị trí (phải khớp phiếu), Số lượng thực xuất |

### Bước 2: Forward Simulation — Đóng vai Thủ kho

```
[WAREHOUSE_MANAGER - PC Web - 7:30 sáng]

1. Nhận yêu cầu xuất 2 Router Cisco cho Phòng IT
2. Mở Web (W15) → Tạo phiếu xuất → Nhập "Phòng IT" là đơn vị nhận
3. Thêm hạng mục: "Router Cisco 2960X" → SL yêu cầu: 2
4. Hệ thống gợi ý vị trí: Khu A / Dãy 2 / Kệ 1 / Tầng 3
5. Chuyển phiếu sang OPEN → issue_id = #XK-20260502-001 hiển thị trên PDA

[THU_KHO - Nguyễn Văn A - PDA - 8:00 sáng]

6. Mở PDA → Thấy phiếu #XK-20260502-001 (OPEN)
7. Chọn phiếu → Xem hạng mục: Router Cisco 2960X cần 2, vị trí gợi ý: Khu A / Dãy 2 / Kệ 1 / Tầng 3
8. Di chuyển đến Khu A - Dãy 2 - Kệ 1 - Tầng 3
9. Quét QR Router RC001 → MATCH ✅ → Ghi qty_actual = 1
10. Quét QR Router RC002 → MATCH ✅ → Ghi qty_actual = 1
11. Bấm "Đã quét xong" → phiếu chuyển SCAN_DONE → Thông báo gửi về PC

[WAREHOUSE_MANAGER - PC Web - 8:15 sáng]

12. Web cập nhật realtime: phiếu #XK-20260502-001 → SCAN_DONE
13. Review: 2 Router, serial RC001+RC002, đơn vị nhận Phòng IT → Xác nhận → Submit
14. [SYSTEM] BEGIN TX-02: inventory -2, issues SUBMITTED, audit_log INSERT, COMMIT
15. [SYSTEM] SAU COMMIT: qty RC001 = 0 → DELETE item_locations RC001
                         qty RC002 = 0 → DELETE item_locations RC002
16. Web hiển thị: Phiếu XK-20260502-001 hoàn tất. PDF đang tạo.
```

### 🔍 Reviewer Check — Xuất kho

| # | Câu hỏi Reviewer | Phát hiện | Hành động |
|---|---|---|---|
| 1 | Nếu thủ kho đến vị trí nhưng hàng không còn ở đó (ai đó đã lấy)? | Quét QR → MISMATCH → 422 RULE_04 → không thể tiếp tục, phải quét lại | ✅ Đã cover |
| 2 | Xuất một phần: cần 5 cái, kho chỉ còn 3? | RULE_02: qty_actual ≤ tồn. Có thể submit với 3 (partial) — PC review thấy chênh lệch | ✅ Đã cover |
| 3 | Sau khi hủy phiếu DRAFT, vị trí có bị ảnh hưởng không? | DELETE issues DRAFT → không chạm inventory/item_locations | ✅ Đã cover |
| 4 | RULE_22: DELETE item_locations sau commit — nếu bước này fail thì sao? | item_locations không bị xóa, hàng mới nhập vào vị trí đó sẽ bị conflict | ⚠️ **GAP T-01:** Cần retry hoặc cleanup job cho RULE_22 |
| 5 | PC submit xong rồi mới phát hiện nhầm hàng — có thể hủy không? | SUBMITTED = immutable (RULE_05). Manager void + phiếu nhập trả lại | ✅ Đúng nghiệp vụ |
| 6 | PDA không thể tự submit — nếu mạng mất sau SCAN_DONE thì sao? | Phiếu ở SCAN_DONE đến khi PC review. Không mất dữ liệu — chỉ trễ submit | ✅ Đúng thiết kế hybrid |

> **⚠️ PHÁT HIỆN MỚI — Điểm 4:** Cần bổ sung **background cleanup job** hoặc **retry mechanism** cho bước DELETE item_locations (RULE_22). Nếu server crash sau COMMIT nhưng trước khi DELETE, vị trí sẽ bị "ghost mapping" — hiển thị hàng cũ ở vị trí dù qty = 0.

---

## 3. LUỒNG KIỂM KÊ — REVERSE ENGINEERING

### Bước 1: Reverse

| Tầng | Nội dung |
|---|---|
| **OUTCOME** | Tồn kho trong DB khớp 100% với tồn kho vật lý. Chênh lệch được giải trình có hồ sơ |
| **OUTPUT** | Biên bản kiểm kê PDF + Tồn kho được điều chỉnh + Audit log ghi điều chỉnh + Discrepancy report |
| **ACTIVITIES** | TK: tạo phiên → download snapshot → offline quét QR → sync → ghi chênh lệch → đóng phiên |
| **INPUT** | Phạm vi kiểm kê (khu/chủng loại), Snapshot tồn kho tại T0, QR scanned list, Lý do chênh lệch |

### Bước 2: Forward Simulation — Đóng vai Thủ kho + Manager

```
[THU_KHO - Trần Thị B - Kiểm kê Khu A]

1. Tap "Kiểm kê" → Chọn phạm vi: Khu A → Tạo phiên
2. [SYSTEM] Snapshot: Khu A có 47 thiết bị, tổng qty = 112 units
3. PDA download snapshot → Vào chế độ OFFLINE
4. Đi từng kệ, quét QR:
   - Kệ A1: quét 15 QR → local diff: khớp 15
   - Kệ A2: quét 12 QR → local diff: thiếu 2 (SN:SW003, SN:SW004 không thấy)
   - Kệ A3: quét 8 QR → local diff: thừa 1 (SN:HUB999 không có trong snapshot)
5. Khi có LAN: POST /sync → server diff:
   - Thiếu: SW003, SW004
   - Thừa: HUB999 (không trong DB của Khu A)
6. Ghi nguyên nhân: SW003/SW004 → "Đã xuất ngày hôm qua, chưa cập nhật phiếu"
                   HUB999 → "Nhầm khu, thực tế ở Khu B"
7. Đóng phiên → [SYSTEM] TX: inventory adjust + audit_log COMMIT

[MANAGER - Lê Văn C - Xem báo cáo]
8. Dashboard → Kiểm kê → XEM biên bản phiên #KK-001
9. Download PDF biên bản → Ký duyệt (ngoài hệ thống)
```

### 🔍 Reviewer Check — Kiểm kê

| # | Câu hỏi Reviewer | Phát hiện | Hành động |
|---|---|---|---|
| 1 | HUB999 quét được nhưng không trong DB Khu A — hệ thống xử lý thế nào? | Đây là "hàng lạ" — server diff trả về "thừa". Nhưng HUB999 có thể đang thuộc Khu B hợp lệ | ⚠️ **GAP:** Cần logic phân biệt "thừa trong phạm vi" vs "hàng thuộc khu khác" — hiện tại chưa rõ |
| 2 | Nếu 2 phiên kiểm kê chạy song song trên 2 khu → có item ở ranh giới 2 khu thì sao? | RULE_12 block xuất kho trên khu đang kiểm kê, nhưng không block 2 phiên song song trên 2 khu khác nhau | ✅ OK — 2 phiên độc lập |
| 3 | PDA mất điện giữa chừng, phiên IN_PROGRESS tồn tại mãi? | Không có timeout/close mechanism. Phiên có thể bị "treo" | ⚠️ **GAP:** Cần cơ chế Manager có thể force-close phiên kiểm kê bị treo |
| 4 | Điều chỉnh tồn sau kiểm kê có cần Manager duyệt không? | Hiện tại TK tự đóng phiên → tự điều chỉnh tồn | ⚠️ **GAP:** Với kho nhà nước, điều chỉnh tồn thường cần phê duyệt. Hỏi lại owner |

---

## 4. LUỒNG DASHBOARD — REVERSE ENGINEERING

### Bước 1: Reverse

| Tầng | Nội dung |
|---|---|
| **OUTCOME** | Ban lãnh đạo ra quyết định nhanh, chính xác, dựa trên số liệu thời gian thực — không cần gọi điện hỏi kho |
| **OUTPUT** | Màn hình Dashboard 5 KPI + Sensor realtime + Drill-down tồn theo danh mục |
| **ACTIVITIES** | Hệ thống: parallel fetch 5 nguồn dữ liệu → aggregate → render |
| **INPUT** | JWT token hợp lệ (role MANAGER/C_LEVEL/VIEWER), inventory data, alert data, sensor readings |

### 🔍 Reviewer Check — Dashboard

| # | Câu hỏi Reviewer | Phát hiện | Hành động |
|---|---|---|---|
| 1 | Nếu Sensor Gateway down, Dashboard có bị trắng toàn bộ không? | Hiện tại fetch song song — nếu 1 nguồn fail, cả API có thể throw 500 | ⚠️ **GAP:** Cần fallback: nếu sensor timeout → trả về null với warning, không block toàn dashboard |
| 2 | Tần suất refresh Dashboard là bao lâu? | Chưa định nghĩa — có thể stale data | ⚠️ **GAP:** Cần định nghĩa polling interval hoặc WebSocket strategy |
| 3 | VIEWER có thể thấy Dashboard không? | Permission matrix: ✅ VIEWER được GET Dashboard | ✅ Đã cover |

---

## 5. LUỒNG CATALOG — REVERSE ENGINEERING

### Bước 1: Reverse

| Tầng | Nội dung |
|---|---|
| **OUTCOME** | Mọi thiết bị trong kho đều được phân loại đúng danh mục chuẩn nhà nước. Báo cáo cấp trên dùng mã chuẩn 11 ký tự |
| **OUTPUT** | Danh mục chuẩn import đầy đủ + Mã mở rộng đơn vị đúng format + Báo cáo aggregate theo mã chuẩn |
| **ACTIVITIES** | Admin: import file danh mục chuẩn → tạo mã mở rộng cho từng chủng loại đơn vị dùng |
| **INPUT** | File Excel/CSV danh mục chuẩn nhà nước, parent_code hợp lệ, tên mã mở rộng, spec_notes |

### 🔍 Reviewer Check — Catalog

| # | Câu hỏi Reviewer | Phát hiện | Hành động |
|---|---|---|---|
| 1 | Danh mục chuẩn được update hàng năm — import mới có ghi đè không? | UPSERT → update năm mới, giữ mã cũ | ✅ Đã cover |
| 2 | Mã mở rộng đang dùng thì catalog chuẩn cha bị xóa/thay → chuyện gì xảy ra? | RULE_16 không cho xóa catalog_standards | ✅ Đã cover |
| 3 | Admin vô tình import 2 lần cùng file → dữ liệu có bị duplicate không? | UPSERT với UNIQUE(code) → idempotent | ✅ Đã cover |

---

## 6. TỔNG HỢP PHÁT HIỆN — REVIEWER REPORT

### 🔴 Gap cần xác nhận với Owner (Business Decision)

| # | Vấn đề | Luồng | Mức độ |
|---|---|---|---|
| G-01 | Phiếu nhập/xuất có cần bước Manager **phê duyệt** trước khi cộng/trừ tồn không? | Nhập + Xuất | 🔴 Cao — ảnh hưởng state machine |
| G-02 | Điều chỉnh tồn sau kiểm kê có cần Manager **duyệt** không? | Kiểm kê | 🔴 Cao — ảnh hưởng state machine |
| G-03 | Hàng quét được trong kiểm kê nhưng thuộc khu khác → hệ thống xử lý thế nào? | Kiểm kê | 🟡 Trung bình |

### 🟡 Gap kỹ thuật cần bổ sung vào S5 (Technical Decision)

| # | Vấn đề | Luồng | Giải pháp đề xuất |
|---|---|---|---|
| T-01 | RULE_22 DELETE item_locations sau commit có thể fail → ghost mapping | Xuất kho | Thêm background cleanup job kiểm tra `inventory.qty=0 AND item_locations EXISTS` |
| T-02 | Phiên kiểm kê IN_PROGRESS bị treo (PDA mất điện, mất kết nối dài) | Kiểm kê | Thêm quyền Manager force-close phiên + timeout warning sau N giờ |
| T-03 | Dashboard fetch song song — Sensor Gateway down làm trắng toàn dashboard | Dashboard | Fallback riêng cho từng data source, trả về partial data thay vì 500 |
| T-04 | Tần suất refresh Dashboard chưa định nghĩa | Dashboard | Định nghĩa: polling 30s hoặc WebSocket cho sensor PCCN |

### ✅ Đã xác nhận nhất quán

| Luồng | Kết quả |
|---|---|
| Nhập kho — ACID TX-01 | ✅ Nhất quán |
| Xuất kho — ACID TX-02 + RULE_22 | ✅ Logic đúng, cần T-01 |
| Kiểm kê — Offline sync + Conflict | ✅ Nhất quán, cần T-02 + G-03 |
| RBAC 4 role | ✅ Nhất quán |
| Audit Log append-only | ✅ Nhất quán |
| State Machines (5 loại) | ✅ Nhất quán |
| Auto-expire 24h đã xóa | ✅ Sạch hoàn toàn |

---

## 7. QUYẾT ĐỊNH OWNER — ĐÃ CHỐT

> **Ngày chốt:** 2026-05-02 | **Người quyết định:** Owner

| Câu hỏi | Quyết định | Hệ quả |
|---|---|---|
| **Q1** — Phiếu nhập/xuất có cần Manager duyệt không? | ✅ **KHÔNG** — PC Web submit là chốt cuối, tồn kho thay đổi ngay sau Submit | State Machine: DRAFT → OPEN → SCANNING → SCAN_DONE → SUBMITTED (5 trạng thái — đã cập nhật S5) |
| **Q2** — Điều chỉnh tồn sau kiểm kê có cần Manager duyệt không? | ✅ **KHÔNG** — Thủ kho đóng phiên, tồn điều chỉnh ngay | State Machine kiểm kê: IN_PROGRESS → CLOSED |

**Tác động lên tài liệu (cập nhật 2026-05-04 — Hybrid PC+PDA):**
- `S5_detailed_dataflow.md` → **Đã cập nhật** — State machine thêm OPEN/SCANNING/SCAN_DONE; sequence 1.1+1.2 chia 3 phase PC-PDA-PC
- `S4b_wireframe_validation_rules.md` → **Đã cập nhật** — thêm RULE_30–33 (PDA không submit/void, chỉ scan)
- `S4a_user_journey_screenlist.md` → **Đã cập nhật** — luồng 3 phase (PC Create → PDA Scan → PC Submit)
- `S2.5`, `S3` → **Đã cập nhật** — ACTIVITIES, WBS, flowchart theo mô hình hybrid

---

## 8. SPRINT 6 — KẾT QUẢ VÀ BÀN GIAO

### Tóm tắt những gì đã làm

| Hạng mục | Kết quả |
|---|---|
| Reverse Engineering 5 luồng | ✅ Hoàn thành |
| Forward Simulation đóng vai nhân sự | ✅ Hoàn thành |
| Reviewer Report — phát hiện gap | ✅ 4 gap kỹ thuật + 3 gap nghiệp vụ |
| Chốt quyết định Owner (Q1, Q2) | ✅ Không cần duyệt |
| State Machine S5 — cập nhật hybrid? | ✅ Đã cập nhật — thêm OPEN/SCANNING/SCAN_DONE cho phiếu nhập/xuất |

### Gap còn mở — chuyển sang Sprint 7 theo dõi

| ID | Vấn đề | Ưu tiên |
|---|---|---|
| T-01 | Cleanup job cho RULE_22 (ghost mapping khi DELETE item_locations fail) | 🟡 Trung bình — handle ở tầng implementation |
| T-02 | Manager force-close phiên kiểm kê bị treo | 🟡 Trung bình — bổ sung vào feature doc |
| T-03 | Dashboard: fallback khi Sensor Gateway down | 🟡 Trung bình — bổ sung vào API contract |
| T-04 | Dashboard refresh interval chưa định nghĩa | 🟢 Thấp — quyết định ở Sprint kiến trúc |
| G-03 | Hàng quét được nhưng thuộc khu khác trong kiểm kê | 🟡 Trung bình — hỏi owner khi demo |

### 🔒 SPRINT 6 ĐÃ ĐÓNG KHÓA

> Toàn bộ logic từ Sprint 1–5 đã được xác thực. Không phát hiện lỗi nghiêm trọng nào làm thay đổi thiết kế cốt lõi. Sẵn sàng chuyển sang Sprint 7 — Đóng gói đặc tả sản phẩm.

---

*Tài liệu này là output của Sprint 6 — Double Check Logic*  
*Ngày tạo: 2026-05-02 | Sprint: sprint-6_reverse_engineer*
