---
title: "Phân Tích Toàn Diện Bài Toán Dry Bean Classification: Từ Pipeline Học Máy, Tìm Kiếm 47 Cấu Hình Đến Code Audit & Kiểm Chứng Độ Nhạy"
description: "Tổng hợp báo cáo kỹ thuật 51 trang về phân loại 7 giống đậu khô UCI Dry Bean (13,611 mẫu, 16 đặc trưng hình học): tác động +21.82% của StandardScaler lên k-NN, cuộc đua Linear SVM vs RBF SVM (92.43% Test Accuracy), giải mã nút thắt SIRA–DERMASON và kiểm chứng 23 mẫu trùng lặp HOROZ."
publishDate: 2026-11-26T17:35:00+07:00
category: "engineering"
tags: ["MachineLearning", "SVM", "DataAudit", "Python", "Classification", "ScikitLearn"]
featured: true
recommendedFont: "academic"
lang: "vi"
---

> **TÀI LIỆU BÁO CÁO ĐẦY ĐỦ (PDF 51 TRANG)**  
> Báo cáo chuẩn hóa học thuật bằng LaTeX hợp nhất toàn bộ phần giải thích mã nguồn, nền tảng toán học, phân tích 12 code cells, Code Audit (`C01–C07`) và kiểm chứng thực nghiệm trực tiếp trên notebook `24020005_NguyenTamDuc_ML_Exam.ipynb`.  
>
> [Tải xuống Dry_Bean_ML_Phan_Tich_Toan_Dien.pdf (PDF 51 Trang, ~918 KB)](/downloads/Dry_Bean_ML_Phan_Tich_Toan_Dien.pdf)

---

## 1. Bối Cảnh & Bản Chất Bài Toán Dry Bean

Bài toán **Dry Bean Classification** (UCI Machine Learning Repository — Koklu & Özkan, 2020) yêu cầu phân loại **7 giống đậu khô** (`DERMASON`, `SIRA`, `SEKER`, `HOROZ`, `CALI`, `BARBUNYA`, `BOMBAY`) trên **13,611 mẫu quan sát** và **16 đặc trưng hình học** kiểu `float64` (`Area`, `Perimeter`, `MajorAxisLength`, `MinorAxisLength`, `AspectRation`, `Eccentricity`, `ConvexArea`, `EquivDiameter`, `Extent`, `Solidity`, `roundness`, `Compactness`, `ShapeFactor1–4`).

Điểm cần nắm rõ ngay từ đầu: đây là bài toán **tabular classification** trên 16 đặc trưng hình học 2D đã được trích xuất sẵn từ ảnh hạt đậu, không phải bài toán Computer Vision xử lý trực tiếp ma trận pixel RGB.

Dữ liệu có sự mất cân bằng lớp đáng kể:
- **DERMASON** (lớp lớn nhất): 3,546 mẫu (**26.05%**).
- **BOMBAY** (lớp nhỏ nhất): 522 mẫu (**3.84%**).
- **Missing values**: 0.
- **Duplicate rows**: 68 dòng trùng lặp hoàn toàn.

Vì dữ liệu mất cân bằng gần 7 lần giữa lớp lớn nhất và nhỏ nhất, việc đánh giá chỉ dựa trên **Accuracy** có thể che khuất hiệu năng trên lớp thiểu số; do đó báo cáo song hành cả **Accuracy** lẫn **Macro-F1**.

---

## 2. Kiến Trúc Pipeline & Chống Data Leakage

Toàn bộ luồng thực thi được chia theo cấu trúc 6 giai đoạn trên tỷ lệ **80/20** phân tầng (`stratify=y`, `random_state=42`):
- **Tập Train**: 10,888 mẫu (80%), dùng chung `StratifiedKFold` 3-fold (`cv_splits`) cho mọi mô hình.
- **Tập Test**: 2,723 mẫu (20%), chỉ được chạm tới sau khi hoàn tất việc chọn mô hình trên Cross-Validation.
- **Chuẩn hóa**: `StandardScaler` luôn được đặt bên trong `make_pipeline(...)` để thống kê $(\mu, \sigma)$ chỉ tính trên từng fold huấn luyện, loại bỏ hoàn toàn data leakage từ validation/test set.

