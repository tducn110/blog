---
title: "0004. Median of Two Sorted Arrays — Từ Sai Lầm O(log n) Của std::map, Merge O(m+n) Đến Binary Search Partition"
description: "Nhật ký chinh phục bài Hard đầu tiên: phân biệt chi phí 1 thao tác std::map với Big-O toàn bài, hoàn thành Two Pointers Merge O(m+n), đối mặt Restrictions Check và xây dựng nền tảng Binary Search trên vách ngăn."
track: "leetcode"
kind: "problem"
problemId: "0004"
difficulty: "Hard"
status: "In Progress"
attempts: 4
complexity: "O(m + n) Verified · Target O(log(min(m, n)))"
patterns: ["Two Pointers Merge","Binary Search on Partition"]
tags: ["LeetCode","DSA","Cpp","BinarySearch","TwoPointers","DivideAndConquer"]
publishDate: 2026-12-17T19:20:00+07:00
order: 5
recommendedFont: "sans"
lang: "vi"
---
- **Ngày bắt đầu:** 17/12/2026
- **Trạng thái:** Đang làm
- **Mục lục:** [README.md](/learnings/leetcode/overview) | **Lý thuyết nền:** [0000-core-theory-and-patterns.md](/learnings/leetcode/0000-core-theory-and-patterns)

> **Learning Contract (Quy ước học tập)**
>
> 1. **Đọc Constraints trước khi làm:** Xác định rõ Input, Output, giới hạn kích thước và yêu cầu Big-O (lưu ý LeetCode có thể bật **Restrictions Check**).
> 2. **Tự phân tích & tự code trước:** Bạn nêu cách hiểu hiện tại và gửi code tự viết (kể cả khi chưa chạy được).
> 3. **Học từ sai lầm theo 3 trục:** Lưu nguyên văn mọi lần code sai, chỉ rõ **bạn đang hiểu thế nào -> vì sao sai -> đang nhầm với khái niệm gì -> cách khắc phục**, tách bạch 3 trục **Lý thuyết / Syntax / Thuật toán**.
> 4. **Không đưa code giải sẵn:** Chỉ giải thích bản chất, mental model bằng lời và syntax rời từng mảnh để bạn tự ghép.
> 5. **Điều kiện hoàn thành (Done):** Chỉ lưu code hoàn chỉnh và đánh dấu **Done** sau khi bạn tự viết và submit **Accepted** (qua cả Test cases lẫn Restrictions Check) trên LeetCode.

---

## 1. Cách hiểu ban đầu của bạn
- Khai báo `map<int, int> mp;`.
- **Nguồn gốc suy nghĩ (rất đáng ghi nhận vì biết liên hệ bài cũ):**
  - Nhớ lại ghi chú ở bài 0001: *"`map`: Cây tìm kiếm nhị phân cân bằng, tự sắp xếp theo key, tra cứu `O(log n)`."*
  - Thấy bài 0004 yêu cầu độ phức tạp **`O(log(m + n))`** và làm việc với 2 mảng đã sắp xếp -> liên tưởng rằng phải dùng `map` rồi "nhân 2 cái `map` lại với nhau".

---

## 2. Nhật ký các lần code sai & Phân tích 3 trục (Lý thuyết / Syntax / Thuật toán)

