---
title: "0003. Longest Substring Without Repeating Characters — Sliding Window & Bí Mật 333ms vs 3ms"
description: "Nhật ký 4 lần thử bài 0003: phân biệt Substring với Subsequence, vì sao Sliding Window không phải Bubble Sort, chứng minh Amortized O(n) và giải thích chênh lệch hiệu năng Heap unordered_set vs Direct-Address ASCII 128."
track: "leetcode"
kind: "problem"
problemId: "0003"
difficulty: "Medium"
status: "Done"
attempts: 4
complexity: "O(n) Time · O(min(n, 128)) Space"
patterns: ["Sliding Window","unordered_set<char>","Direct-Address ASCII 128"]
tags: ["LeetCode","DSA","Cpp","SlidingWindow","String","HashSet"]
publishDate: 2026-12-17T18:46:00+07:00
order: 4
recommendedFont: "sans"
lang: "vi"
---
- **Ngày hoàn thành:** 17/12/2026
- **Trạng thái:** Done (`O(n)` với `unordered_set<char>`)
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
- Chưa rõ khái niệm **substring** là gì.
- Dự định duyệt chuỗi `s`, lấy ký tự đầu tiên đem so sánh với các ký tự khác; nếu thấy giống nhau thì lấy độ dài tại vị trí index đó rồi ghép lại.

---

## 2. Nhật ký các lần code sai & Phân tích 3 trục (Lý thuyết / Syntax / Thuật toán)

### Lần 1 — Code khởi đầu (chưa rõ khái niệm substring & syntax `string`)
```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        for(int i=0;i<s.length;i++){
             char temp
             // t dang hinh dung se duyet cai mang thoi xong roi dem tung char 1 so sanh voi cai mang s duoc nhap vao vi du string s se co bao nhieu char day roi sau day lay char dau tien dem di so sanh neu giong nhau thi trich xuat ra gia tri cua length tai vi tri index co san roi sau do ghep lai va t ch hieu sub string la gi va dong thoi moi phan tich duoc la ntn th vi ch hieu sub string 
            
        }
    }
};
```
- **Lỗ hổng Lý thuyết (Khái niệm đề bài):**
  - Chưa phân biệt **Substring** (chuỗi con **liên tiếp**) với **Subsequence** (dãy con có thể bỏ qua ký tự ở giữa để ghép lại).
  - Trong bài này, output là **`int`** — chỉ cần trả về **độ dài** của đoạn con dài nhất, không cần trả về chuỗi ký tự.
- **Lỗ hổng Syntax:**
  - `s.length` thiếu cặp ngoặc `()`: trong C++, `length()` (hoặc `size()`) là một **hàm (method)** của `string`, phải viết `s.length()` hoặc `s.size()`.
  - `char temp` thiếu dấu chấm phẩy `;` ở cuối lệnh.
  - Hàm trả về `int` nhưng chưa có câu lệnh `return`.
- **Lỗ hổng Thuật toán:**
  1. **Chỉ so sánh với ký tự đầu tiên là chưa đủ:** Ký tự bị lặp có thể xuất hiện ở bất kỳ đâu bên trong đoạn đang xét (ví dụ `"pwwkew"` có `'w'` lặp lại ngay ở giữa, không liên quan đến `'p'`).
  2. **Không được "ghép lại" các ký tự rời rạc:** Vì **Substring bắt buộc phải đứng liền nhau liên tiếp** trong chuỗi gốc `s`. Với `"pwwkew"`, đáp án đúng là `"wke"` (độ dài `3`), **không phải** `"pwke"` (độ dài `4`, vì nhảy cóc bỏ qua chữ `'w'`).