---

## 3. Các Thí Nghiệm Có Kiểm Soát & Kết Quả Thực Nghiệm

### 3.1. So sánh 3 Baseline Models (Cell 11)

Trên cùng 3 folds CV với `StandardScaler`:

| Mô hình | CV Accuracy | CV Macro-F1 | Nhận xét |
| :--- | :---: | :---: | :--- |
| **k-NN** ($k=5$, scaled) | 92.18% | 93.45% | Train Macro-F1 đạt 95.08%, khớp sát tập train hơn |
| **Logistic Regression** (scaled) | 92.44% | 93.59% | Ổn định, hội tụ tốt nhờ $L_2$ regularization |
| **Linear SVM** ($C=1$, scaled) | **92.72%** | **93.82%** | Tốt nhất trong 3 baselines |

### 3.2. Tác động của Scaling lên k-NN (Cell 15)

Thí nghiệm cô lập yếu tố tiền xử lý cho thấy thay đổi thuật toán không quan trọng bằng chuẩn hóa thang đo:
- **Không scaling**: Accuracy = **70.36%**, Macro-F1 = **70.47%**.
- **Có `StandardScaler`**: Accuracy = **92.18%** (**+21.82 điểm %**), Macro-F1 = **93.45%** (**+22.98 điểm %**).

Nguyên nhân đến từ chênh lệch thang đo cực lớn giữa các đặc trưng: `Area` dao động tới $254{,}616$ pixels trong khi `ShapeFactor1–4` nằm quanh khoảng $10^{-3}$ đến $1.0$. Không chuẩn hóa khiến khoảng cách Euclidean bị chi phối hoàn toàn bởi `Area` và `ConvexArea`.

### 3.3. Tìm kiếm 47 Cấu Hình & Cuộc Đua Linear SVM vs RBF SVM

Khi mở rộng tìm kiếm **47 cấu hình** thuộc **7 họ thuật toán** (k-NN, Logistic Regression, Linear SVM, RBF SVM, Random Forest, Extra Trees, HistGradientBoosting), cấu hình dẫn đầu CV là **RBF SVM ($C=10, \gamma=\text{scale}$)** với **Mean CV Accuracy = 93.305%** ($\text{SD} = 0.504\%$) và **Mean CV Macro-F1 = 94.402%**.

Kết quả đối chiếu hai mô hình cuối cùng trên tập Test độc lập (2,723 mẫu):

| Tiêu chí | Linear SVM ($C=10$) | RBF SVM ($C=10, \gamma=\text{scale}$) |
| :--- | :---: | :---: |
| CV Accuracy | 92.76% | **93.31%** |
| CV Macro-F1 | 93.87% | **94.40%** |
| Train Accuracy | 93.07% | 93.97% |
| Train Macro-F1 | 94.19% | 95.05% |
| **Test Accuracy** | 92.21% (2,511/2,723) | **92.43%** (2,517/2,723) |
| **Test Macro-F1** | 93.40% | **93.61%** |
| Train–Test Macro-F1 Gap | **0.79 điểm %** | 1.44 điểm % |

---

## 4. Phân Tích Sâu Từ Dữ Liệu: Vì Sao BOMBAY Đạt F1 = 1.00 Còn SIRA–DERMASON Nhầm Lẫn?

Phân tích bổ sung toàn bộ 16 đặc trưng (Chương 11 của báo cáo) chỉ ra hai phát hiện quan trọng về cấu trúc dữ liệu:

1. **Đa cộng tuyến rất cao (Multicollinearity)**: Có tới **21 cặp đặc trưng** đạt hệ số tương quan Pearson $|r| \ge 0.90$, điển hình như `Area` $\leftrightarrow$ `ConvexArea` ($r = 0.9999$), `Compactness` $\leftrightarrow$ `ShapeFactor3` ($r = 0.9987$), `Perimeter` $\leftrightarrow$ `EquivDiameter` ($r = 0.9914$). Điều này giải thích vì sao các mô hình có regularization ($L_2$ trong Logistic Regression, tham số $C$ trong SVM) giữ nghiệm ổn định hơn.
2. **Hình học phân bố theo lớp**:
   - **BOMBAY** có `Area` trung bình $173{,}485 \pm 23{,}328$ pixels, tách biệt hơn $4\sigma$ so với lớp lớn thứ nhì là `CALI` ($75{,}538 \pm 9{,}380$), nên đạt **F1 = 1.00** dù chỉ chiếm 3.84% dữ liệu.
   - **SIRA** (`Area` $44{,}729 \pm 4{,}547$, `AspectRation` $1.570 \pm 0.097$, `Compactness` $0.797 \pm 0.024$) và **DERMASON** (`Area` $32{,}119 \pm 4{,}676$, `AspectRation` $1.490 \pm 0.096$, `Compactness` $0.819 \pm 0.026$) chồng lấn mạnh trong không gian 16 đặc trưng 2D. Kết quả là cả Linear SVM lẫn RBF SVM đều vấp cùng một nút thắt trên Confusion Matrix: nhầm lẫn qua lại **SIRA $\leftrightarrow$ DERMASON** (Linear SVM: 54 + 47 ca; RBF SVM: 53 + 43 ca).

---

## 5. Code Audit (`C01–C07`) & Kiểm Chứng Độ Nhạy Duplicates

Báo cáo thực hiện rà soát 7 hạng mục kỹ thuật (`C01–C07`) trên toàn bộ 12 code cells, trong đó kiểm chứng thực nghiệm quan trọng nhất là **`C01` (68 dòng trùng lặp)**:

- Khi đo giao thoa giữa tập Train và tập Test của notebook, có đúng **23/2,723 mẫu test ($\approx 0.84\%$)** trùng khớp hoàn toàn cả 16 đặc trưng lẫn nhãn với tập train (`exact_overlap = 23`, `feature_overlap = 23`), không có trường hợp trùng đặc trưng nhưng khác nhãn.
- Truy vết nguồn gốc cho thấy **toàn bộ 68 dòng trùng lặp dư thừa đều thuộc duy nhất lớp `HOROZ`**.
- Chạy **Deduplication Sensitivity Check** trên 13,543 mẫu duy nhất (Test = 2,709 mẫu):
  - **Linear SVM ($C=10$)**: Test Accuracy = **92.06%** (giảm 0.15 điểm %), Test Macro-F1 = **93.11%** (giảm 0.29 điểm %).
  - **RBF SVM ($C=10, \gamma=\text{scale}$)**: Test Accuracy = **92.36%** (giảm 0.07 điểm %), Test Macro-F1 = **93.47%** (giảm 0.14 điểm %).

Như vậy, 23 mẫu trùng lặp chỉ làm chênh nhẹ chỉ số khoảng **0.07–0.29 điểm %** và **không làm thay đổi thứ hạng mô hình** (RBF SVM vẫn vượt Linear SVM).

---

## 6. Kết Luận & Tài Liệu Đính Kèm

Toàn bộ phần giải thích chi tiết từng cell, dẫn xuất toán học, bảng đối chiếu 16 đặc trưng, bản đồ kiến thức ML và 15 câu hỏi tự kiểm tra được trình bày đầy đủ trong bản PDF 51 trang ở đầu bài. Ba bài học thực chiến rút ra từ dự án:

1. **Tiền xử lý có thể quyết định biên độ hiệu năng lớn hơn thuật toán**: `StandardScaler` mang lại **+21.82 điểm % Accuracy** cho k-NN, vượt xa chênh lệch giữa các họ mô hình khi đã chuẩn hóa.
2. **Thước đo phải bám sát cấu trúc dữ liệu**: Accuracy và Macro-F1 phản ánh hai góc nhìn khác nhau khi lớp nhỏ nhất chỉ chiếm 3.84%.
3. **Kiểm chứng độ nhạy là bước khóa an toàn cho kết luận**: Thay vì xóa mù quáng dữ liệu trùng lặp hay bỏ qua chúng, đo overlap và chạy sensitivity check giúp khẳng định kết quả thực nghiệm đứng vững trước nghi ngờ rò rỉ dữ liệu.
