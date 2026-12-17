---
title: "Phân Tích Thực Nghiệm Dry Bean Classification: Quy Trình 5 Task, Fair Selection Trên 47 Cấu Hình & Kiểm Chứng 68 Mẫu Trùng Lặp"
description: "Phân tích thực nghiệm chuẩn hóa 4 bước (Code Analysis → Result Interpretation → Model Comparison → Conclusion) trên UCI Dry Bean (13,611 mẫu, 16 đặc trưng): giữ nguyên 5 Task + Additional Experiment, công bằng hóa lựa chọn Accuracy vs Macro-F1 trên 47 cấu hình và kiểm chứng độ nhạy 68 dòng trùng lặp HOROZ."
publishDate: 2026-11-26T17:35:00+07:00
updatedDate: 2026-11-27T02:40:00+07:00
category: "engineering"
tags: ["MachineLearning", "SVM", "DataAudit", "Python", "Classification", "ScikitLearn"]
featured: true
recommendedFont: "academic"
lang: "vi"
---

> **TÀI LIỆU BÁO CÁO ĐẦY ĐỦ (PDF 47 TRANG)**  
> Báo cáo LaTeX chuẩn hóa theo quy trình phân tích thực nghiệm 4 bước (**Code Analysis $\rightarrow$ Result Interpretation $\rightarrow$ Model Comparison $\rightarrow$ Conclusion**), giữ nguyên cấu trúc **5 Task + Additional Experiment**, kèm đối chiếu mã nguồn, bảng biểu, biểu đồ và Code Audit (`C01–C07`) trên notebook `24020005_NguyenTamDuc_ML_Exam.ipynb` (13/13 code cells thực thi thành công).  
>
> [Tải xuống Dry_Bean_ML_Phan_Tich_Toan_Dien.pdf (PDF 47 Trang, ~1.1 MB)](/downloads/Dry_Bean_ML_Phan_Tich_Toan_Dien.pdf)

---

## Nguyên Tắc Phân Tích Thực Nghiệm & Lưu Ý Phương Pháp Luận

Không nên chỉ nhìn **Accuracy** rồi kết luận ngay mô hình nào tốt hơn. Một phân tích Machine Learning có tính thực nghiệm phải đi tuần tự theo 4 bước:

1. **Code Analysis**: Mã nguồn làm gì, đầu vào là gì, xử lý ra sao và tạo ra đầu ra gì?
2. **Result Interpretation**: Kết quả thực tế cho biết điều gì? Các metric mang ý nghĩa gì?
3. **Model Comparison**: Đặt kết quả cạnh nhau để xác định mô hình nào tốt hơn, vì sao và đánh đổi điều gì?
4. **Conclusion**: Rút ra kết luận dựa trên bằng chứng định lượng, không dựa trên cảm giác.

Bài viết giữ nguyên cấu trúc **5 Task** và **Additional Experiment**, không gộp chúng thành một phần.

> **Cập nhật phương pháp luận quan trọng (Selection Fairness & Duplicates):**  
> Ở phiên bản notebook trước, Task 5 chọn mô hình theo **Macro-F1** từ một nhóm nhỏ 7 cấu hình (Task 3–4), trong khi Additional Experiment chọn theo **Accuracy** từ **47 cấu hình**. Như vậy chưa phải phép so sánh công bằng giữa hai tiêu chí lựa chọn. Trong bản cập nhật này, cả hai tiêu chí đều được chạy trên **cùng tập 47 cấu hình**, đồng thời điều tra triệt để nguồn gốc **68 dòng trùng lặp** và chạy **Deduplication Sensitivity Check**.

---

## 1. Task 1 – Data Acquisition & Data Preparation

**Mục tiêu:** Tải tập dữ liệu chính thức từ UCI, đọc định dạng ARFF, tách Features (`X`) khỏi Target (`y`) và kiểm tra chất lượng dữ liệu.

### 1.1. Code Analysis