### Lần 2 — Hỏi về cách "di chuyển trong string", reset biến đếm và 2 vòng lặp
```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        for(int i=0;i<s.length();i++){
             char temp;
             unordered_set<char int> 
             if s[right] {
                temp=rights;
                // tuc la can 1 bien dem de vi du neu dich sang trai thi se luu lai 1 roi 2 neu ma la trung nhau thi tiep tuc giu nguyen vi tri va dat bien dem lai thanh 1 dung khong ? la 2 vong lap long nhau ? van de la t k biet syntax cua dich chuyen trong string
             }
        }
    }
};
```
- **Lỗ hổng Lý thuyết & Thuật toán:**
  1. **Cách "di chuyển trong string":** `string` giống hệt mảng ký tự đánh số `0 .. s.length() - 1`. Không có hàm đặc biệt để di chuyển — `left` và `right` chỉ là **2 biến số nguyên `int` lưu index**. Dịch sang phải 1 ô chỉ đơn giản là `right++` hoặc `left++`, đọc ký tự là `s[right]` hoặc `s[left]`.
  2. **Sai nếu reset biến đếm về `1` khi gặp trùng (ví dụ phản chứng `"dvdf"`):**
     - Duyệt `"d"` -> `"dv"` -> gặp `'d'` lần 2: nếu reset đếm về `1` (chỉ giữ `"d"` mới), bạn vứt mất `'v'`, nên gặp `'f'` chỉ ra `"df"` (dài 2), sai với đáp án đúng `"vdf"` (dài 3).
     - Cách đúng: chỉ kéo `left++` (và xóa `s[left]` khỏi `st`) cho tới khi bỏ được chữ `'d'` cũ, vẫn giữ lại `'v'`. Độ dài khung luôn tính trực tiếp bằng **`right - left + 1`**, không dùng biến đếm rời.
  3. **Về 2 vòng lặp lồng nhau (`for` ngoài, `while` trong):**
     - Vòng ngoài đẩy `right` từ `0` đến hết chuỗi; vòng `while (st.count(s[right]))` bên trong kéo `left++` cho đến khi hết trùng.
     - Dù lồng nhau nhưng tổng độ phức tạp vẫn là **`O(n)`** vì cả `right` và `left` chỉ tăng một chiều, không bao giờ quay lùi (mỗi ký tự vào `st` tối đa 1 lần và ra khỏi `st` tối đa 1 lần -> tối đa `2n` thao tác).
  4. **Lặp lại lỗi Scope từ bài 0001:** Đặt `unordered_set` **bên trong** `for` sẽ tạo lại tập rỗng ở mỗi lượt. Phải khai báo `unordered_set<char> st;`, `int left = 0;`, `int maxLen = 0;` **trước** vòng `for`.
- **Lỗ hổng Syntax:**
  - `unordered_set<char int>`: `unordered_set` chỉ nhận **1 kiểu dữ liệu** (không có cặp key-value như `unordered_map`), thiếu tên biến và dấu `;` -> đúng là `unordered_set<char> st;`.
  - `if s[right]`: điều kiện `if` bắt buộc có ngoặc `(...)`; biến `right` / `rights` chưa được khai báo (nên đặt luôn biến chạy vòng `for` là `int right = 0`).
- **Nhầm lẫn thuật toán cần phân biệt:** Sliding Window **không phải Bubble Sort**. Bubble Sort là hoán đổi phần tử để sắp xếp mảng (`O(n^2)`), còn Sliding Window giữ nguyên chuỗi và trượt 2 mốc `left`, `right` xuôi một chiều để đo đoạn hợp lệ dài nhất (`O(n)`).