### Lần 1 — Code khởi đầu (nhầm Big-O của 1 thao tác `map` với Big-O toàn thuật toán)
```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
            map<int, int> mp;

        }
    }
};
```
- **Lỗ hổng Lý thuyết & Big-O (mấu chốt của lần nhầm này):**
  1. **Nhầm `O(log n)` của 1 thao tác `map` với `O(log(m + n))` của cả thuật toán:**
     - `map` chỉ tốn `O(log k)` cho **MỘT lần chèn hoặc tra cứu**.
     - Nếu bạn chèn toàn bộ `m + n` phần tử của 2 mảng vào `map`, bạn phải làm `m + n` lần chèn -> tổng độ phức tạp là **`O((m + n) log(m + n))`**, chậm hơn rất nhiều so với `O(log(m + n))` (và còn chậm hơn cả Merge `O(m + n)`).
     - Để **cả bài toán** chỉ chạy `O(log(m + n))`, bạn thậm chí **không được phép duyệt hết mảng** (duyệt hết đã là `O(m + n)`). Duy nhất thuật toán **chia đôi không gian tìm kiếm ở mỗi bước — Binary Search (Tìm kiếm nhị phân)** mới làm được `O(log(m + n))` (ví dụ `m + n = 2000` chỉ mất khoảng `11` bước chia đôi).
  2. **Nhầm ký hiệu `O(log(m + n))` với phép nhân 2 `map` & nhầm khái niệm Median:**
     - `O(log(m + n))` là thước đo tốc độ theo tổng độ dài `m + n`, không phải nhân 2 cấu trúc dữ liệu.
     - Bài này **không nhân** 2 mảng mà là **gộp (merge)** theo thứ tự tăng dần (hoặc chia đôi bằng vách ngăn) để tìm **trung vị (Median)** đứng chính giữa.
  3. **Vì sao không dùng `map`:**
     - `map` lưu cặp `key -> value`, **không hỗ trợ lấy phần tử thứ `k` đứng giữa** bằng chỉ số (`mp[total/2]` là tra theo *key*, không phải theo *vị trí*).
     - `map` không cho trùng `key`, trong khi hai mảng hoàn toàn có thể chứa các số trùng nhau (ví dụ `[1, 2]` và `[1, 2]`).
     - Trong C++ không tồn tại phép nhân 2 `map`.
  4. **Kiểu trả về `double` (bẫy chia nguyên trong C++):**
     - Trong C++, `int / int` sẽ bị **cắt mất phần thập phân** (`(2 + 3) / 2` ra `2`, sai!).
     - Phải chia cho **`2.0`** (ví dụ `(a + b) / 2.0`) để ép sang phép chia số thực `double` ra `2.5`.
- **Lỗ hổng Syntax:**
  - Dư 1 dấu `}` đóng và thiếu `return` cuối hàm.
- **Lỗ hổng Thuật toán:**
  - Chưa tận dụng giả thiết quý nhất của đề: **cả `nums1` và `nums2` đều ĐÃ ĐƯỢC SẮP XẾP TĂNG DẦN sẵn**.

### Lần 2 — Trộn lẫn syntax của bài 0001 (`vector`), 0002 (Linked List) và 0003 (`string`)
```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        int m=nums1.length;
        int n=nums2.length;
        int next= *nums1;
        int val= *nums2;
        vector<int>& merge=
        }
    }
};
```
- **Lỗ hổng Lý thuyết & Syntax (lẫn kiến thức giữa 3 cấu trúc dữ liệu):**
  1. **`nums1.length`:** Nhầm từ `string` (bài 0003). `vector` **không có `.length`**, chỉ có **`.size()`** -> `int m = nums1.size();`, `int n = nums2.size();`. *(Mẹo: dùng `.size()` cho cả `vector` lẫn `string` để không bao giờ nhầm.)*
  2. **`int next = *nums1; int val = *nums2;`:** Nhầm từ Linked List (bài 0002) và con trỏ `*`. `nums1`, `nums2` là `vector` (mảng đánh số `0, 1, 2...`), không phải con trỏ hay Linked List. Chỉ cần 2 biến chỉ số nguyên `int i = 0; int j = 0;` và truy cập bằng `nums1[i]`, `nums2[j]`.
  3. **`vector<int>& merge =`:** Tạo một `vector` mới rỗng thì **không có `&`** và **không có `=`** -> chỉ viết `vector<int> merged;`. (Dấu `&` chỉ dùng khi khai báo tham chiếu tới biến có sẵn, như tham số hàm.)
  4. **Cách Merge trong C++:** Không có 1 lệnh gộp trực tiếp `nums1 + nums2`; phải dùng vòng `while` kết hợp `merged.push_back(...)` để nhặt từng phần tử nhỏ hơn từ `nums1[i]` và `nums2[j]` bỏ vào `merged`.