```python
with urllib.request.urlopen(UCI_ZIP_URL, timeout=60) as response:
    archive_bytes = response.read()
with zipfile.ZipFile(io.BytesIO(archive_bytes)) as archive:
    arff_bytes = archive.read("DryBeanDataset/Dry_Bean_Dataset.arff")
records, _ = arff.loadarff(io.StringIO(arff_bytes.decode("utf-8")))
df = pd.DataFrame(records)
for column in df.select_dtypes(include=["object"]).columns:
    df[column] = df[column].str.decode("utf-8")
target = "Class"
X = df.drop(columns=target)
y = df[target]
dup_by_class = df[df.duplicated()][target].value_counts().sort_index()
```

Luồng xử lý diễn ra hoàn toàn trong RAM: `urlopen()` tải tệp ZIP từ UCI $\rightarrow$ `BytesIO()` + `ZipFile()` giải nén tệp `.arff` $\rightarrow$ `decode("utf-8")` + `arff.loadarff()` chuyển thành bảng dữ liệu $\rightarrow$ giải mã nhãn bytes về chuỗi UTF-8 $\rightarrow$ tách `X` (16 features kiểu `float64`) và `y` (`Class`).

### 1.2. Result Interpretation

| Thuộc tính | Kết quả đo được |
| :--- | :--- |
| **Total samples** | 13,611 |
| **Total columns** | 17 (16 input features + 1 target `Class`) |
| **Missing cells** | 0 |
| **Duplicate rows** | **68** (100% thuộc lớp `HOROZ`) |

Đây là bài toán **Supervised Learning** phân loại **7 giống đậu khô** (`BARBUNYA`, `BOMBAY`, `CALI`, `DERMASON`, `HOROZ`, `SEKER`, `SIRA`) trên dữ liệu dạng bảng 2D (không phải Computer Vision trực tiếp trên ảnh RGB). Việc kiểm tra cho thấy cả 68 dòng trùng lặp dư thừa đều nằm ở lớp `HOROZ`; chưa xóa vội trước khi xác minh liệu chúng có cắt qua ranh giới train/test hay không.

---

## 2. Task 2 – Exploratory Data Analysis (EDA)

**Mục tiêu:** Hiểu phân bố 7 lớp và mối quan hệ hình học cơ bản trước khi huấn luyện.

### 2.1. Code Analysis

```python
class_counts = y.value_counts().sort_index()
class_summary = pd.DataFrame({
    "Count": class_counts,
    "Percentage": 100 * class_counts / len(y)
})
fig, axes = plt.subplots(1, 2, figsize=(15, 5))
class_counts.plot(kind="bar", ax=axes[0], color="#3977a8")
for label, group in df.groupby(target):
    axes[1].scatter(group["Area"], group["Perimeter"], s=8, alpha=.35, label=label)
```

Code thống kê tần suất từng lớp và vẽ 2 biểu đồ song song: phân bố số lượng theo lớp và biểu đồ phân tán `Area` vs `Perimeter`.

### 2.2. Result Interpretation

![Phân bố 7 lớp và biểu đồ Area vs Perimeter](/images/dry-bean/cell05_eda.png)

| Class | Count | Percentage (%) |
| :--- | :---: | :---: |
| BARBUNYA | 1,322 | 9.71% |
| BOMBAY | 522 | 3.84% |
| CALI | 1,630 | 11.98% |
| **DERMASON** | **3,546** | **26.05%** |
| HOROZ | 1,928 | 14.17% |
| SEKER | 2,027 | 14.89% |
| SIRA | 2,636 | 19.37% |

- **Mất cân bằng lớp (~6.79 lần):** `DERMASON` chiếm 26.05% trong khi `BOMBAY` chỉ chiếm 3.84%.
- **Tại sao điều này quan trọng?** Nếu chỉ nhìn Accuracy, mô hình có thể dự đoán tốt các lớp đông mẫu nhưng bỏ sót lớp thiểu số. Do đó phải dùng song hành **Macro-F1** ($\text{Macro-F1} = \frac{1}{7}\sum_{i=1}^7 \text{F1}_i$) để chấm công bằng cả 7 lớp.