### Lần 3 — Đã đặt đúng Scope ngoài `for`, nhưng sai điều kiện `while` và nhét `insert`/`maxLen` vào trong `while`
```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
             unordered_set<char> st;
             int left=0;
             int maxLen=0; 
        for(int i=0;i<s.length();i++){
            while(s.count(s[i]!=st){
                st.insert(s[i]);
                maxLen=max(maxLen,right-left+1);
                st.erase(s[left]);
                left++;
            }
        }
    }
};
```
- **Tiến bộ lớn:** Đã khắc phục lỗi Scope từ bài 0001 (đặt `st`, `left`, `maxLen` **trước** `for`), viết chuẩn `st.insert`, `st.erase`, `left++`, `max(...)`.
- **Lỗ hổng Lý thuyết & Logic:**
  1. **Lặp lại lỗi gọi `.count(...)` từ bài 0001 (`mp.count(x == 0)` -> `s.count(s[i] != st)`):**
     - `st` (túi nhớ `unordered_set`) mới có hàm `.count()`, còn `s` (`string`) không có.
     - Bên trong `.count(...)` chỉ truyền đúng giá trị cần hỏi (`st.count(s[i])`), không viết phép so sánh `!= st` bên trong.
  2. **Đặt `st.insert` và `maxLen` sai chỗ (bên trong `while`):**
     - Vòng `while (st.count(s[i]))` chỉ chạy **khi `s[i]` bị trùng** để làm đúng 2 việc: `st.erase(s[left]);` và `left++;`.
     - Khi `s[i]` **không trùng**, `while` không chạy -> nếu để `insert` và `maxLen` trong `while`, ký tự mới không bao giờ được thêm vào `st` và `maxLen` mãi bằng `0`. Phải đặt `st.insert(s[i]);` và `maxLen = max(...)` **ngay sau vòng `while`** (bên trong `for`).
- **Lỗ hổng Syntax:**
  - Thiếu 1 dấu `)` đóng ngoặc ở `while(...)`.
  - Vòng `for` dùng tên biến `i`, nhưng công thức lại viết `right - left + 1` (`right` chưa khai báo -> đồng bộ dùng `i` hoặc đổi `i` thành `right`).
  - Thiếu `return maxLen;` ở cuối hàm (sau dấu `}` đóng `for`).

### Lần 4 — Thiếu đúng 1 dấu `)` ở `while` -> Sửa xong PASS!
- **Lỗi cuối:** `while(st.count(s[i]){` thiếu 1 dấu `)` đóng của `while` -> sửa thành `while (st.count(s[i])) {`.
- **Kết quả:** Submit **PASS** trên LeetCode (~333 ms, ~81 MB với `unordered_set<char>`).

---

## 3. Lý thuyết cốt lõi cần nắm trước khi làm bài này

### 3.1. Bản chất `string`, `char` (ASCII) và `unordered_set<char>`
- **`string` trong C++:** Thực chất là một mảng động chứa các ký tự `char` đánh số từ `0` đến `s.size() - 1`. Vì vậy "di chuyển" trong `string` không cần hàm đặc biệt — chỉ dùng biến chỉ số nguyên (`int left = 0`, `int i = 0`), dịch phải bằng `left++`, `i++`, đọc ký tự bằng `s[left]`, `s[i]`.
- **Ký tự `char` và bảng mã ASCII:** Mỗi ký tự `char` (chữ cái, số, dấu cách, ký hiệu) tương ứng với 1 số nguyên trong khoảng **`0..127`** (bảng mã ASCII), nên có thể dùng trực tiếp `s[i]` làm chỉ số trong mảng 128 ô (`lastPos[s[i]]`).
- **`unordered_set<T>` (Hash Set) vs `unordered_map<K, V>` (Hash Map):**
  - `unordered_set<char>` chỉ lưu **tập hợp các giá trị duy nhất** (1 kiểu dữ liệu, không có `value` đi kèm), dùng để trả lời nhanh câu hỏi *"phần tử `c` có đang ở trong tập không?"* trong trung bình **`O(1)`**.
  - `unordered_map<K, V>` lưu cặp **`key -> value`** (2 kiểu dữ liệu) khi cần gắn thêm thông tin đi kèm (như lưu index).