### Lần 3 — Đã ghép được khung Merge + Median, thiếu 2 vòng vét phần thừa & lỗi typo/syntax nhỏ
```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        vector<int> merged;
        int i=0;
        int j=0;
        int m=nums1.length();
        int n=nums2.length();
        while(i<m&&j<n){
            if nums1[i]<=nums2[j]{
                merged.push_back(nums1[i]);
                i++;
            }
            else {
                merged.pushback(nums2[j]);
                j++;
            }
        }
    int total =merged.size();
    if(total%2==1){
        return merged[total/2];
    } else {
        return (merged[total/2-1]+merge[total/2])/2.0;
    }
        }
    }
};
```
- **Tiến bộ lớn:** Khai báo `vector<int> merged;`, 2 con trỏ `i`, `j`, vòng `while` so sánh và công thức tính Median (kể cả `/ 2.0`) đã chuẩn.
- **Lỗ hổng Thuật toán (quan trọng):**
  - Thiếu 2 vòng `while (i < m)` và `while (j < n)` ngay sau vòng `while (i < m && j < n)`. Vì khi 1 mảng hết trước, các phần tử còn lại của mảng kia bị bỏ quên không được đưa vào `merged` (ví dụ `[1,3]` và `[2]` bị sót số `3`).
- **Lỗ hổng Syntax & Typo:**
  - `nums1.length()` / `nums2.length()`: `vector` chỉ có `.size()`, không có `.length()`.
  - `if nums1[i] <= nums2[j]`: thiếu ngoặc tròn `if (...)`.
  - `merged.pushback(...)`: thiếu dấu gạch dưới -> `merged.push_back(...)`.
  - `merge[total/2]`: sai tên biến -> `merged[total/2]`.
  - Dư 1 dấu `}` đóng ở cuối hàm.

### Lần 4 — Wrong Answer ở Case 1 (`[1,3]` và `[2]` ra `3.0` thay vì `2.0`)
- **Nguyên nhân:** Đặt 2 vòng `while (i < m)` và `while (j < n)` **BÊN TRONG** dấu `{ }` của vòng `while (i < m && j < n)` (dấu `}` đóng vòng `while` đầu bị đặt tận dưới cùng sau cả 2 vòng vét).
- **Trace lỗi trên `[1, 3]` và `[2]`:**
  1. Lượt 1: so sánh `1 <= 2` -> đẩy `1` vào `merged`, tăng `i = 1`.
  2. Chưa kịp quay lại so sánh `3` với `2` thì dính ngay `while (i < m)` nằm bên trong -> đổ luôn `3` vào -> `merged = [1, 3]`.
  3. Chạy tiếp `while (j < n)` -> đổ `2` vào -> `merged = [1, 3, 2]` (mất thứ tự tăng dần!) -> lấy phần tử giữa bị ra **`3`** thay vì **`2`**.
- **Cách sửa:** Đóng dấu `}` của `while (i < m && j < n)` **ngay sau nhánh `else`**, để 2 vòng `while (i < m)` và `while (j < n)` đứng **bên ngoài** (chỉ chạy sau khi 1 trong 2 mảng đã hết hẳn).

### Kết quả Bước 1 (`O(m + n)` Merge) — PASS test cases nhưng gặp `Restrictions Failed`
- **Test cases:** Đã chạy **Accepted (0 ms)** qua các test case mẫu.
- **Thông báo khi Submit:** `Restrictions Failed — Line 9: The while loop merges the two arrays, resulting in O(m + n) time complexity, which violates the O(log(m + n)) requirement.`
- **Ý nghĩa:** Code Merge `O(m + n)` của bạn **đúng 100% về mặt logic**, nhưng hệ thống LeetCode bật **Restrictions Check** ép buộc phải làm đúng yêu cầu Hard **`O(log(m + n))`** (không được dùng vòng lặp duyệt/merge toàn bộ mảng).

---

## 3. Lý thuyết cốt lõi cần nắm trước khi làm bài này

### 3.1. Median (Trung vị) là gì?
Giả sử sau khi gộp `nums1` và `nums2` lại thành 1 mảng tăng dần `merged` có độ dài `total = m + n`:
- **Nếu `total` là số LẺ (`total % 2 == 1`):**
  - Median là đúng **1 phần tử đứng chính giữa**: `merged[total / 2]`.
  - Ví dụ: `[1, 2, 3]` (`total = 3`) -> `merged[1] = 2.0`.
- **Nếu `total` là số CHẴN (`total % 2 == 0`):**
  - Median là **trung bình cộng của 2 phần tử đứng giữa**: `(merged[total / 2 - 1] + merged[total / 2]) / 2.0`.
  - Ví dụ: `[1, 2, 3, 4]` (`total = 4`) -> `(merged[1] + merged[2]) / 2.0 = (2 + 3) / 2.0 = 2.5`.