---

## 3. Data Splitting – Chia Dữ Liệu & Đo Duplicate Overlap

### 3.1. Code Analysis

```python
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.20, random_state=42, stratify=y
)
cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)
cv_splits = list(cv.split(X_train, y_train))
```

Code chia dữ liệu thành 2 tầng: giữ lại 20% làm **Test set** (`stratify=y`) và chia 80% **Training set** thành 3 folds `StratifiedKFold` cố định (`cv_splits`) để mọi thí nghiệm sau dùng chung mặt bằng so sánh. Đồng thời kiểm tra giao thoa trùng lặp giữa `X_train` và `X_test`.

### 3.2. Result Interpretation

- **Training:** 10,888 mẫu (80.00%) | **Testing:** 2,723 mẫu (20.00%). Tỷ lệ 7 lớp giữa Full / Train / Test lệch tối đa không quá 0.02 điểm %.
- **Duplicate overlap:** Có đúng **23/2,723 mẫu test (0.84%)** trùng khớp hoàn toàn cả 16 features lẫn nhãn `HOROZ` với tập train (`exact_overlap = 23`, `feature_overlap = 23`, 0 xung đột nhãn). Tác động của 23 mẫu này sẽ được kiểm chứng ở cuối Task 5.

---

## 4. Task 3 – Build and Compare Classifiers

### 4.1. Code Analysis

```python
models = {
    "k-NN (scaled, k=5)": make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5)),
    "Logistic Regression (scaled)": make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)),
    "Linear SVM (scaled, C=1)": make_pipeline(StandardScaler(), SVC(kernel="linear", C=1)),
}
```

Tất cả mô hình đều đặt `StandardScaler()` bên trong `make_pipeline(...)` để scaler chỉ ước lượng $(\mu, \sigma)$ trên 2 training folds của mỗi vòng CV, ngăn chặn hoàn toàn data leakage.

### 4.2. Result Interpretation & Model Comparison

| Model | CV Accuracy | CV Macro-F1 | Mean Fit Time (s) | Train Macro-F1 |
| :--- | :---: | :---: | :---: | :---: |
| k-NN (scaled, $k=5$) | 0.9218 | 0.9345 | 0.0229 | 0.9508 |
| Logistic Regression (scaled) | 0.9244 | 0.9359 | 0.1109 | 0.9378 |
| **Linear SVM (scaled, $C=1$)** | **0.9272** | **0.9382** | 0.1684 | 0.9404 |

- **k-NN ($k=5$):** Fit nhanh nhất (lazy learning) nhưng Train Macro-F1 (0.9508) cao hơn CV Macro-F1 (0.9345) tới 1.63 điểm %, cho thấy mức độ khớp sát tập train cao hơn.
- **Logistic Regression:** Ổn định với khoảng cách Train–CV nhỏ (0.19 điểm %).
- **Linear SVM ($C=1$):** Dẫn đầu cả Accuracy và Macro-F1 trong nhóm 3 baseline, đánh đổi thời gian huấn luyện cao hơn nhẹ.

**Conclusion Task 3:** Linear SVM ($C=1$) là baseline tốt nhất trong 3 thuật toán ban đầu, tạo cơ sở để chuyển sang các thí nghiệm kiểm soát ở Task 4.

---

## 5. Task 4 – Controlled Experiments

Mỗi thí nghiệm trong Task 4 chỉ thay đổi **một yếu tố duy nhất**, giữ nguyên thuật toán/dữ liệu/3 folds `cv_splits`.

### Experiment 1 – Effect of Feature Scaling on k-NN

- **Code Analysis:** So sánh `KNeighborsClassifier(n_neighbors=5)` khi không chuẩn hóa và khi đi qua `StandardScaler()`.
- **Result Interpretation:**