### 3.2. Phân biệt Substring vs Subsequence (rất hay nhầm)
Cho chuỗi gốc `s = "pwwkew"`:
- **Substring (Chuỗi con liên tiếp):** Là một **đoạn cắt liền mạch** bên trong `s`, không được nhảy cóc.
  - Hợp lệ: `"pw"`, `"wke"`, `"kew"` -> dài nhất không lặp là `"wke"` (độ dài **`3`**).
  - Không hợp lệ: `"pwke"` (vì bị nhảy cóc qua một chữ `'w'`).
- **Subsequence (Dãy con):** Được phép xóa bớt ký tự ở giữa rồi ghép phần còn lại theo đúng thứ tự -> `"pwke"` là subsequence, **không phải** substring.

### 3.3. Constraints (Luật chơi của bài 0003)
- **`0 <= s.length <= 5 * 10^4` (tối đa 50.000 ký tự):**
  - Chuỗi có thể **rỗng** (`""`) -> kết quả phải trả về `0`.
  - Độ dài tới `50.000` -> mục tiêu chuẩn của bài này là **`O(n)`** bằng kỹ thuật **Sliding Window (Cửa sổ trượt)**.
- **`s` gồm chữ cái tiếng Anh, chữ số, ký hiệu và dấu cách (ASCII):**
  - Không chỉ có 26 chữ cái thường `a-z`, nên cấu trúc kiểm tra trùng phải chứa được mọi ký tự `char` (`unordered_set<char>` hoặc mảng ASCII 128 phần tử).

### 3.4. Sliding Window (Cửa sổ trượt) — Phân biệt với Bubble Sort & Công thức độ dài
- **Mental Model:** Đặt một khung cửa sổ `[left .. right]` trên `s` luôn giữ quy tắc: **bên trong khung không có ký tự nào trùng nhau**.
  - Mỗi lượt đẩy `right` sang phải 1 ô (`c = s[right]`):
  - Nếu `c` đã có mặt trong khung -> kéo `left` sang phải (`st.erase(s[left]); left++;`) cho tới khi ký tự trùng kia bị đẩy ra ngoài khung *(không reset biến đếm về `1` vì sẽ làm mất các ký tự hợp lệ đứng giữa, vd `"dvdf"` -> `"vdf"` dài 3)*.
  - Thêm `c` vào khung (`st.insert(c);`) và cập nhật kỷ lục `maxLen`.
- **Công thức độ dài đoạn đóng `[left .. right]`:** **`right - left + 1`** (phải `+ 1` vì tính cả hai đầu mút; vd `left = 1, right = 1` có `1 - 1 + 1 = 1` ký tự).
- **Tại sao `for` lồng `while` vẫn là `O(n)` (Amortized `O(n)`) và KHÁC Bubble Sort?**
  - **Bubble Sort:** Hoán đổi (`swap`) các phần tử để sắp xếp mảng -> thay đổi mảng gốc, chạy **`O(n^2)`**.
  - **Sliding Window:** Giữ nguyên chuỗi gốc; cả `right` và `left` chỉ tăng một chiều (không bao giờ quay lùi), mỗi ký tự được `insert` tối đa 1 lần và `erase` tối đa 1 lần -> tổng tối đa `2n` thao tác = **`O(n)`**.

### 3.5. Tại sao cùng là C++ và cùng `O(n)`, nhưng bài khác chạy 0–3 ms còn `unordered_set` chạy ~333 ms?
- **Lưu ý quan trọng:** Biểu đồ Runtime của LeetCode **chỉ so sánh các bài nộp CÙNG ngôn ngữ** (C++ chỉ so với C++), không phải do ngôn ngữ khác nhanh hơn.
- **Lý do 1 — Chi phí ẩn (Constant Factor) của `unordered_set`:**
  - Về lý thuyết Big-O, `unordered_set` là `O(n)`. Nhưng bên dưới, mỗi lần `st.insert` phải **tính hàm băm + cấp phát 1 node mới trên Heap**, và mỗi lần `st.erase` lại **giải phóng node trên Heap**. Lặp lại hàng trăm nghìn lần qua ~987 test case làm chậm đi rất nhiều và tốn bộ nhớ hơn.
