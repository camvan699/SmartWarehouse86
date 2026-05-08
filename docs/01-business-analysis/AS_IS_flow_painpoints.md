# S1 — AS-IS Operations: Luồng Vận Hành Hiện Tại & Pain Points

> **Loại tài liệu:** Current State Analysis (Sprint 1 — Empathize)
> **Dự án:** Smart Warehouse Management System
> **Ngày tạo:** 2026-04-28 | **Trạng thái:** Hoàn thành — chờ Owner review
> **Tham chiếu bởi:** `S2_problem_statement_rootcause_priority.md`

---

## 1. BỐI CẢNH HIỆN TRẠNG

| Thông tin                   | Giá trị                   |
| ---------------------------- | --------------------------- |
| Diện tích kho              | 200 m², 1 tầng sàn       |
| Cấu trúc lưu trữ         | Khu → Dãy → Kệ → Tầng |
| Tổng thiết bị             | ~5.000 thiết bị           |
| Chủng loại                 | ~100 loại                  |
| Đơn nhập/xuất/ngày      | 10–15 đơn/ngày          |
| Thời gian xử lý/đơn     | ~20 phút/đơn             |
| Nhân sự vận hành         | 3 người                   |
| Thiết bị có serial        | ~70%                        |
| Thiết bị không có serial | ~30% (~1.500 thiết bị)    |
| Kiểm kê định kỳ         | 2 lần/năm                 |
| Công cụ hiện tại         | Excel + giấy tay           |
| QR/Barcode                   | ❌ Chưa có                |
| Phần mềm chuyên dụng     | ❌ Chưa có                |

---

## 2. PHÂN RÃ LUỒNG VẬN HÀNH (Steps Breakdown)

### 📥 Luồng Nhập Kho

```
[B1] Nhận thông báo / yêu cầu nhập hàng (từ cấp trên hoặc nhà cung cấp)
  ↓
[B2] Thủ kho lập phiếu nhập (giấy tay hoặc Excel template rỗng)
  ↓
[B3] Hàng về kho — kiểm đếm thủ công số lượng, đối chiếu phiếu giao hàng
  ↓
[B4] ⚠️ Thủ kho TỰ QUYẾT ĐỊNH vị trí đặt hàng (dựa vào kinh nghiệm, nhớ chỗ trống)
  ↓
[B5] Vận chuyển thủ công hàng vào vị trí trong kho
  ↓
[B6] 🔴 Ghi Excel: Tên thiết bị | Chủng loại | SL | Serial (nếu có) | Vị trí (Khu-Dãy-Kệ-Tầng)
  ↓
[B7] Lưu phiếu nhập (giấy hoặc file riêng)
  ↓
[B8] ⚠️ Cập nhật tổng tồn kho vào Excel master — thường bị trì hoãn hoặc bỏ sót
```

### 📤 Luồng Xuất Kho

```
[X1] Nhận yêu cầu xuất kho (thường qua Zalo, email hoặc giấy tờ)
  ↓
[X2] Thủ kho lập phiếu xuất (giấy/Excel)
  ↓
[X3] 🔴 Tra cứu Excel để xác định vị trí từng loại thiết bị
       ↳ Mỗi đơn TB 15 hạng mục → phải tra 15 lần riêng biệt
  ↓
[X4] 🔴 Di chuyển thể chất trong kho để lấy từng hạng mục
       ↳ Nếu vị trí Excel không đúng → mất thêm thời gian tìm kiếm
  ↓
[X5] Kiểm đếm lại thực tế từng hạng mục trước khi xuất
  ↓
[X6] ⚠️ Ghi serial (với thiết bị có serial) vào phiếu — thủ công, dễ nhầm lẫn
  ↓
[X7] Bàn giao hàng + ký nhận với đơn vị nhận
  ↓
[X8] ⚠️ Cập nhật Excel trừ tồn — thường bị trì hoãn sau giờ cao điểm
  ↓
[X9] Lưu phiếu xuất
```

### 📊 Luồng Kiểm Kê Định Kỳ (2 lần/năm)

```
[K1] Lên kế hoạch kiểm kê (thông báo nội bộ, xác định ngày thực hiện)
  ↓
[K2] In danh sách tồn kho từ Excel làm tài liệu tham chiếu
  ↓
[K3] 🔴 3 nhân sự chia nhau di chuyển toàn bộ kho 200m²
  ↓
[K4] 🔴 Đếm thủ công từng kệ — ghi số thực tế vào giấy hoặc tablet
  ↓
[K5] Đối chiếu số thực tế với danh sách Excel
  ↓
[K6] 🔴 Điều tra nguyên nhân chênh lệch — không có audit trail để tra cứu
  ↓
[K7] Lập báo cáo kiểm kê nộp lên cấp trên
```

---

## 3. DATA FLOW DIAGRAM — Luồng Dữ Liệu & Điểm Nghẽn

