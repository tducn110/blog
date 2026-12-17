---
title: "0001. Two Sum — Từ 7 Lần Sửa Lỗi Cú Pháp & Con Trỏ Đến Hash Map O(n)"
description: "Nhật ký nguyên văn 7 lần thử bài Two Sum: gỡ rối chữ ký hàm, phân biệt tham chiếu & với con trỏ *, phạm vi biến (Scope) trong vòng lặp và kỹ thuật đánh đổi bộ nhớ lấy thời gian với std::unordered_map."
track: "leetcode"
kind: "problem"
problemId: "0001"
difficulty: "Easy"
status: "Done"
attempts: 7
complexity: "O(n) Time · O(n) Space"
patterns: ["Brute Force","Hash Map (unordered_map)","Complement Lookup"]
tags: ["LeetCode","DSA","Cpp","HashMap","Array","TwoSum"]
publishDate: 2026-12-17T16:40:00+07:00
order: 2
recommendedFont: "sans"
lang: "vi"
---
- **Ngày hoàn thành:** 17/12/2026
- **Trạng thái:** Done (`O(n^2)` & `O(n)`)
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
- `vector<int>` là khai báo một vector chứa số nguyên (`int`).
- `& nums` là tham chiếu (reference), đoán là tham chiếu đến giá trị của `nums`.
- `target` là **output** của hàm.
- Dùng vòng lặp `for (int i=0; i++; i<= &nums)` để duyệt phần tử, kiểm tra `nums + nums == target`, rồi `stdout == target`.
- Hướng giải: lấy phần tử đầu, **sort** để tìm index tương ứng đạt được `target`.

---

## 2. Nhật ký toàn bộ các lần code sai & Phân tích 3 trục (Lý thuyết / Syntax / Thuật toán)

> Mục tiêu: lưu nguyên văn từng lần bạn tự viết để nhìn rõ **bạn đang nghĩ gì -> vì sao sai -> thuộc lỗ hổng nào (Lý thuyết / Syntax / Thuật toán)** và tự rút kinh nghiệm.

### Lần 1 — Code khởi đầu (chưa rõ cấu trúc hàm, `for`, `vector`, `return`)
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for (int i=0; i++;i<= &nums){
            if(nums+nums==target){
                stdout == target;
                
            }
        }
    }
};
```
- **Bạn đang hiểu thế nào:** Nghĩ `vector<int>` trước `twoSum` là khai báo input; `target` là output; `&nums` là độ dài/giá trị của `nums`; định lấy phần tử đầu rồi **sort** tìm index.
- **Lỗ hổng Lý thuyết:**
  - Nhầm **chữ ký hàm (function signature)**: `vector<int>` đứng trước tên hàm là **kiểu trả về (output)**; cả `nums` và `target` trong `(...)` đều là **input**.
  - Nhầm `&` trong khai báo (`vector<int>& nums` = tham chiếu không copy) với `&` trong biểu thức (`&nums` = **địa chỉ RAM**, không phải độ dài mảng).
  - Nhầm đối tượng `vector` (`nums`) với từng phần tử bên trong nó (`nums[i]`), nên viết `nums + nums`.
  - Nhầm giữa `return` (trả giá trị từ hàm cho LeetCode chấm) với `stdout` (in ra màn hình).
- **Lỗ hổng Syntax:**
  - Viết ngược 3 phần của `for (khởi_tạo; điều_kiện; bước_nhảy)` thành `for (int i=0; i++; i<=&nums)`.
  - Dùng `<=` thay vì `<` (index mảng chỉ chạy từ `0` đến `size - 1`).
  - Dùng `==` (phép so sánh) trong `stdout == target` thay vì lệnh `return {i, j};`.
  - Thiếu câu lệnh `return` cuối hàm.
- **Lỗ hổng Thuật toán:**
  - Mới chỉ có 1 vòng `for`, chưa có cơ chế chọn cặp 2 phần tử khác nhau.
  - Ý tưởng **sort trực tiếp `nums`** sẽ làm xáo trộn thứ tự, **mất index gốc** mà đề yêu cầu.

---

### Lần 2 — Chuyển sang 2 vòng `for` Brute Force (nhầm `*i`, `*j` với lấy phần tử)
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for(int i=0; i<nums.size();i++){
            for(int j=0; j<i-1;j++)
            if(*j+*i=target){
                return {i,j}
            }
            else 
        }
            }
        }
    }
};
```
- **Bạn đang hiểu thế nào:** Đã đúng hướng dùng 2 vòng lặp `i`, `j`, nhưng nghĩ `*i`, `*j` là cách lấy giá trị tại index `i` và `j`.
- **Lỗ hổng Lý thuyết:**
  - Nhầm biến số nguyên `int i, j` với **con trỏ (pointer)**: `*` là toán tử dereference dành cho con trỏ, không dùng lên biến `int`. Muốn đọc phần tử của `vector` tại vị trí `i` phải dùng `nums[i]`, `nums[j]`.