- **Lý do 2 — Tận dụng Constraint (ASCII chỉ có 128 ký tự):**
  - Mỗi ký tự `char` thực chất là một số nguyên từ `0` đến `127` (bảng mã ASCII).
  - Thay vì `unordered_set` trên Heap, có thể dùng **một mảng 128 số nguyên** (`vector<int> lastPos(128, -1);` hoặc `int lastPos[128]`) để lưu **vị trí xuất hiện gần nhất** của từng ký tự -> truy cập trực tiếp bằng `lastPos[s[i]]` trong 1 lệnh CPU, không băm, không `new`/`delete`.
- **Lý do 3 — Nhảy thẳng `left` thay vì `while` từng bước:**
  - Khi đang ở `i`, nếu `lastPos[s[i]] >= left` (ký tự `s[i]` đã xuất hiện trong cửa sổ hiện tại), cho `left` **nhảy thẳng 1 bước**: `left = lastPos[s[i]] + 1;` (không cần vòng `while` và không cần `erase`).
  - Sau đó cập nhật `lastPos[s[i]] = i;` và `maxLen = max(maxLen, i - left + 1);`.

---

## 4. Syntax C++ đầy đủ cần nhớ cho bài này
- **Chuỗi `string`:**
  - Độ dài chuỗi: `s.size()` hoặc `s.length()` *(bắt buộc có cặp ngoặc `()`, dùng `.size()` để thống nhất với `vector`)*.
  - Truy cập ký tự tại vị trí `i`: `s[i]` (kiểu `char`).
- **Khởi tạo biến theo dõi (đặt TRƯỚC vòng `for`):**
  - `unordered_set<char> st;`
  - `int left = 0;`
  - `int maxLen = 0;`
- **Thao tác `unordered_set<char>`:**
  - Kiểm tra ký tự có trong tập chưa: `st.count(s[i])` *(chỉ truyền `s[i]`, không viết phép so sánh vào trong)*.
  - Thêm ký tự: `st.insert(s[i]);`
  - Xóa ký tự: `st.erase(s[left]);`
- **Khung co mép trái & cập nhật kỷ lục:**
  - Vòng lặp thu hẹp khi trùng: `while (st.count(s[i])) { st.erase(s[left]); left++; }`
  - Cập nhật độ dài lớn nhất (đặt **sau** `while`, bên trong `for`): `maxLen = max(maxLen, i - left + 1);`
  - Trả kết quả cuối hàm (sau `for`): `return maxLen;`
- **Syntax cho cách tối ưu mảng ASCII 128 ô (0–3 ms):**
  - Tạo vector 128 ô đều mang giá trị `-1`: `vector<int> lastPos(128, -1);`
  - Kiểm tra & nhảy thẳng `left`: `if (lastPos[s[i]] >= left) { left = lastPos[s[i]] + 1; }`
  - Cập nhật vị trí mới nhất: `lastPos[s[i]] = i;`

---

## 5. Trạng thái
- [x] Hiểu rõ khái niệm Substring và Sliding Window
- [x] Đã tự viết lại code
- [x] Đã submit thành công trên LeetCode (Cách 1: `unordered_set<char>` — `O(n)`)
- [ ] (Tùy chọn) Tự tối ưu lên Cách 2: mảng ASCII `128` phần tử để đạt 0–3 ms

---

## 6. Code hoàn chỉnh của bạn

### Cách 1: Sliding Window + `unordered_set<char>` — `O(n)` Time, `O(min(n, 128))` Space
```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_set<char> st;
        int left = 0;
        int maxLen = 0;
        for (int i = 0; i < s.length(); i++) {
            while (st.count(s[i])) {
                st.erase(s[left]);
                left++;
            }
            st.insert(s[i]);
            maxLen = max(maxLen, i - left + 1);
        }
        return maxLen;
    }
};
```