> 🔴 = Điểm nghẽn nghiêm trọng (Bottleneck) | 🟡 = Điểm rủi ro (Risk) | 🟢 = Bình thường

```mermaid
flowchart TD
    subgraph NHAP["📥 NHẬP KHO"]
        N1["Nhận hàng / Phiếu giao"] --> N2["Lập phiếu nhập"]
        N2 --> N3["Kiểm đếm thủ công"]
        N3 --> N4["🟡 Tự quyết vị trí\n(không có hệ thống gợi ý)"]
        N4 --> N5["Di chuyển hàng vào kệ"]
        N5 --> N6["🔴 Ghi Excel thủ công\n(Serial + Vị trí + SL)"]
        N6 --> N7["🟡 Cập nhật tổng tồn\n(thường bị trễ/bỏ sót)"]
    end

    subgraph XUAT["📤 XUẤT KHO"]
        X1["Nhận yêu cầu xuất\n(Zalo / Email / Giấy)"] --> X2["Lập phiếu xuất"]
        X2 --> X3["🔴 Tra Excel tìm vị trí\n(15 lần/đơn × 12.5 đơn/ngày)"]
        X3 --> X4["🔴 Di chuyển tìm hàng\n(vị trí có thể sai/lỗi thời)"]
        X4 --> X5["Kiểm đếm thực tế"]
        X5 --> X6["🟡 Ghi serial tay\n(dễ nhầm, 30% không có serial)"]
        X6 --> X7["Bàn giao + Ký nhận"]
        X7 --> X8["🟡 Cập nhật Excel trừ tồn\n(thường bị trễ)"]
    end

    subgraph KIEM["📊 KIỂM KÊ (2×/năm)"]
        K1["Lên kế hoạch"] --> K2["In danh sách từ Excel"]
        K2 --> K3["🔴 Đếm thủ công toàn kho\n(3 người × N ngày)"]
        K3 --> K4["Đối chiếu thực tế vs Excel"]
        K4 --> K5["🔴 Điều tra chênh lệch\n(không có audit trail)"]
        K5 --> K6["Lập báo cáo"]
    end

    subgraph SILO["💾 DATA SILO — File Excel phân tán"]
        E1[/"Tồn kho Master"/]
        E2[/"Phiếu nhập"/]
        E3[/"Phiếu xuất"/]
        E4[/"Vị trí kệ"/]
    end

    subgraph MGMT["👔 CẤP QUẢN LÝ"]
        M1["🔴 Xem báo cáo\n(định kỳ, không realtime)"]
        M2["🟡 Hỏi Zalo thủ kho\n(kênh thông tin chính)"]
    end

    N7 -->|ghi vào| E1
    N7 -->|lưu vào| E2
    X3 -->|tra từ| E4
    X8 -->|trừ từ| E1
    X8 -->|lưu vào| E3
    K2 -->|lấy từ| E1
    E1 -->|xuất định kỳ| M1
    M2 -.->|query không chính thức| N7
```

**Bảng tổng kết điểm nghẽn:**

| Mã   | Điểm nghẽn                                 | Vị trí trong luồng | Hậu quả trực tiếp                   |
| ----- | --------------------------------------------- | --------------------- | --------------------------------------- |
| 🔴 B1 | Ghi Excel thủ công khi nhập                | Nhập → B6           | Dữ liệu dễ sai, chậm trễ           |
| 🔴 X1 | Tra Excel 15 lần/đơn xuất                 | Xuất → X3           | 20 phút/đơn, ùn tắc cao điểm     |
| 🔴 X2 | Di chuyển tìm hàng theo vị trí Excel cũ | Xuất → X4           | Mất công tìm khi vị trí lỗi thời |
| 🔴 K1 | Đếm thủ công toàn kho                    | Kiểm kê → K3       | Tốn N ngày nhân công                |
| 🔴 K2 | Không có audit trail khi điều tra         | Kiểm kê → K5       | Không thể quy trách nhiệm           |
| 🟡 Y1 | Thủ kho tự quyết vị trí đặt hàng      | Nhập → B4           | Không tối ưu không gian kho         |
| 🟡 Y2 | Cập nhật Excel trễ sau nhập/xuất         | B8, X8                | Tồn kho Excel ≠ tồn kho thực        |
| 🟡 Y3 | 30% thiết bị không serial                  | Toàn bộ luồng      | Không có ID duy nhất để tracking   |
| 🟡 Y4 | C-level hỏi qua Zalo                         | MGMT                  | Kênh thông tin không chính thức    |

---

## 4. PAIN POINTS MA TRẬN 4 CHIỀU

### 🔴 Pain Point #1 — Tốc độ xử lý nhập/xuất chậm