| Configuration | Mean Accuracy | Mean Macro-F1 |
| :--- | :---: | :---: |
| Without scaling | 0.7036 | 0.7047 |
| With `StandardScaler` | 0.9218 | 0.9345 |
| **Improvement** | **+0.2182 (+21.82 pp)** | **+0.2298 (+22.98 pp)** |

![Tác động của StandardScaler lên k-NN](/images/dry-bean/cell15_knn_scaling.png)

- **Model Comparison & Conclusion:** Do khoảng cách Euclidean bị `Area` (hàng chục nghìn đến 254,616) áp đảo so với `ShapeFactor2` ($\approx 0.0017$), chuẩn hóa thang đo mang lại bước nhảy **+21.82 điểm % Accuracy** và **+22.98 điểm % Macro-F1**. Kết luận: Feature Scaling là yếu tố sống còn với k-NN trên tập Dry Bean.

### Experiment 2 – Linear SVM Hyperparameter Tuning

- **Code Analysis:** Quét $C \in \{0.01, 0.1, 1, 10\}$ cho `SVC(kernel="linear")` kèm `StandardScaler()`.
- **Result Interpretation:**

| $C$ | Regularization | Mean Accuracy | Mean Macro-F1 |
| :---: | :--- | :---: | :---: |
| 0.01 | Mạnh (margin rộng) | 0.9204 | 0.9326 |
| 0.10 | Khá mạnh | 0.9268 | 0.9381 |
| 1.00 | Trung bình (baseline) | 0.9272 | 0.9382 |
| **10.00** | **Nhẹ hơn (phạt lỗi nặng)** | **0.9276** | **0.9387** |

![Linear SVM: C vs Mean CV Macro-F1](/images/dry-bean/cell18_svm_c.png)

- **Model Comparison & Conclusion:** $C=10$ cải thiện nhẹ so với $C=1$ (+0.05 điểm % Macro-F1) nhưng đường cong đã bão hòa quanh ~92.76% Accuracy, gợi ý rằng ranh giới tuyến tính đang chạm trần biểu diễn.

---

## 6. Additional Experiment – Extended Classifier Search (47 Configurations)

### 6.1. Code Analysis

Mở rộng tìm kiếm sang **47 cấu hình** thuộc **7 họ mô hình** trên cùng `cv_splits` (với `threadpool_limits(limits=1)` và `n_jobs=3`): k-NN (16), Logistic Regression (5), Linear SVM (5), **RBF SVM** (9), Random Forest (4), Extra Trees (4) và HistGradientBoosting (4). Điểm khác biệt then chốt của RBF SVM là kernel phi tuyến $K(x, z) = \exp(-\gamma \|x - z\|^2)$.

### 6.2. Result Interpretation & Model Comparison