- **Lỗ hổng Syntax:**
  - Dùng `=` (phép gán) thay vì `==` (phép so sánh bằng) trong `if`.
  - Thiếu `;` sau `return {i,j}`.
  - Viết chữ `else` trơ trọi không có câu lệnh theo sau (thực tế không cần `else` khi nhánh sai chỉ cần chạy tiếp vòng lặp).
  - Vòng `for (int j ...)` thiếu dấu `{`, nhưng ở cuối lại thừa dấu `}`.
  - Thiếu `return {};` dự phòng ở cuối hàm.
- **Lỗ hổng Thuật toán:**
  - Điều kiện `j < i - 1` làm **bỏ sót cặp liền kề** `(i - 1, i)` (ví dụ khi `i = 1`, `j < 0` không chạy). Phải là `j < i`.

---

### Lần 3 — Sửa xong logic 2 vòng `for`, còn lệch ngoặc `{ }` và thiếu `return`
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for(int i=0; i<nums.size();i++){
            for(int j=0; j<i;j++)
            if(nums[i]+nums[j]==target){
                return {i,j};
            }
            
        }
            }
        }
    };
```
- **Tiến bộ:** Đã sửa đúng `j < i`, `nums[i] + nums[j] == target`, và có `;` ở `return {i,j};`.
- **Lỗ hổng Syntax:**
  - Chưa mở `{` cho vòng `for (int j ...)`, dẫn đến lệch cặp ngoặc (4 dấu `{` nhưng có tới 5 dấu `}`).
  - Vẫn thiếu `return {};` ở cuối hàm `twoSum`.

---

### Lần 4 — Còn 2 lỗi chấm phẩy cuối cùng trước khi pass `O(n^2)`
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for(int i=0; i<nums.size();i++){
            for(int j=0; j<i;j++){
            if(nums[i]+nums[j]==target){
                return {i,j};
            }
            }
        }
          return {} 

    };
        
}
```
- **Lỗ hổng Syntax:**
  - `return {}` thiếu dấu `;` (`return {};`).
  - Đặt nhầm `};` vào dấu đóng của hàm `twoSum` thay vì dấu đóng của `class Solution { ... };`.
- **Kết quả sau khi sửa lần 4:** Submit thành công bản **Brute Force `O(n^2)`**.

---

### Lần 5 — Thử tối ưu xuống `O(n)` bằng cách cộng 2 số liền kề
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for(int i=0; i<nums.size();i++){
            if(nums[i]+nums[i+1]==target){
                return {i,i+1};
            }
            
            }
        }
          return {};

    }
        
};
```
- **Bạn đang hiểu thế nào:** Muốn bỏ vòng `for` thứ 2 để giảm xuống `O(n)` bằng cách cộng `nums[i]` với số đứng ngay sau nó `nums[i+1]`.
- **Lỗ hổng Thuật toán:**
  - Chỉ kiểm tra các cặp **đứng cạnh nhau**, bỏ sót hoàn toàn các cặp nằm cách xa nhau (ví dụ `[3, 2, 4]` với `target = 6` -> cần phần tử đầu và cuối hoặc cách nhau).
- **Lỗ hổng Lý thuyết (Biên mảng):**
  - Khi `i = nums.size() - 1` (phần tử cuối), `nums[i + 1]` truy cập ra **ngoài vùng nhớ hợp lệ (Out of Bounds)**.
- **Lỗ hổng Syntax:** Dư 1 dấu `}` sau khối `if`.

---

### Lần 6 — Đã nghĩ ra phép trừ `temp = target - nums[i]`, nhưng dùng `while`
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for(int i=0; i<nums.size();i++){
            int temp=0;
            temp=target-nums[i];
            while(temp==nums[j])
              return {i,j};
            }
        }
          return {};

    }
        
};
```
- **Tiến bộ lớn về tư duy:** Đã biết đổi bài toán từ tìm 2 số sang tìm **1 số còn thiếu** `temp = target - nums[i]`.
- **Lỗ hổng Thuật toán & Cấu trúc dữ liệu:**
  - Chưa biết cấu trúc **Hash Map (`unordered_map`)** để tra cứu `temp` trong `O(1)`.
  - Nghĩ `while (temp == nums[j])` có thể tự động tìm `j`, nhưng `while` không tự duyệt mảng; còn nếu tự chạy vòng lặp tìm `temp` thì độ phức tạp vẫn quay về `O(n^2)`.