| Chiều                       | Phân tích                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Định lượng**     | 20 phút/đơn × 12,5 đơn/ngày =**250 phút/ngày** lãng phí. Riêng tra cứu vị trí: 15 hạng mục × 1–2 phút = 15–30 phút/đơn. |
| **Tần suất**         | **100%** đơn nhập và xuất — không có ngoại lệ.                                                                                        |
| **Ảnh hưởng**       | Ùn tắc khi nhiều đơn cùng lúc. Thủ kho là single point of failure — 1 người ốm = kho ngừng trệ.                                        |
| **Hành vi thực tế** | Mở Excel → Ctrl+F → ghi ra giấy nháp → đi bộ vào kho tìm.                                                                                   |

### 🔴 Pain Point #2 — Không truy vết được vị trí & lịch sử thiết bị

| Chiều                       | Phân tích                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Định lượng**     | 30% thiết bị (~1.500/5.000) không serial. 100 chủng loại → tra cứu phức tạp. 187 lần tra cứu vị trí/ngày (15 hạng mục × 12,5 đơn). |
| **Tần suất**         | Mỗi đơn xuất phải tra cứu. Mỗi sự cố mất hàng không điều tra được.                                                                   |
| **Ảnh hưởng**       | Không biết: thiết bị A đang ở đâu? Ai lấy? Khi nào? Không thể quy trách nhiệm → rủi ro pháp lý kho nhà nước.                     |
| **Hành vi thực tế** | Hỏi miệng đồng nghiệp. Mở nhiều file Excel đối chiếu chéo. Tệ nhất: đi kiểm tra thực tế cả khu kệ.                                 |

### 🔴 Pain Point #3 — Kiểm kê không realtime

| Chiều                       | Phân tích                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Định lượng**     | 2 lần/năm × 3–5 ngày/lần. Không thể spot-check bất kỳ lúc nào.                                           |
| **Tần suất**         | **100% thời gian** giữa 2 kỳ kiểm kê = không biết tồn thực sự.                                       |
| **Ảnh hưởng**       | Mất mát thiết bị không phát hiện kịp. Không trả lời chính xác câu hỏi "Còn bao nhiêu thiết bị X?" |
| **Hành vi thực tế** | Đọc số Excel và trả lời ước chừng. Khi bị hỏi gấp → đi đếm tay tại kệ.                             |

### 🟡 Pain Point #4 — Cấp quản lý thiếu thông tin kịp thời

| Chiều                       | Phân tích                                                                                                           |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Định lượng**     | 0 dashboard realtime. Báo cáo Excel xuất định kỳ (tháng/quý). Độ trễ thông tin: ngày đến tuần.        |
| **Tần suất**         | 100% quyết định C-level dựa trên dữ liệu trễ.                                                                 |
| **Ảnh hưởng**       | Không phát hiện sớm tồn thấp/hết hàng. Không giám sát môi trường kho. Không phát hiện bất thường. |
| **Hành vi thực tế** | C-level gửi Zalo hỏi thủ kho → thủ kho tra Excel → trả lời sau 10–30 phút.                                  |

### 🟡 Pain Point #5 — Không giám sát môi trường & an toàn

| Chiều                       | Phân tích                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Định lượng**     | 0 cảm biến được kết nối hệ thống. Kho lưu linh kiện CNTT — nhạy với nhiệt độ/độ ẩm. |
| **Tần suất**         | Rủi ro xảy ra 24/7. Không có cảnh báo tự động.                                                 |
| **Ảnh hưởng**       | Thiết bị hỏng do môi trường không phát hiện sớm. Sự cố cháy không có cảnh báo sớm.    |
| **Hành vi thực tế** | Thủ kho quan sát bằng mắt thường khi đến làm. Không có nhật ký môi trường.              |

---

## 5. KẾT LUẬN SPRINT 1 — "Cục Máu Đông" Đã Xác Định

> **Tổng kết bức tranh hiện tại:**
> Toàn bộ intelligence của kho đang nằm trong **đầu thủ kho và file Excel phân tán** — không có Single Source of Truth nào cho vị trí thiết bị, không có ID duy nhất cho 30% tài sản, không có lịch sử thao tác, không có realtime visibility.
>
> Kết quả: Mỗi thao tác đều phải đi qua con người như một nút thắt cổ chai. Hệ thống không scale được và không audit được.

**5 Pain Points theo mức độ ưu tiên sơ bộ:**

1. 🔴 Nhập/xuất chậm — ảnh hưởng **hàng ngày, 100% đơn hàng**
2. 🔴 Không truy vết vị trí & lịch sử — ảnh hưởng **hàng ngày, rủi ro pháp lý**
3. 🔴 Kiểm kê không realtime — ảnh hưởng **liên tục, toàn bộ tài sản**
4. 🟡 Không có dashboard C-level — ảnh hưởng **chất lượng quyết định**
5. 🟡 Không giám sát môi trường — ảnh hưởng **tài sản vật chất, an toàn**

---

*Tài liệu này là input trực tiếp cho: `S2_problem_statement_rootcause_priority.md`*
*Ngày tạo: 2026-04-28 | Sprint: sprint-1_analysis*