| Family | Best Configuration | CV Accuracy | CV Macro-F1 |
| :--- | :--- | :---: | :---: |
| **RBF SVM** | **$C=10, \gamma=\text{scale}$ (Candidate #30)** | **0.93305** | **0.94402** |
| Linear SVM | $C=100$ | 0.92790 | 0.93855 |
| Logistic Regression | $C=100$ | 0.92662 | 0.93813 |
| k-NN | $k=15$, `weights=distance` | 0.92597 | 0.93713 |
| HistGradientBoosting | `max_iter=100`, `leaves=31` | 0.92588 | 0.93849 |
| Extra Trees | `max_features=1.0`, `leaf=2` | 0.92386 | 0.93543 |
| Random Forest | `max_features=sqrt`, `leaf=2` | 0.92212 | 0.93349 |

![So sánh 7 họ mô hình trên 47 cấu hình](/images/dry-bean/cell21_47_families.png)

**Conclusion Additional Experiment:** So với mốc tốt nhất của Task 4 (`Linear SVM C=10`, CV Accuracy 0.92763), **RBF SVM ($C=10, \gamma=\text{scale}$)** đạt **0.93305 $\pm$ 0.00504** (+0.542 điểm %, hay +0.58% tương đối) và CV Macro-F1 **0.94402**. Ranh giới phi tuyến phù hợp hơn với cấu trúc dữ liệu Dry Bean trong thí nghiệm này.

---

## 7. Task 5 – Fair Model Selection, Final Evaluation & Error Analysis

### 7.1. Code Analysis: Sửa tính công bằng lựa chọn trên cùng 47 candidates

Thay vì so sánh một mô hình chọn theo Macro-F1 từ 7 cấu hình với một mô hình chọn theo Accuracy từ 47 cấu hình, cả hai tiêu chí nay được đặt lên **cùng một tập 47 ứng viên**:

```python
best_accuracy_row = max(
    accuracy_search_rows,
    key=lambda r: (r["mean_accuracy"], r["mean_macro_f1"])
)
best_macro_f1_row = max(
    accuracy_search_rows,
    key=lambda r: (r["mean_macro_f1"], r["mean_accuracy"])
)
```

Kết quả thực thi xác nhận: **cả Accuracy và Macro-F1 đều đồng thuận chọn Candidate #30 (`RBF SVM C=10, gamma=scale`)** (`agree = True`). Đồng thời giữ lại **Task 3–4 Baseline Winner (`Linear SVM C=10`)** để đối chiếu trực tiếp trên tập Test 2,723 mẫu.

### 7.2. Result Interpretation & Model Comparison trên Test Set

| Tiêu chí | Linear SVM ($C=10$) — Baseline Pool | RBF SVM ($C=10, \gamma=\text{scale}$) — Fair 47-Pool Consensus |
| :--- | :---: | :---: |
| CV Accuracy / Macro-F1 | 0.9276 / 0.9387 | **0.9331** / **0.9440** |
| Train Accuracy / Macro-F1 | 0.9307 / 0.9419 | 0.9397 / 0.9505 |
| **Test Accuracy** | 0.9221 (2,511 / 2,723) | **0.9243** (2,517 / 2,723) |
| **Test Macro-F1** | 0.9340 | **0.9361** |
| Train–Test Macro-F1 Gap | **0.0079** (0.79 pp) | 0.0144 (1.44 pp) |

RBF SVM thắng cả Test Accuracy (**+0.22 pp**, thêm 6 ca đúng) lẫn Test Macro-F1 (**+0.21 pp**), đánh đổi mức Train–Test gap nhỉnh hơn một chút (1.44 pp vs 0.79 pp, vẫn trong vùng tổng quát hóa an toàn).

### 7.3. Error Analysis & Giải mã từ 16 đặc trưng

![So sánh Confusion Matrix trên tập Test](/images/dry-bean/cell27_cm_comparison.png)

| Class | RBF SVM Precision | RBF SVM Recall | RBF SVM F1 | Support |
| :--- | :---: | :---: | :---: | :---: |
| BARBUNYA | 0.93 | 0.91 | 0.92 | 265 |
| **BOMBAY** | **1.00** | **1.00** | **1.00** | 104 |
| CALI | 0.94 | 0.94 | 0.94 | 326 |
| DERMASON | 0.91 | 0.92 | 0.92 | 709 |
| HOROZ | 0.96 | 0.96 | 0.96 | 386 |
| SEKER | 0.94 | 0.95 | 0.95 | 406 |
| **SIRA** | **0.87** | **0.86** | **0.87** | 527 |

- **BOMBAY đạt F1 = 1.00 (104/104)** dù chỉ chiếm 3.84% dữ liệu vì `Area` trung bình của nó là $173{,}485 \pm 23{,}328$, tách biệt hơn $4\sigma$ so với lớp lớn thứ nhì là `CALI` ($75{,}538 \pm 9{,}380$).
- **Nút thắt `SIRA` $\leftrightarrow$ `DERMASON`:** Cả hai mô hình đều vấp lỗi lớn nhất ở cặp này (Linear SVM: 54 + 47 = 101 ca; RBF SVM: 53 + 43 = 96 ca). Phân tích sâu 16 đặc trưng cho thấy `SIRA` và `DERMASON` chồng lấn mạnh về hình dạng (`AspectRation` $1.570$ vs $1.490$, `Compactness` $0.797$ vs $0.819$) và có tới **21 cặp đặc trưng đa cộng tuyến $|r| \ge 0.90$**. Theo Koklu & Özkan (2020), tập 16 biến hình học 2D thiếu chiều dày hạt (trục thứ 3) và kết cấu bề mặt để tách triệt để hai giống này.

![Ma trận tương quan Pearson 16 đặc trưng](/images/dry-bean/eda_correlation_heatmap.png)

![Phân bố đặc trưng theo lớp BOMBAY vs SIRA-DERMASON](/images/dry-bean/eda_class_feature_boxplots.png)

### 7.4. Deduplication Sensitivity Check (68 dòng trùng lặp `HOROZ`)

Chạy lại kiểm chứng trên 13,543 mẫu duy nhất sau khi loại bỏ 68 dòng `HOROZ` trùng lặp (Test = 2,709 mẫu, `stratify=y_dedup`, `random_state=42`):

| Model | Original Test Acc | Dedup Test Acc | Original Test Macro-F1 | Dedup Test Macro-F1 |
| :--- | :---: | :---: | :---: | :---: |
| Linear SVM ($C=10$) | 0.9221 | 0.9206 (-0.15 pp) | 0.9340 | 0.9311 (-0.29 pp) |
| **RBF SVM ($C=10, \gamma=\text{scale}$)** | **0.9243** | **0.9236** (-0.07 pp) | **0.9361** | **0.9347** (-0.14 pp) |

![Kiểm chứng độ nhạy khử trùng lặp](/images/dry-bean/dedup_sensitivity.png)

23 mẫu trùng lặp qua biên train/test chỉ làm xê dịch nhẹ 0.07–0.29 điểm % và **không làm thay đổi thứ hạng mô hình**: RBF SVM vẫn vượt Linear SVM ở cả Accuracy (+0.30 pp) lẫn Macro-F1 (+0.36 pp).

---

## 8. Kết Luận Nghiên Cứu Tổng Thể

| Giai đoạn | Mô hình dẫn đầu | CV Accuracy | CV Macro-F1 |
| :--- | :--- | :---: | :---: |
| Task 4 – Exp 1 (No scaling) | k-NN ($k=5$, unscaled) | 0.7036 | 0.7047 |
| Task 3 – Baseline | Linear SVM ($C=1$, scaled) | 0.9272 | 0.9382 |
| Task 4 – Exp 2 (Tuning $C$) | Linear SVM ($C=10$, scaled) | 0.9276 | 0.9387 |
| **Additional Experiment & Fair Task 5** | **RBF SVM ($C=10, \gamma=\text{scale}$)** | **0.9331** | **0.9440** |

Bốn kết luận thực nghiệm dựa trên bằng chứng từ toàn bộ pipeline:
1. **Preprocessing matters:** `StandardScaler` cải thiện k-NN tới +21.82 điểm % Accuracy, lớn hơn nhiều so với việc đổi họ thuật toán khi đã chuẩn hóa.
2. **Hyperparameter tuning matters:** Tăng $C$ lên 10 giúp Linear SVM vượt baseline $C=1$, nhưng chạm trần tuyến tính quanh ~92.76%.
3. **Non-linear boundary wins:** Mở rộng sang 47 cấu hình chứng minh RBF SVM ($C=10, \gamma=\text{scale}$) vượt Linear SVM trên cả CV, Test lẫn tập dữ liệu đã khử trùng lặp.
4. **Fair metric consensus:** Khi đánh giá công bằng trên cùng 47 cấu hình, cả Accuracy và Macro-F1 đều đồng thuận tuyệt đối về Candidate #30 (`RBF SVM C=10, gamma=scale`).