- **Lỗ hổng Syntax:** Biến `j` chưa từng được khai báo; dư 1 dấu `}`.

---

### Lần 7 — Áp dụng `unordered_map` lần đầu (sai Scope và `mp.count`)
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for(int i=0; i<nums.size();i++){
            int x=0;
            x=target-nums[i];
            unordered_map<int, int> mp;
            if(mp.count(x==0)){
                return {mp[x],i} }
                else {mp[nums[i]]=i;}
            }
        }
        

    }
        
};
```
- **Lỗ hổng Lý thuyết (Scope — Phạm vi & vòng đời biến):**
  - Đặt `unordered_map<int, int> mp;` **bên trong** vòng `for` -> mỗi lượt lặp biến `mp` bị hủy và tạo mới rỗng hoàn toàn, mất hết dữ liệu đã lưu ở các lượt trước.
- **Lỗ hổng Lý thuyết / API (`mp.count`):**
  - Viết `mp.count(x == 0)`: biểu thức `x == 0` chạy trước và trả về `true`/`false` (`1`/`0`), tức bạn đang hỏi *"số `1` hoặc `0` có trong map không?"* thay vì hỏi *"số `x` có trong map không?"* (`mp.count(x)`).
- **Lỗ hổng Syntax:**
  - Thiếu `;` ở `return {mp[x], i}`.
  - Thiếu `return {};` cuối hàm và dư dấu `}`.
- **Kết quả sau khi sửa lần 7:** Submit thành công bản **Hash Map `O(n)`**.

---

### Tổng kết 3 lỗ hổng gốc rễ qua bài 0001 (để tự theo dõi & lấp dần)
1. **Lý thuyết nền tảng C++:** Chữ ký hàm (input vs return), phạm vi biến (scope trong/ngoài vòng lặp), biên mảng (`0..size-1`), phân biệt biến thường vs tham chiếu `&` vs con trỏ `*`.
2. **Syntax C++:** Cấu trúc `for`, phân biệt `=` (gán) vs `==` (so sánh), cặp ngoặc `{ }`, vị trí dấu `;` (sau lệnh và sau `class {};`, không đặt sau `}` của hàm), và luôn có `return` cuối hàm không phải `void`.
3. **Thuật toán & Cấu trúc dữ liệu:** Không sort trực tiếp khi cần giữ index gốc; không chỉ kiểm tra phần tử liền kề `i, i+1`; biết kỹ thuật **đổi bộ nhớ lấy thời gian** bằng `unordered_map` (`O(n^2)` -> `O(n)`).

---

## 3. Lý thuyết bổ sung (những phần chưa nắm / dễ nhầm)

### 3.1. Hash Map (`unordered_map<Key, Value>`)
- **Bản chất:** Là bảng băm (Hash Table) lưu từng cặp `key -> value`. Bên dưới nó dùng một **hàm băm (hash function)** để biến `key` thành vị trí ô nhớ, nên nhảy thẳng đến nơi cần tìm thay vì phải duyệt tuần tự từ đầu đến cuối.
- **Độ phức tạp (Space-Time Tradeoff — đổi bộ nhớ lấy thời gian):**
  - Tra cứu / thêm / xóa: trung bình `O(1)` (tức thì), so với duyệt mảng `O(n)`.
  - Bộ nhớ tốn thêm: `O(n)` để lưu các phần tử đã đi qua.
- **Phân biệt `unordered_map` vs `map` trong C++:**
  - `unordered_map`: Hash Map, không sắp xếp thứ tự, tra cứu trung bình `O(1)` -> ưu tiên dùng khi chỉ cần tra cứu nhanh (như Two Sum).
  - `map`: Cây tìm kiếm nhị phân cân bằng (Red-Black Tree), tự sắp xếp theo `key`, tra cứu `O(log n)`.
- **Các thao tác cốt lõi (với `unordered_map<int, int> mp;`):**
  - `mp.count(x)`: kiểm tra `x` có tồn tại làm `key` trong `mp` không (trả về `1` hoặc `0`).
  - `mp[nums[i]] = i;`: lưu cặp `key = nums[i]`, `value = i`.
  - `mp[x]`: lấy `value` ứng với `key = x`.
  - **Cạm bẫy cần tránh:** Nếu bạn đọc `mp[x]` khi `x` chưa tồn tại, C++ sẽ tự động chèn `(x, 0)` vào map. Vì vậy **luôn kiểm tra `mp.count(x)` trước** khi truy cập `mp[x]`.

### 3.2. Phân biệt `&` và `*` (Tham chiếu, Địa chỉ, Con trỏ)
Lý do rất hay nhầm: trong C++, cùng ký hiệu `&` hoặc `*` nhưng **đứng trong khai báo kiểu** có nghĩa khác hoàn toàn **đứng trong biểu thức**.

| Ký hiệu | Khi khai báo kiểu (Declaration) | Khi dùng trong biểu thức (Expression) |
| :--- | :--- | :--- |
| `&` | **Reference (Tham chiếu):** `vector<int>& nums` -> tạo tên gọi khác trỏ thẳng vào biến gốc, không copy tốn RAM. | **Address-of (Lấy địa chỉ):** `&nums` -> trả về địa chỉ ô nhớ RAM (vd `0x7ffd...`), KHÔNG phải giá trị hay độ dài. |
| `*` | **Pointer (Con trỏ):** `int* p` -> biến `p` dùng để chứa **địa chỉ bộ nhớ** của một biến `int`. | **Dereference (Giải tham chiếu):** `*p` -> đi tới địa chỉ `p` đang giữ để đọc/ghi **giá trị** tại ô nhớ đó. |

- **Ví dụ minh họa ngắn:**
  ```cpp
  int a = 10;      // a là biến thường, lưu giá trị 10
  int& ref = a;    // ref là tham chiếu tới a (sửa ref là sửa a)
  int* p = &a;     // &a lấy địa chỉ của a, gán vào con trỏ p
  int val = *p;    // *p đọc giá trị tại địa chỉ p -> val = 10
  ```
- **Chốt lỗi đã gặp:** Trong `for (int i = 0; ...)`, biến `i` là số nguyên `int` bình thường (lưu chỉ số `0, 1, 2...`), **không phải con trỏ**. Vì vậy viết `*i` là sai; muốn lấy phần tử tại vị trí `i` của `nums` phải viết `nums[i]`.

### 3.3. `vector<int>` vs Mảng thường (`int arr[]`)
| Tiêu chí | Mảng thường (`int arr[100]`) | `vector<int>` (STL C++) |
| :--- | :--- | :--- |
| Kích thước | Cố định lúc biên dịch, khó thay đổi | Mảng động (dynamic array), tự co giãn (`push_back`) |
| Biết độ dài? | Không tự biết, truyền hàm phải kèm `int n` | Có sẵn `nums.size()` |
| Trả về từ hàm | Không `return` trực tiếp mảng được | Trả về trực tiếp: `return {a, b};` |
| Truy cập phần tử | `arr[i]` — `O(1)` | `nums[i]` — `O(1)` |

-> Trên LeetCode và trong C++ hiện đại, `vector` gần như luôn thay thế mảng C vì an toàn hơn, biết sẵn `.size()` và trả về trực tiếp từ hàm được.

### 3.4. Chữ ký hàm (Function Signature), `class Solution` & Phạm vi biến (Scope)
- **Chữ ký hàm `vector<int> twoSum(vector<int>& nums, int target)`:**
  - Kiểu đứng **trước tên hàm** (`vector<int>`) là **kiểu trả về (Output)** — hàm bắt buộc phải kết thúc bằng lệnh `return` trả về đúng kiểu này (không dùng `cout`/`stdout` trên LeetCode).
  - Mọi thứ nằm **trong ngoặc `(...)`** đều là **tham số đầu vào (Input)**.
  - Trong C++, cuối `class Solution { ... };` **bắt buộc có dấu `;`**, còn cuối thân hàm `{ ... }` thì **không có `;`**.
- **Phạm vi & vòng đời biến (Variable Scope):**
  - Biến khai báo trong cặp ngoặc `{ ... }` nào thì chỉ "sống" trong cặp ngoặc đó và bị hủy khi thoát ra.
  - Vì vậy, biến cần **tích lũy dữ liệu xuyên suốt nhiều lượt lặp** (như `unordered_map<int, int> mp;`) bắt buộc phải khai báo **trước** vòng `for`. Biến chỉ dùng tạm trong 1 lượt (như `int x = target - nums[i];`) mới khai báo **bên trong** `for`.

### 3.5. Khái niệm Big-O cơ bản (để so sánh tốc độ thuật toán)
- **`O(1)` (Hằng số):** Thời gian chạy không đổi dù dữ liệu lớn cỡ nào (vd: đọc `nums[i]`, tra cứu trung bình trong `unordered_map`).
- **`O(log n)` (Logarit):** Mỗi bước chặt đôi dữ liệu (vd: 1 thao tác trong `map`, hoặc Binary Search).
- **`O(n)` (Tuyến tính):** Duyệt qua mảng 1 lượt (vd: Two Sum dùng Hash Map).
- **`O(n^2)` (Bình phương):** 2 vòng lặp lồng nhau duyệt mọi cặp phần tử (vd: Two Sum Brute Force).

---

## 4. Kinh nghiệm rút ra từ bài Two Sum
1. **Tư duy biến đổi bài toán (`O(n^2)` -> `O(n)`):**
   - Brute force: tìm 2 số `nums[i] + nums[j] == target` (2 vòng `for`).
   - Tối ưu: cố định `nums[i]`, đổi câu hỏi thành *"số còn thiếu `x = target - nums[i]` đã xuất hiện trước đó chưa?"* -> dùng Hash Map trả lời trong `O(1)`.
2. **Phạm vi biến (Scope) trong vòng lặp:**
   - Biến cần **giữ/tích lũy dữ liệu qua nhiều lượt lặp** (như `unordered_map mp`) phải khai báo **trước** vòng `for`.
   - Biến chỉ dùng tạm trong từng lượt (như `int x = target - nums[i]`) mới đặt **bên trong** `for`.
3. **Luồng `for` + `if / else` + `return`:**
   - Trong mỗi lượt lặp: **kiểm tra `mp.count(x)` trước, lưu `mp[nums[i]] = i` sau**. Cách này tự động tránh việc ghép một phần tử với chính nó (ví dụ `target = 6`, `nums[i] = 3` sẽ không tự cộng với chính `nums[i]`).
   - Tìm thấy thì `return {mp[x], i};` thoát hàm ngay; cuối hàm luôn có `return {};` dự phòng.
4. **Kỷ luật syntax C++:**
   - Không nhầm `=` (gán) với `==` (so sánh).
   - Kiểm tra cặp ngoặc `{ }` ngay khi gõ; `;` kết thúc câu lệnh và `class Solution { ... };`, không đặt sau `}` của hàm.

---

## 5. Syntax C++ đầy đủ cần nhớ cho bài này
- **Khai báo biến & toán tử:**
  - Khai báo biến nguyên: `int x = target - nums[i];`
  - Phép **gán** dùng `=` (ghi giá trị bên phải vào biến bên trái); phép **so sánh bằng** dùng `==`, khác dùng `!=`, nhỏ hơn `<`, nhỏ hơn hoặc bằng `<=`.
- **`vector<int>`:**
  - Lấy số lượng phần tử: `nums.size()` *(lưu ý: `vector` không có `.length()`)*.
  - Truy cập phần tử ở vị trí `i` (từ `0` đến `nums.size() - 1`): `nums[i]`.
- **Cấu trúc điều khiển:**
  - Vòng lặp `for` chuẩn: `for (int i = 0; i < nums.size(); i++) { ... }` (thứ tự: `khởi_tạo; điều_kiện; bước_nhảy`).
  - Rẽ nhánh: `if (điều_kiện) { ... } else { ... }`.
- **Hash Map (`unordered_map<int, int>`):**
  - Khai báo (đặt trước `for`): `unordered_map<int, int> mp;`
  - Kiểm tra `key` đã tồn tại chưa: `mp.count(x)` *(trả về `1` nếu có, `0` nếu chưa — chỉ truyền `x`, không viết `x == 0`)*.
  - Lưu cặp `(key, value)`: `mp[nums[i]] = i;`
  - Đọc `value` theo `key`: `mp[x]` *(luôn kiểm tra `mp.count(x)` trước khi đọc)*.
- **Trả về kết quả (`return`):**
  - Trả về 2 index: `return {mp[x], i};`
  - Trả về vector rỗng dự phòng cuối hàm: `return {};`
  - Kết thúc câu lệnh bằng `;`, kết thúc `class Solution { ... };` bằng `};`.

---

## 6. Trạng thái
- [x] Đã tự viết lại code
- [x] Đã submit thành công trên LeetCode (cả `O(n^2)` và `O(n)`)

---

## 7. Code hoàn chỉnh của bạn (2 cách)

### Cách 1: Brute Force — `O(n^2)` Time, `O(1)` Space
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for (int i = 0; i < nums.size(); i++) {
            for (int j = 0; j < i; j++) {
                if (nums[i] + nums[j] == target) {
                    return {i, j};
                }
            }
        }
        return {};
    }
};
```

### Cách 2: Hash Map (`unordered_map`) — `O(n)` Time, `O(n)` Space
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> mp;
        for (int i = 0; i < nums.size(); i++) {
            int x = target - nums[i];
            if (mp.count(x)) {
                return {mp[x], i};
            } else {
                mp[nums[i]] = i;
            }
        }
        return {};
    }
};
```