### 3.2. Big-O cốt lõi & Constraints (Luật chơi của bài 0004)
- **Constraints:**
  - `0 <= m <= 1000`, `0 <= n <= 1000`, `1 <= m + n <= 2000`: 1 trong 2 mảng **có thể rỗng** (`m = 0` hoặc `n = 0`), nhưng tổng luôn `>= 1`.
  - `-10^6 <= nums1[i], nums2[i] <= 10^6`: giá trị có thể âm; vừa gọn trong kiểu `int`.
  - **Yêu cầu bắt buộc (Restrictions Check trên LeetCode):** **`O(log(m + n))`**.
- **Phân biệt Big-O 3 hướng tiếp cận (bài học quan trọng):**
  - Bỏ hết vào `map`: mỗi lần chèn tốn `O(log k)`, chèn `m + n` số tốn **`O((m + n) log(m + n))`** -> chậm nhất và không tra được phần tử giữa theo index.
  - Gộp bằng Two Pointers (Merge): duyệt mỗi phần tử 1 lần -> **`O(m + n)`** (đúng logic nhưng bị LeetCode Restrictions Check chặn).
  - Binary Search trên vách ngăn (Partition): không duyệt mảng, mỗi bước chặt đôi khoảng tìm kiếm trên mảng ngắn hơn -> **`O(log(min(m, n)))`** (thỏa mãn tuyệt đối `O(log(m + n))`).
- **Chia nguyên vs Chia số thực `double` trong C++:**
  - `int / int` luôn làm tròn xuống thành số nguyên (`(2 + 3) / 2 == 2`).
  - Muốn kết quả thập phân `double`, phải có ít nhất 1 toán hạng là số thực: `(a + b) / 2.0`.

### 3.3. Nền tảng Binary Search (Tìm kiếm nhị phân) & Lộ trình 2 bước
- **Bản chất Binary Search:** Áp dụng khi không gian tìm kiếm đã sắp xếp / có tính đơn điệu. Luôn duy trì đoạn `[low .. high]`, mỗi bước thử điểm giữa `mid = (low + high) / 2` (hoặc `low + (high - low) / 2` để tránh tràn số khi `low, high` lớn), rồi loại bỏ thẳng **một nửa** không gian (`high = mid - 1` hoặc `low = mid + 1`) -> chỉ tốn `O(log N)` bước.
- **Kỹ thuật Two Pointers Merge (Bước 1 — `O(m + n)`):**
  - Tưởng tượng 2 hàng đã xếp tăng dần với 2 chỉ số `i = 0`, `j = 0` và `vector<int> merged;`:
  - Vòng `while (i < m && j < n)` nhặt số nhỏ hơn bỏ vào `merged`.
  - **Bắt buộc đóng `}` của `while (i < m && j < n)` trước**, rồi mới viết 2 vòng `while (i < m)` và `while (j < n)` bên ngoài để vét nốt phần thừa (nếu nhét bên trong sẽ phá vỡ thứ tự tăng dần).
- **Kỹ thuật Binary Search trên vách ngăn — Partition (Bước 2 — `O(log(min(m, n)))`):**
  1. **Tại sao phải Binary Search trên mảng ngắn hơn (`m <= n`)?**
     - Nếu `m > n`, khi `i` lớn thì `j = (m + n + 1) / 2 - i` có thể bị **âm** (hoặc khi `i` nhỏ thì `j > n`) -> lỗi truy cập ngoài vùng nhớ! Đảm bảo `m <= n` sẽ đảm bảo luôn có `0 <= j <= n`.
  2. **Tại sao công thức nửa trái là `half = (m + n + 1) / 2`?**
     - Khi `m + n` **chẵn** (vd `4`): `(4 + 1) / 2 = 2` -> Nửa Trái có 2, Nửa Phải có 2 -> Median = `(max(left1, left2) + min(right1, right2)) / 2.0`.
     - Khi `m + n` **lẻ** (vd `3`): `(3 + 1) / 2 = 2` -> Nửa Trái có 2, Nửa Phải có 1 -> phần tử chính giữa nằm ở **cuối Nửa Trái** -> Median = `max(left1, left2)`.
  3. **Vai trò của lính canh (Sentinel) `INT_MIN` và `INT_MAX`:**
     - Khi vách ngăn nằm ở mép trái (`i == 0` hoặc `j == 0`, không có phần tử bên trái), dùng `INT_MIN` (âm vô cực) để điều kiện `left <= right` luôn đúng và không ảnh hưởng tới `max(left1, left2)`.
     - Khi vách ngăn nằm ở mép phải (`i == m` hoặc `j == n`, không có phần tử bên phải), dùng `INT_MAX` (dương vô cực) để điều kiện `left <= right` luôn đúng và không ảnh hưởng tới `min(right1, right2)`.
  4. **Các bước chạy trong `while (low <= high)`:**
     - `i = (low + high) / 2;`, `j = (m + n + 1) / 2 - i;`
     - Lấy 4 số sát vách: `left1`, `right1`, `left2`, `right2`.
     - Nếu `left1 <= right2 && left2 <= right1` -> trúng vách ngăn, trả về Median theo chẵn/lẻ.
     - Nếu `left1 > right2` -> lấy quá nhiều số lớn ở `nums1`, kéo sang trái: `high = i - 1;`.
     - Ngược lại (`left2 > right1`) -> lấy quá ít ở `nums1`, kéo sang phải: `low = i + 1;`.

---

## 4. Syntax C++ đầy đủ cần nhớ cho bài này
- **Chung & Bước 1 (Merge):**
  - Tạo vector mới rỗng (không có `&`): `vector<int> merged;`
  - Lấy kích thước vector (không dùng `.length()`): `int m = nums1.size();`, `int n = nums2.size();`
  - Thêm phần tử vào cuối vector: `merged.push_back(nums1[i]);`
  - Kiểm tra chẵn / lẻ: `(m + n) % 2 == 1` (lẻ) hoặc `(m + n) % 2 == 0` (chẵn).
  - Chia ra số thực `double`: `(a + b) / 2.0` *(bắt buộc có `.0`)*.
- **Bước 2 (Binary Search trên vách ngăn — rời từng mảnh để bạn tự ghép):**
  - Đảm bảo `nums1` ngắn hơn bằng gọi đệ quy đổi chỗ: `if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);`
  - Khởi tạo khoảng tìm kiếm: `int low = 0, high = m;`
  - Vòng lặp Binary Search: `while (low <= high) { ... }`
  - Tính vị trí cắt: `int i = (low + high) / 2;` và `int j = (m + n + 1) / 2 - i;`
  - Toán tử 3 ngôi (ternary) lấy 4 số sát vách với `INT_MIN` / `INT_MAX`:
    - `int left1 = (i == 0) ? INT_MIN : nums1[i - 1];`
    - `int right1 = (i == m) ? INT_MAX : nums1[i];`
    - `int left2 = (j == 0) ? INT_MIN : nums2[j - 1];`
    - `int right2 = (j == n) ? INT_MAX : nums2[j];`
  - Lấy lớn nhất / nhỏ nhất: `max(left1, left2)` và `min(right1, right2)`.
  - Dòng `return 0.0;` dự phòng cuối hàm (sau dấu `}` đóng `while`).

---

## 5. Trạng thái
- [x] Hiểu rõ khái niệm Median và kỹ thuật Merge 2 mảng đã sắp xếp (Two Pointers)
- [x] Tự viết & pass test cases Bước 1 (`O(m + n)` — bị Restrictions Check chặn vì đề yêu cầu `O(log(m + n))`)
- [ ] (Bắt buộc để Submit) Hiểu và tự viết Bước 2 (`O(log(min(m, n)))` — Binary Search trên vách ngăn)

---

## 6. Code Bước 1 của bạn (`O(m + n)` Merge — đúng logic, lưu tham khảo)
```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        vector<int> merged;
        int i = 0;
        int j = 0;
        int m = nums1.size();
        int n = nums2.size();
        while (i < m && j < n) {
            if (nums1[i] <= nums2[j]) {
                merged.push_back(nums1[i]);
                i++;
            } else {
                merged.push_back(nums2[j]);
                j++;
            }
        }
        while (i < m) {
            merged.push_back(nums1[i]);
            i++;
        }
        while (j < n) {
            merged.push_back(nums2[j]);
            j++;
        }
        int total = merged.size();
        if (total % 2 == 1) {
            return merged[total / 2];
        } else {
            return (merged[total / 2 - 1] + merged[total / 2]) / 2.0;
        }
    }
};
```
