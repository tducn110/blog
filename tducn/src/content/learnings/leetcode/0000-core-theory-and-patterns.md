---
title: "0000. Lý Thuyết Nền Tảng C++ & Tư Duy DSA Liên Kết (Rút Từ Bài 0001 -> 0004)"
description: "Chuyên khảo thuần lý thuyết hệ thống C++ & Khoa học Máy tính rút trực tiếp từ 20 lần thử ở 4 bài đầu: Execution Model, Memory Model, Type System, STL Internals, Big-O & 4 Algorithmic Paradigms."
track: "leetcode"
kind: "theory"
problemId: "0000"
difficulty: "Foundation"
status: "Done"
complexity: "6 Chương Liên Kết"
patterns: ["Execution & Scope","Memory & Pointers","STL Internals","Asymptotic Analysis","Algorithmic Invariants"]
tags: ["DSA","Cpp","MemoryModel","BigO","STL","Invariants","LeetCode"]
publishDate: 2026-12-17T19:30:00+07:00
order: 1
recommendedFont: "sans"
lang: "vi"
---
- **Ngày chẩn đoán & biên soạn:** 17/12/2026 (phân tích từ toàn bộ lịch sử hội thoại và các lần thử của 4 bài `0001` -> `0004`)
- **Lịch học & Checklist áp dụng:** 18/12/2026
- **Mục lục gốc:** [README.md](/learnings/leetcode/overview)
- **4 bài nguồn gắn kết:** [0001-two-sum.md](/learnings/leetcode/0001-two-sum) | [0002-add-two-numbers.md](/learnings/leetcode/0002-add-two-numbers) | [0003-longest-substring-without-repeating-characters.md](/learnings/leetcode/0003-longest-substring-without-repeating-characters) | [0004-median-of-two-sorted-arrays.md](/learnings/leetcode/0004-median-of-two-sorted-arrays)

> **Định hướng của tài liệu này**
>
> Đây là tài liệu **thuần lý thuyết hệ thống C++ và Khoa học Máy tính (DSA)**, không chứa lời giải viết sẵn cho bài tập. Mọi khái niệm được trình bày tỉ mỉ từ cơ chế phần cứng/trình biên dịch lên tới mô hình thuật toán, sử dụng **đúng thuật ngữ chuyên ngành quốc tế** (kèm định nghĩa chuẩn và đối chiếu trực tiếp vào lỗi thực tế bạn đã gặp ở 4 bài đầu). Sáu chương bên dưới liên kết chặt chẽ theo quan hệ nhân quả: chương trước giải thích cơ chế vật lý cho chương sau.

---

## Bản đồ liên kết: Kiến trúc tri thức từ Phần cứng đến Thuật toán

```mermaid
flowchart TD
    C0["Chẩn đoán: 3 đứt gãy giữa Ý tưởng trực giác và Cơ chế máy tính"] --> C1["Chương 1: Execution Model (Call Stack, Block Scope, Object Lifetime, Control Flow, L-value/R-value)"]
    C1 --> C2["Chương 2: Memory Model (Value Semantics, Reference/Aliasing, Pointer/Indirection, Stack vs Heap)"]
    C2 --> C3["Chương 3: Type System & Representation (Two's Complement, Overflow/UB, IEEE 754 Double, ASCII)"]
    C2 --> C4["Chương 4: Data Structures Internals (Contiguous Array, Linked Nodes, Hash Table, Red-Black Tree)"]
    C3 --> C5["Chương 5: Asymptotic Complexity (Time vs Auxiliary Space, Amortized Analysis, Constant Factors)"]
    C4 --> C5
    C5 --> C6["Chương 6: Algorithmic Paradigms & Invariants (Hash Lookup, Sentinel Node, Sliding Window, Binary Search)"]
```

---

## Chẩn đoán gốc rễ từ các Prompt và Lỗi sai của bạn

Phân tích xuyên suốt các prompt và 20 lần gửi code của bạn ở 4 bài (`0001` -> `0004`) cho thấy bạn nắm hướng khái quát khá nhanh và có phản xạ kết nối kiến thức cũ sang bài mới (ví dụ đọc ghi chú `O(log n)` của `std::map` ở bài 0001 rồi thử áp vào yêu cầu `O(log(m + n))` của bài 0004). Tuy nhiên, quá trình chuyển từ ý tưởng sang giải pháp đúng bị chệch hướng do **3 lỗ hổng nền tảng**:

1. **Lỗ hổng 1 — Thiếu khái niệm Bất biến (Invariant) và Ràng buộc biểu diễn (Representation Constraints):**
   - Khi đọc đề, bạn thường nghĩ theo **thao tác trực giác trên giấy** mà chưa kiểm tra xem thao tác đó phá vỡ thuộc tính nào cần bảo toàn:
     - Ở [0001](/learnings/leetcode/0001-two-sum): Định **sắp xếp (`sort`)** mảng đầu vào -> phá vỡ **ánh xạ chỉ số gốc (Original Index Mapping)** mà đề bài yêu cầu trả về.
     - Ở [0002](/learnings/leetcode/0002-add-two-numbers): Định **duyệt ngược và ghép các chữ số thành một số nguyên** rồi cộng -> vi phạm cùng lúc 2 ràng buộc: **Singly-Linked List** chỉ hỗ trợ duyệt đơn hướng (**Unidirectional Traversal**), và số dài 100 chữ số vượt xa giới hạn biểu diễn 64-bit của phần cứng (**Integer Overflow**).
     - Ở [0003](/learnings/leetcode/0003-longest-substring-without-repeating-characters): Chưa phân biệt **Substring (chuỗi con liên tiếp — Contiguous Subarray of Characters)** với **Subsequence (dãy con không nhất thiết liên tiếp)**; khi chuyển sang đếm thì định **reset biến đếm về `1`** mỗi khi gặp trùng -> làm đánh mất hậu tố hợp lệ đang nằm giữa hai ký tự trùng (như trường hợp `"dvdf"`).
     - Ở [0004](/learnings/leetcode/0004-median-of-two-sorted-arrays): Thấy yêu cầu `O(log(m + n))` liền nghĩ tới **nhân hai `std::map`** -> nhầm lẫn giữa **Per-Operation Complexity** (chi phí 1 thao tác trên cấu trúc dữ liệu) với **Overall Time Complexity** (tổng độ phức tạp của toàn bộ thuật toán).

2. **Lỗ hổng 2 — Chưa nắm Mô hình Thực thi (Execution Model) và Quản lý Bộ nhớ (Memory Management) của C++:**
   - Chưa phân biệt **Object Lifetime (Vòng đời đối tượng)** theo **Block Scope `{ }`**: đặt cấu trúc tích lũy trạng thái (`unordered_map`, `unordered_set`) bên trong thân vòng lặp khiến nó bị hủy và khởi tạo lại rỗng ở mỗi bước lặp; đặt vòng lặp vét phần dư lồng vào bên trong vòng lặp trộn ở bài 0004.
   - Hiểu sai ngữ nghĩa của câu lệnh **`return`**: dùng `return l1->val;` và `return 0;` ở giữa vòng `while` (bài 0002) như một phép gán giá trị tạm, hoặc đặt `return dummy->next;` bên trong thân `while`, trong khi `return` lập tức hủy khung hàm (**Stack Frame**) và chấm dứt toàn bộ hàm.
   - Trộn lẫn hệ thống ký hiệu kiểu và toán tử của C++: dùng toán tử giải tham chiếu `*i` lên biến nguyên chỉ số mảng; dùng toán tử lấy địa chỉ `&nums` thay cho kích thước mảng; trộn thuộc tính `val`, `next` của `ListNode` và `.length()` của `std::string` sang `std::vector`.

3. **Lỗ hổng 3 — Thiếu quy trình ánh xạ từ Ý tưởng sang Máy trạng thái (State Machine Translation):**
   - Mọi thuật toán lặp thực chất là một **Máy trạng thái hữu hạn**: có **Trạng thái khởi tạo (Initial State)** trước vòng lặp, **Hàm chuyển trạng thái (State Transition)** bên trong mỗi bước lặp bảo toàn **Loop Invariant**, và **Điều kiện dừng (Termination Condition)** dẫn tới kết quả cuối. Khi chưa tách bạch 3 phần này, các dòng lệnh của bạn bị đặt sai thứ tự trước-sau hoặc sai phạm vi trong-ngoài vòng lặp.

---

## Chương 1 - Mô hình Thực thi Chương trình và Scope

Chương này cung cấp mô hình chính xác về cách CPU và trình biên dịch C++ thực thi một hàm, giúp triệt tiêu hoàn toàn lỗi đặt sai vị trí biến, sai thứ tự lệnh, lệch cặp ngoặc `{ }` và dùng sai `return`.

### 1.1. Chữ ký hàm (Function Signature), Call Stack và Ngữ nghĩa của `return`
- **Function Signature & Interface Contract:**
  - Trong một bài LeetCode dạng `ReturnType functionName(ParamType1 param1, ParamType2 param2)`:
    - **`ReturnType` (Kiểu trả về):** Cam kết kiểu dữ liệu đầu ra mà hàm phải trả lại cho trình chấm (**Judge Driver**). Nếu `ReturnType` khác `void`, mọi nhánh thực thi có thể xảy ra của hàm **bắt buộc** phải kết thúc bằng một câu lệnh `return` trả về giá trị tương thích với `ReturnType` (nếu thiếu sẽ gây lỗi biên dịch hoặc **Undefined Behavior** khi chạy hết hàm không gặp `return`).
    - **`Parameter List` (Danh sách tham số hình thức):** Là đầu vào duy nhất của bài toán. Trên LeetCode, Judge gọi trực tiếp hàm của bạn trong bộ nhớ và kiểm tra **Return Value**, hoàn toàn không chấm luồng xuất chuẩn **`stdout` (`std::cout`)** — ghi ra `stdout` chỉ là một **Side Effect (tác dụng phụ I/O)** phục vụ debug và làm chậm tốc độ chạy.
- **Call Stack & Stack Frame (Ngăn xếp lời gọi hàm):**
  - Mỗi khi một hàm được gọi (kể cả khi hàm tự gọi lại chính nó — **Recursion / Đệ quy**, như bước hoán đổi `findMedianSortedArrays(nums2, nums1)` ở bài 0004), chương trình cấp phát một **Stack Frame** mới trên đỉnh **Call Stack** để chứa toàn bộ tham số và biến cục bộ của riêng lần gọi đó.
- **Cơ chế thật sự của câu lệnh `return`:**
  - Khi luồng thực thi chạm tới `return expr;`, ba việc xảy ra **ngay lập tức**:
    1. Biểu thức `expr` được tính giá trị và đặt vào vùng/thanh ghi trả về cho hàm gọi (**Caller**).
    2. Quá trình **Stack Unwinding** kích hoạt: toàn bộ biến cục bộ đang sống trong hàm hiện tại bị gọi hàm hủy (**Destructor**), bất kể đang nằm sâu bao nhiêu tầng vòng lặp `for`/`while`.
    3. **Stack Frame** của hàm bị thu hồi và quyền điều khiển trả ngay về cho **Caller** — không một dòng lệnh nào phía sau `return` trong lần gọi đó còn được chạy nữa.
  - **Hệ quả thiết kế:**
    - **Early Return (Thoát sớm trong vòng lặp):** Chỉ dùng khi tại thời điểm đó đã kết luận xong đáp án cuối cùng của toàn bài toán (ví dụ tìm thấy cặp phần tử thỏa `target` ở bài 0001, hoặc tìm trúng vách ngăn đúng trong Binary Search ở bài 0004).
    - **Post-Loop Return (Trả về sau vòng lặp):** Bắt buộc dùng khi kết quả cần tích lũy qua toàn bộ dữ liệu đầu vào (xây xong toàn bộ Linked List kết quả ở bài 0002, quét hết chuỗi tìm `maxLen` ở bài 0003).

### 1.2. Lexical Block Scope (Phạm vi khối) và Object Lifetime (Vòng đời đối tượng)
- **Lexical / Block Scope (`{ ... }`):**
  - Trong C++, mỗi cặp ngoặc nhọn `{ ... }` (thân hàm, thân `for`, thân `while`, nhánh `if`/`else`) định nghĩa một **Block Scope** độc lập.
  - Một tên biến (**Identifier**) chỉ nhìn thấy được (**Visible / In Scope**) từ dòng nó được khai báo cho đến dấu `}` kết thúc khối chứa nó. Ra ngoài dấu `}` đó, tên biến không còn tồn tại (lỗi biên dịch `use of undeclared identifier`, như lỗi dùng `val1`, `val2` ở ngoài vòng `while` trong bài 0002 Lần 4).
- **Automatic Storage Duration (Thời gian lưu trữ tự động):**
  - Mọi biến cục bộ thông thường (không có từ khóa `static` và không dùng `new`) có vòng đời gắn chặt với Block Scope của nó:
    - **Khởi tạo (Construction):** Diễn ra mỗi khi luồng thực thi đi vào dòng khai báo.
    - **Hủy (Destruction):** Diễn ra tự động ngay khi luồng thực thi chạm dấu `}` cuối khối.
  - **Áp dụng vào vòng lặp:** Thân của một vòng lặp `for` hoặc `while` có `N` bước lặp thực chất là **đi vào và thoát ra khỏi Block Scope đó `N` lần riêng biệt**:
    - Nếu đặt `unordered_map<int, int> mp;` **bên trong** thân `for`: ở cuối lượt `i = 0`, Destructor của `mp` chạy và xóa sạch toàn bộ dữ liệu; đầu lượt `i = 1`, Constructor chạy tạo ra một `mp` mới rỗng hoàn toàn.
    - **Quy tắc phân tách trạng thái:**
      - **Persistent Loop State (Trạng thái bền qua các bước lặp)** — như bảng tra cứu `mp`/`st`, mốc đầu `dummy` và con trỏ đuôi `tail`, số nhớ `carry`, con trỏ cửa sổ `left`, giá trị tối ưu `maxLen`, mảng gộp `merged`: **bắt buộc khai báo ở Scope bên ngoài (trước vòng lặp)**.
      - **Transient Iteration State (Biến tạm nội bộ của từng bước lặp)** — như phần bù `x`, chữ số `val1`/`val2`, tổng cột `sum`: **khai báo ở Scope bên trong vòng lặp** để cô lập phạm vi, tự động khởi tạo sạch ở mỗi lượt và tránh rò rỉ giá trị cũ sang lượt sau.

### 1.3. Luồng điều khiển (Control Flow), Biểu thức (Expressions) và Toán tử (Operators)
- **Statement (Câu lệnh) vs Expression (Biểu thức):**
  - **Expression** là tổ hợp biến, hằng và toán tử sinh ra một **giá trị** kèm một **kiểu dữ liệu** (ví dụ `val1 + val2 + carry`, `mp.count(x)`, `i == 0 ? INT_MIN : nums1[i - 1]`).
  - **Statement** là một đơn vị hành động hoàn chỉnh (thường kết thúc bằng `;` hoặc một khối `{ }`), như câu lệnh khai báo, câu lệnh biểu thức, `if`, `for`, `while`, `return`. (Không thể dùng toán tử của Expression như `||` để nối hai Statement `for(...) || for(...)` như lỗi bài 0002 Lần 2).
- **L-value vs R-value (Phân loại giá trị trong phép gán `=`):**
  - **L-value (Locator value):** Biểu thức định danh một vùng nhớ cụ thể, tồn tại bền vững qua biểu thức đó (như biến `sum`, phần tử mảng `nums[i]`, trường con trỏ `tail->next`). Chỉ **L-value** không hằng mới được đứng ở **vế trái** của toán tử gán `=`.
  - **R-value:** Giá trị tạm thời sinh ra từ phép tính (như hằng số `0`, kết quả phép cộng `l1->val + l2->val % 10`, địa chỉ trả về từ `&nums` hoặc `new ListNode(0)`). **R-value** chỉ được đứng ở **vế phải** của phép gán (`L-value = R-value;`).
- **Độ ưu tiên toán tử (Operator Precedence) & Đánh giá đoản mạch (Short-Circuit Evaluation):**
  - Thứ tự ưu tiên từ cao xuống thấp thường gặp:
    1. Truy cập & gọi hàm: `()`, `[]`, `.`, `->`
    2. Toán tử một ngôi (Unary): `!`, `*` (dereference), `&` (address-of), `-` (đảo dấu), `++`, `--`
    3. Nhân / Chia / Chia dư: `*`, `/`, `%` *(cao hơn cộng/trừ -> `a + b % 10` bị hiểu là `a + (b % 10)`!)*
    4. Cộng / Trừ: `+`, `-`
    5. So sánh quan hệ: `<`, `<=`, `>`, `>=`
    6. So sánh bằng / khác: `==`, `!=`
    7. Logic VÀ: `&&` -> Logic HOẶC: `||`
    8. Toán tử điều kiện 3 ngôi: `điều_kiện ? giá_trị_đúng : giá_trị_sai`
    9. Phép gán & gán kết hợp: `=`, `+=`, `-=`, `%=` *(lưu ý: `sum %= 10` tương đương `sum = sum % 10`, làm biến đổi trực tiếp L-value `sum`!)*.
  - **Short-Circuit Evaluation của `&&` và `||`:** C++ luôn tính từ **trái sang phải** và dừng ngay khi đã biết chắc kết quả logic:
    - Với `A && B`: nếu `A` là `false`, C++ **không bao giờ chạy `B`**. Nhờ đó mẫu bảo vệ con trỏ `if (p != nullptr && p->val == target)` tuyệt đối an toàn, không bao giờ giải tham chiếu `p` khi `p == nullptr`.
    - Với `A || B`: nếu `A` là `true`, C++ **không cần chạy `B`**.
- **Sequential Loops (Vòng lặp nối tiếp) vs Nested Loops (Vòng lặp lồng nhau):**
  - Hai vòng lặp đặt **nối tiếp nhau** (khối `{ }` của vòng 1 đóng hoàn toàn rồi mới mở vòng 2) thực hiện **hai pha công việc tuần tự** (ví dụ ở bài 0004: Pha 1 trộn khi cả hai mảng còn phần tử; Pha 2 vét nốt phần dư sau khi Pha 1 đã kết thúc). Chi phí cộng: `O(A + B)`.
  - Hai vòng lặp **lồng nhau** (vòng 2 nằm bên trong `{ }` của vòng 1) khiến toàn bộ vòng 2 bị kích hoạt lặp lại ở **mỗi bước đơn lẻ** của vòng 1 (gây sai thứ tự trộn ở bài 0004 Lần 4).

---

## Chương 2 - Mô hình Bộ nhớ C++ Tham chiếu Con trỏ Stack và Heap

Chương này giải thích bản chất vật lý trong RAM của biến, tham chiếu và con trỏ — chìa khóa để làm chủ cả `std::vector`, `Linked List`, lẫn hiệu năng thời gian chạy.

### 2.1. Không gian địa chỉ bộ nhớ và 3 cơ chế truy xuất: Value, Reference, Pointer
Bộ nhớ ảo (**Virtual Memory**) của tiến trình là một dãy tuyến tính các ô nhớ kích thước 1 byte, mỗi byte có một **Memory Address (Địa chỉ bộ nhớ)** duy nhất (trên hệ thống 64-bit, mỗi địa chỉ dài 8 bytes, thường viết dạng thập lục phân như `0x7ffd8a40`). Trong C++, có 3 khái niệm hoàn toàn khác nhau để làm việc với dữ liệu trong RAM:

1. **Value Semantics (Ngữ nghĩa giá trị — khai báo dạng `T x`):**
   - Biến `x` trực tiếp sở hữu một vùng nhớ độc lập chứa giá trị kiểu `T`.
   - Khi truyền tham số theo giá trị (**Pass-by-Value**, ví dụ `void f(vector<int> nums)`), C++ thực hiện **Copy Construction**: cấp phát một vùng nhớ mới và sao chép toàn bộ `n` phần tử của `nums` sang bản sao -> tốn **`O(n)` thời gian và `O(n)` bộ nhớ phụ**, đồng thời mọi chỉnh sửa bên trong hàm chỉ tác động lên bản sao.

2. **Reference / Aliasing (Tham chiếu — khai báo dạng `T& ref` hoặc `const T& ref`):**
   - **Định nghĩa chuẩn:** Một **L-value Reference** là một **bí danh (alias)** gắn trực tiếp vào một đối tượng đã tồn tại ngay tại thời điểm khởi tạo.
   - **Hai tính chất bất biến của Reference:**
     - **Must be initialized (Bắt buộc khởi tạo ngay):** Không tồn tại "tham chiếu rỗng" (không có null reference hợp lệ). Đó là lý do viết `vector<int>& merge;` để tạo mảng rỗng mới ở bài 0004 Lần 2 là sai bản chất — muốn tạo đối tượng mới sở hữu dữ liệu riêng phải dùng Value (`vector<int> merged;`).
     - **Non-reseatable (Không thể đổi đối tượng tham chiếu):** Sau khi `ref` đã gắn với biến `a`, mọi phép gán `ref = b;` là chép giá trị của `b` đè vào vùng nhớ của `a`, không phải đổi `ref` sang trỏ `b`.
   - **Ứng dụng trong chữ ký hàm (`Pass-by-Reference`):** `vector<int>& nums` truyền trực tiếp quyền truy cập vào mảng gốc của Caller trong **`O(1)` thời gian và `O(1)` bộ nhớ** (tránh Deep Copy `O(n)`). Nếu hàm chỉ đọc mà không sửa dữ liệu gốc, chuẩn công nghiệp dùng `const vector<int>& nums`.

3. **Pointer / Indirection (Con trỏ — khai báo dạng `T* ptr`):**
   - **Định nghĩa chuẩn:** Con trỏ là một **biến độc lập** (chiếm 8 bytes trên máy 64-bit) mà giá trị lưu bên trong nó là **địa chỉ bộ nhớ** của một đối tượng kiểu `T` khác, hoặc hằng con trỏ rỗng **`nullptr`**.
   - **Hai tính chất khác biệt hoàn toàn với Reference:**
     - **Nullable:** Có thể mang giá trị `nullptr` để biểu diễn trạng thái "không trỏ tới đối tượng nào / điểm kết thúc cấu trúc" (như `next == nullptr` ở cuối Linked List).
     - **Reseatable (Có thể điều hướng sang địa chỉ khác):** Phép gán `l1 = l1->next;` hoặc `tail = tail->next;` thay đổi địa chỉ đang lưu trong biến con trỏ `l1` / `tail` để nó bước sang node tiếp theo, mà không hề làm thay đổi nội dung của node cũ.

### 2.2. Bảng giải mã dứt điểm sự đa nghĩa của ký hiệu `&`, `*`, `.`, `->`
Trong C++, cùng một ký hiệu nhưng đóng vai trò **Type Declarator (bổ nghĩa kiểu khi khai báo)** khác hẳn khi đóng vai trò **Operator (toán tử trong biểu thức)**:

| Ngữ cảnh xuất hiện | Cú pháp mẫu | Tên gọi thuật ngữ chuẩn | Bản chất & Kiểu kết quả trả về |
| :--- | :--- | :--- | :--- |
| Trong khai báo kiểu | `vector<int>& ref = a;` | **L-value Reference Declarator** | Tạo bí danh `ref` gắn chung vùng nhớ với `a` (không tạo bản sao). |
| Trong biểu thức (1 ngôi) | `&a` | **Address-of Operator** | Trả về **địa chỉ RAM** của biến `a` (kiểu con trỏ `T*`), KHÔNG phải độ dài hay giá trị. |
| Trong khai báo kiểu | `ListNode* p;` | **Pointer Declarator** | Khai báo `p` là biến con trỏ dùng để chứa địa chỉ của một `ListNode`. |
| Trong biểu thức (1 ngôi) | `*p` | **Dereference / Indirection Operator** | Đi tới địa chỉ lưu trong con trỏ `p` để truy xuất trực tiếp đối tượng `ListNode` tại đó. *(Chỉ hợp lệ khi `p` là con trỏ và `p != nullptr`; dùng `*i` lên biến `int i` là lỗi biên dịch)*. |
| Truy cập thành viên đối tượng | `dummy.next` | **Direct Member Access (`.`)** | Truy cập trường/hàm thành viên khi vế trái là **đối tượng hoặc tham chiếu** (`ListNode` hoặc `ListNode&`). |
| Truy cập thành viên qua con trỏ | `tail->next` | **Pointer Member Access (`->`)** | Viết tắt chuẩn của `(*tail).next`: giải tham chiếu con trỏ `tail` rồi truy cập trường `next`. |

### 2.3. Phân vùng bộ nhớ Stack vs Heap (Free Store) và các lỗi bộ nhớ kinh điển
- **Stack Allocation (Cấp phát tĩnh/tự động theo khung hàm):**
  - Cơ chế: CPU chỉ cần cộng/trừ thanh ghi con trỏ ngăn xếp (**Stack Pointer**) trong 1 chu kỳ lệnh; các biến nằm liền kề nhau nên tận dụng tối đa bộ nhớ đệm **CPU L1/L2 Cache (Cache Locality)**; tự động thu hồi ngay khi thoát Scope `{ }`.
  - Giới hạn: Kích thước Stack của mỗi luồng khá nhỏ (thường vài MB), và đối tượng trên Stack bị hủy ngay khi hàm `return` (không thể trả về địa chỉ của một biến cục bộ trên Stack ra ngoài hàm!).
- **Heap / Free Store Allocation (Cấp phát động qua toán tử `new`):**
  - Cơ chế: Khi viết `ListNode* node = new ListNode(sum % 10);`, chương trình thực hiện 2 bước: (1) yêu cầu bộ quản lý bộ nhớ (**Heap Allocator**) tìm một khối nhớ trống đủ chứa `ListNode` trên Heap; (2) gọi **Constructor** `ListNode(int x)` để khởi tạo `val` và `next = nullptr`, rồi trả về địa chỉ `ListNode*`.
  - Đối tượng trên Heap **tồn tại độc lập với Block Scope** cho đến khi được giải phóng tường minh bằng `delete` (nhờ vậy các node bạn tạo trong `addTwoNumbers` ở bài 0002 vẫn sống nguyên vẹn sau khi hàm `return dummy->next;` để Judge chấm bài).
  - Chi phí: Tìm khối nhớ trống trên Heap, quản lý metadata cấp phát và nhảy theo con trỏ rời rạc (**Pointer Chasing / Cache Miss**) tốn thời gian gấp hàng chục đến hàng trăm lần so với truy cập mảng trên Stack.
- **4 lỗi bộ nhớ nghiêm trọng cần nhận diện:**
  1. **Uninitialized / Wild Pointer:** Khai báo `ListNode* dummy;` mà không gán `= nullptr` hay `= new ListNode(0)` -> `dummy` chứa địa chỉ rác ngẫu nhiên, chạm vào sẽ gây **Undefined Behavior (UB)**.
  2. **Null Pointer Dereference:** Đọc `l1->val` hoặc `l1->next` khi `l1 == nullptr` -> hệ điều hành chặn truy cập vùng nhớ trang `0` và dừng chương trình ngay lập tức (**Runtime Error / Segmentation Fault - SIGSEGV**).
  3. **Out-of-Bounds Access (Buffer Overflow / Overread):** Truy cập `nums[i]` khi `i < 0` hoặc `i >= nums.size()` (như `nums[i + 1]` ở phần tử cuối bài 0001 Lần 5, hay `i = nums.size()` ở bài 0002 Lần 1) -> đọc/ghi sang vùng nhớ ngoài mảng, bị **AddressSanitizer (ASan)** của LeetCode bắt lỗi `heap-buffer-overflow` ngay lập tức.
  4. **Memory Leak (Rò rỉ bộ nhớ):** Cấp phát `new ListNode(...)` mà không lưu địa chỉ vào biến hay nối vào `tail->next` (bài 0002 Lần 2 & 4) khiến khối nhớ trên Heap bị mồ côi, không thể truy cập hay thu hồi.

---

## Chương 3 - Hệ thống Kiểu Dữ Liệu và Giới Hạn Vật Lý

C++ là ngôn ngữ **Statically Typed (Kiểu tĩnh)**: mọi biến và mọi biểu thức đều có kiểu dữ liệu cố định ngay lúc biên dịch, quyết định số bit lưu trữ và cách CPU thực hiện phép toán trên các bit đó.

### 3.1. Biểu diễn Số nguyên Bù 2 (Two's Complement), Giới hạn Bit và Tràn số (Overflow)
| Kiểu dữ liệu C++ | Kích thước chuẩn | Dải giá trị chính xác | Cận bậc 10 dễ nhớ | Hằng giới hạn `<climits>` |
| :--- | :---: | :--- | :--- | :--- |
| `char` | 1 byte (8-bit) | `-128` đến `127` *(signed)* hoặc `0..255` *(unsigned)* | Mã ký tự ASCII `0..127` | `CHAR_MIN`, `CHAR_MAX` |
| `int` | 4 bytes (32-bit) | `-2^31` đến `2^31 - 1` (`±2,147,483,647`) | Khoảng **`±2.14 × 10^9`** (tối đa 9–10 chữ số) | `INT_MIN`, `INT_MAX` |
| `long long` | 8 bytes (64-bit) | `-2^63` đến `2^63 - 1` | Khoảng **`±9.22 × 10^18`** (tối đa 18–19 chữ số) | `LLONG_MIN`, `LLONG_MAX` |
| `size_t` | 8 bytes (64-bit unsigned) | `0` đến `2^64 - 1` *(không có số âm!)* | Khoảng `1.84 × 10^19` | `SIZE_MAX` |

- **Signed Integer Overflow là Undefined Behavior (UB):**
  - Khi kết quả cộng/nhân hai số `int` vượt quá `INT_MAX` (`2,147,483,647`), chương trình rơi vào **Undefined Behavior** (trên LeetCode, bộ kiểm tra **UBSan** sẽ báo lỗi `runtime error: signed integer overflow` ngay lập tức).
  - **Hai ứng dụng thực chiến bắt buộc nhớ:**
    1. Nếu đề bài có thể sinh tổng hoặc tích vượt `2 × 10^9` nhưng không quá `9 × 10^18`, phải ép sang `long long` (ví dụ `1LL * a * b`). Nếu số dài trên 19 chữ số (như 100 node ở bài 0002), **mọi kiểu số nguyên nguyên thủy đều tràn**, bắt buộc mô phỏng từng chữ số (**Big Integer Simulation**).
    2. Trong Binary Search, công thức tìm trung điểm `(low + high) / 2` có thể tràn `int` nếu `low` và `high` cùng lớn cỡ `1.5 × 10^9`. Công thức chuẩn công nghiệp chống tràn là: **`int mid = low + (high - low) / 2;`**.
- **Cạm bẫy Unsigned Underflow với `.size()`:**
  - Hàm `.size()` của `std::vector` và `std::string` trả về kiểu không dấu **`size_t`**. Nếu vector rỗng (`nums.size() == 0`), biểu thức `nums.size() - 1` không ra `-1` mà bị **Unsigned Wrap-around** thành số khổng lồ `18,446,744,073,709,551,615`! Vì vậy luôn viết điều kiện vòng lặp là `i < nums.size()` hoặc ép kiểu `int n = (int)nums.size();` trước khi trừ.

### 3.2. Chia nguyên (Integer Division), Chia dư (Modulo) và Chuyển kiểu Số thực (IEEE 754 `double`)
- **Integer Division (Truncate Toward Zero) & Modulo (`%`):**
  - Khi cả hai toán hạng đều là số nguyên (`int / int`), CPU thực hiện phép chia trong miền số nguyên và **cắt bỏ hoàn toàn phần thập phân về phía 0** (ví dụ `5 / 2 == 2`, `19 / 10 == 1`).
  - Trong **Hệ đếm cơ số 10 (Base-10 Positional System)**, với mọi số nguyên không âm `sum`:
    - `sum % 10` trích xuất **chữ số hàng đơn vị** (`0..9`).
    - `sum / 10` dịch phải 1 hàng thập phân, cho ra **phần nhớ (Carry)** chuyển sang hàng kế tiếp.
- **Floating-Point Representation (`double` — chuẩn IEEE 754 64-bit) & Implicit Promotion:**
  - Kiểu `double` dùng 64 bit (1 bit dấu, 11 bit số mũ, 52 bit định trị) cho độ chính xác ~15–17 chữ số thập phân có nghĩa.
  - Theo quy tắc **Usual Arithmetic Conversions** của C++: trong biểu thức `(a + b) / 2`, vì `a`, `b`, `2` đều là `int`, phép chia nguyên `int / int` chạy trước (làm mất `.5`), sau đó kết quả nguyên mới được ép sang `double` lúc `return` -> đã quá muộn!
  - Khi viết `(a + b) / 2.0` (hoặc `static_cast<double>(a + b) / 2`), hằng `2.0` có kiểu `double` buộc trình biên dịch thực hiện **Implicit Floating-Point Promotion** nâng `a + b` lên `double` **trước khi chia**, bảo toàn chính xác phần thập phân `.5` (bài 0004).

### 3.3. Mã hóa Ký tự (`char`, Bảng mã ASCII) và Kỹ thuật Direct-Address Table
- Một biến `char` lưu một mã số nguyên 8-bit. Bộ mã **ASCII chuẩn (7-bit)** ánh xạ 1-1 mỗi ký tự văn bản thông dụng thành một số nguyên trong đoạn **`[0, 127]`**:
  - Chữ số `'0'` đến `'9'` nằm liên tiếp từ `48` đến `57` -> muốn đổi ký tự chữ số `c` sang giá trị số nguyên `0..9`, chỉ cần tính `c - '0'`.
  - Chữ hoa `'A'` đến `'Z'` nằm liên tiếp từ `65` đến `90`.
  - Chữ thường `'a'` đến `'z'` nằm liên tiếp từ `97` đến `122` -> muốn ánh xạ `'a'..'z'` về chỉ số mảng `0..25`, tính `c - 'a'`.
- **Direct-Address Table (Bảng địa chỉ trực tiếp):** Khi tập khóa (**Key Universe**) nhỏ và cố định (như 26 chữ cái thường hoặc 128 ký tự ASCII ở bài 0003), dùng trực tiếp mã số của khóa làm chỉ số mảng (`int table[128]`) cho phép truy cập **`O(1)` tuyệt đối ở mức phần cứng** mà không tốn bất kỳ chi phí băm hay cấp phát động nào. *(Lưu ý an toàn kiểu: ép `static_cast<unsigned char>(s[i])` với mảng 256 phần tử nếu dữ liệu có thể chứa byte mở rộng `128..255` để tránh chỉ số âm)*.

---

## Chương 4 - Bản Đồ Cấu Trúc Dữ Liệu Khi Nào Dùng Cái Gì

Hiểu kiến trúc vật lý bên dưới (**Underlying Implementation**) của các container trong **C++ STL (Standard Template Library)** giúp bạn biết chính xác vì sao mỗi cấu trúc có độ phức tạp như vậy và không bao giờ nhầm hàm thành viên giữa chúng.

### 4.1. Kiến trúc bên dưới và Đánh đổi (Trade-offs) của 4 cấu trúc cốt lõi

1. **Dynamic Array — `std::vector<T>` và `std::string` (Lưu trữ liên tiếp — Contiguous Memory):**
   - **Kiến trúc bên dưới:** Trên Stack chỉ giữ 3 trường quản lý (24 bytes trên máy 64-bit): con trỏ `data` trỏ tới **một khối nhớ liền mạch duy nhất** trên Heap, `size` (số phần tử đang chứa), và `capacity` (tổng số ô đã cấp phát sẵn). (`std::string` còn có tối ưu **SSO — Small String Optimization** giữ chuỗi ngắn ngay trên Stack không cần chạm Heap).
   - **Vì sao Random Access `nums[i]` đạt `O(1)` thực sự?** Vì các phần tử nằm sát nhau không khe hở, địa chỉ ô thứ `i` được tính bằng một phép nhân-cộng duy nhất: `Address(i) = data + i * sizeof(T)`, đồng thời CPU nạp sẵn cả dải ô lân cận vào Cache (**Spatial Locality**).
   - **Cơ chế `push_back` đạt Amortized `O(1)`:** Khi `size < capacity`, gắn vào cuối chỉ tốn 1 bước `O(1)`. Khi `size == capacity`, `vector` cấp phát khối nhớ mới gấp đôi (`2 * capacity`), di chuyển `n` phần tử cũ sang và hủy khối cũ (`O(n)`). Vì việc nhân đôi chỉ xảy ra ở các mốc lũy thừa của 2 (`1, 2, 4, 8, ...`), tổng chi phí sau `N` lần `push_back` là `N + (1 + 2 + 4 + ... + N) < 3N` -> chia trung bình mỗi lần chỉ tốn **Amortized `O(1)`**.
   - **Điểm yếu:** Chèn/xóa ở đầu hoặc giữa tốn **`O(n)`** (phải dịch toàn bộ phần tử phía sau); tìm kiếm tuyến tính trên mảng chưa sắp xếp tốn **`O(n)`**.

2. **Linked List — `ListNode*` (Singly) và `std::list<T>` (Doubly) (Lưu trữ phân tán nối con trỏ):**
   - **Kiến trúc bên dưới:** Các node nằm rải rác độc lập trên Heap; mỗi node tự mang dữ liệu `val` kèm con trỏ liên kết `next` (và `prev` với Doubly-Linked List).
   - **Điểm mạnh:** **Pointer Splicing (Cắt/nối con trỏ)** tại vị trí đã có con trỏ (như nối node mới vào `tail->next` ở bài 0002, hay xóa node kế tiếp) chỉ sửa 1–2 biến con trỏ trong **`O(1)` worst-case**, không bao giờ phải dịch chuyển hay cấp phát lại các phần tử khác.
   - **Đánh đổi:** Mất hoàn toàn Random Access — không có toán tử `[i]`, không biết sẵn `.size()` nếu chỉ cầm `ListNode* head`; truy cập phần tử thứ `k` buộc phải duyệt tuần tự (**Sequential Traversal**) mất **`O(k)`** và chịu nhiều **Cache Miss**.

3. **Hash Table — `std::unordered_set<K>` và `std::unordered_map<K, V>` (Bảng băm):**
   - **Kiến trúc bên dưới:** Duy trì một mảng các ngăn chứa gọi là **Buckets**. Khi đưa khóa `k` vào:
     1. **Hash Function (`std::hash<K>`):** Biến khóa `k` thành một số nguyên lớn `h`.
     2. **Bucket Mapping:** Chia lấy dư `idx = h % bucket_count` để nhảy thẳng tới bucket thứ `idx`.
     3. **Collision Resolution (Xử lý đụng độ bằng Separate Chaining):** Vì hai khóa khác nhau có thể ra cùng `idx`, mỗi bucket quản lý một danh sách liên kết các node rơi vào bucket đó. Khi tỷ lệ tải **Load Factor (`size / bucket_count`)** vượt ngưỡng (mặc định `1.0`), bảng băm tự động **Rehash** (tăng số bucket và phân phối lại toàn bộ khóa).
   - **Phân biệt vai trò:**
     - `std::unordered_set<K>`: Chỉ lưu tập khóa duy nhất `K` -> kiểm tra sự tồn tại (**Membership Testing**: `st.count(k)`, `st.insert(k)`, `st.erase(k)`).
     - `std::unordered_map<K, V>`: Lưu cặp `std::pair<const K, V>` (**Associative Key-Value Mapping**) -> ánh xạ từ khóa sang thông tin đi kèm (`mp[k] = v`). *Cảnh báo API:* Gọi `mp[k]` khi `k` chưa tồn tại sẽ **tự động chèn** cặp `(k, V{})` vào bảng; muốn chỉ kiểm tra mà không làm bẩn bảng phải gọi `mp.count(k)` hoặc `mp.find(k) != mp.end()`.
   - **Đánh đổi:** Trung bình **`O(1)`** mỗi thao tác, nhưng **Worst-case suy biến thành `O(n)`** nếu xảy ra đụng độ băm hàng loạt; các phần tử **không có thứ tự**; mỗi node trên chuỗi liên kết của bucket đều tốn một lần cấp phát Heap riêng (hệ số hằng lớn).

4. **Self-Balancing Binary Search Tree — `std::set<K>` và `std::map<K, V>` (Cây Đỏ-Đen / Red-Black Tree):**
   - **Kiến trúc bên dưới:** Cây nhị phân tìm kiếm thỏa bất biến: mọi khóa bên trái `<` khóa nút cha `<` mọi khóa bên phải, kết hợp quy tắc tô màu Đỏ-Đen và phép xoay cây (**Tree Rotations**) giữ chiều cao cây luôn bị chặn chặt bởi **`O(log n)`** trong mọi trường hợp.
   - **Điểm mạnh:** Duy trì dữ liệu **luôn có thứ tự tăng dần**, cam kết **Worst-case `O(log n)`** cho mọi thao tác chèn/xóa/tìm, hỗ trợ truy vấn biên nhị phân trực tiếp như `lower_bound(x)` (phần tử đầu tiên `>= x`) và `upper_bound(x)` (phần tử đầu tiên `> x`).
   - **Đánh đổi & Giới hạn cần nhớ rõ (từ lỗi bài 0004):** Chậm hơn Hash Table khi chỉ cần tìm bằng nhau; **không có Random Access theo thứ tự vị trí** (không thể lấy phần tử đứng giữa `tree[n/2]` trong `O(1)` hay `O(log n)` với `std::map` chuẩn); và `set`/`map` loại bỏ khóa trùng (muốn giữ khóa trùng phải dùng `std::multiset` / `std::multimap`).

### 4.2. Ma trận đối chiếu Độ phức tạp và Đặc tính kỹ thuật

| Cấu trúc STL / Kiểu | Bộ nhớ vật lý | Thứ tự phần tử | Khóa trùng? | Truy cập vị trí `i` | Tìm / Chèn / Xóa (Avg -> Worst) | Ngữ cảnh chọn dùng chuẩn |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `std::vector<T>` / `std::string` | Contiguous (Liền kề) | Giữ đúng thứ tự đưa vào (`0..n-1`) | Có | **`O(1)`** | Cuối: `O(1)` / Giữa: `O(n)` / Tìm: `O(n)` (`O(log n)` nếu đã sort) | Truy cập index, Two Pointers, Sliding Window, Binary Search, Stack. |
| `ListNode*` (Singly-Linked List) | Non-contiguous (Phân tán) | Tuyến tính 1 chiều theo `next` | Có | `O(n)` | Tại con trỏ đang đứng: **`O(1)`** / Tìm: `O(n)` | Đề cho `ListNode*`, ghép/tách/đảo dây liên kết không cấp phát lại mảng. |
| `Direct-Address Table` (`int[128]`) | Contiguous (Stack/Vector cố định) | Chỉ số chính là mã khóa (`0..K-1`) | Đếm tần suất / Lưu vị trí | **`O(1)`** | **`O(1)` cứng** (hệ số hằng nhỏ nhất) | Khóa là `char` ASCII (`128`/`256`), chữ cái `'a'..'z'` (`26`), số nguyên miền nhỏ. |
| `std::unordered_set` / `unordered_map` | Buckets + Linked Nodes (Heap) | Không có thứ tự | Không | Không hỗ trợ | **`O(1)`** -> `O(n)` | Tra cứu tồn tại / ánh xạ `key -> value` miền giá trị rộng (`-10^9..10^9`), không cần thứ tự. |
| `std::set` / `std::map` | Red-Black Tree Nodes (Heap) | Tự động sắp xếp tăng dần theo `Key` | Không (`multiset` mới có) | Không hỗ trợ | **`O(log n)`** -> **`O(log n)`** | Dữ liệu thêm/xóa động nhưng cần duy trì thứ tự hoặc tìm `lower_bound` / `upper_bound`. |

---

## Chương 5 - Độ Phức Tạp Big-O và Đọc Constraints Trước Khi Code

**Asymptotic Analysis (Phân tích tiệm cận)** đo lường tốc độ tăng trưởng của số phép toán (**Time Complexity**) và bộ nhớ (**Space Complexity**) theo kích thước đầu vào `N` khi `N` đủ lớn, độc lập với cấu hình máy chạy.

### 5.1. Time Complexity, Auxiliary Space Complexity và Quy tắc Tổ hợp
- **Time Complexity vs Auxiliary Space Complexity:**
  - **Time Complexity:** Tổng số phép toán cơ bản (so sánh, cộng trừ, gán, truy cập ô nhớ) thực hiện theo hàm của `N`.
  - **Auxiliary Space Complexity (Bộ nhớ phụ):** Lượng bộ nhớ **cấp phát thêm** để phục vụ thuật toán, **không tính** bộ nhớ chứa đầu vào sẵn có và thường tách riêng khỏi bộ nhớ bắt buộc phải cấp phát để chứa kết quả đầu ra (**Output Space**).
    - Ví dụ đối chiếu: Bài 0001 Brute Force dùng `O(1)` Auxiliary Space nhưng tốn `O(n^2)` Time; bản Hash Map đánh đổi **`O(n)` Auxiliary Space** để hạ Time xuống **`O(n)`** (**Space-Time Trade-off**). Bài 0002 tạo danh sách kết quả dài `max(m, n) + 1` node (Output Space `O(max(m, n))`), còn biến phụ chỉ có `dummy`, `tail`, `carry`, `val1`, `val2`, `sum` nên **Auxiliary Space là `O(1)`**.
- **Quy tắc Cộng và Quy tắc Nhân (tránh triệt để lỗi bài 0004 Lần 1):**
  - **Khối lệnh nối tiếp (Sequential Composition):** `T(n) = O(f(n)) + O(g(n)) = O(max(f(n), g(n)))`. (Ví dụ ở bài 0004 Bước 1: vòng trộn chạy tối đa `m + n` bước, hai vòng vét chạy phần còn lại -> tổng cộng đúng `m + n` bước = `O(m + n)`).
  - **Khối lệnh lặp / lồng nhau (Multiplicative Composition):** Lặp `K` lần một thao tác có chi phí `O(g(n))` sinh ra tổng chi phí **`O(K * g(n))`**.
    - Áp dụng: Một thao tác `map.insert` tốn `O(log n)`. Đặt nó trong vòng lặp chạy qua `m + n` phần tử sẽ tốn **`O((m + n) log(m + n))`** — lớn hơn rất nhiều so với cả `O(m + n)` lẫn `O(log(m + n))`.
    - Ngược lại, bất kỳ đề bài nào yêu cầu **tổng thời gian `O(log N)`** đều ngầm khẳng định: bạn **không được phép đọc toàn bộ dữ liệu đầu vào** (vì chỉ đọc qua 1 lượt đã là `Ω(N)`).

### 5.2. Amortized Analysis (Phân tích Khấu hao) — Vì sao `for` lồng `while` vẫn đạt `O(n)`?
Khi gặp hai vòng lặp lồng nhau, đừng đếm số chữ `for`/`while` mà hãy đếm **tổng số lần thân vòng lặp trong có thể được thực thi trên toàn bộ vòng đời chương trình** (**Aggregate Method**):
- **Trường hợp `O(n^2)` (Non-monotonic inner pointer):** Ở bài 0001 Brute Force (`for i = 0..n-1`, `for j = 0..i-1`), biến `j` bị **khởi tạo lại về `0` ở mỗi lượt `i` mới**. Tổng số bước là `0 + 1 + 2 + ... + (n - 1) = n(n - 1) / 2 = O(n^2)`.
- **Trường hợp Amortized `O(n)` (Monotonic Two Pointers):** Ở bài 0003 Sliding Window (`for right = 0..n-1`, `while (st.count(s[right])) { st.erase(s[left]); left++; }`), biến `left` được khai báo **ngoài** vòng `for`, khởi tạo bằng `0` duy nhất 1 lần và **chỉ tăng đơn điệu (`left++`), không bao giờ giảm**. Vì `left <= right < n`, câu lệnh `left++` trong thân `while` chỉ có thể chạy **tối đa `n` lần cộng dồn trên toàn bộ quá trình chạy hàm** (dù ở một lượt `right` cá biệt nó có thể nhảy vài bước, nhưng các lượt sau nó không phải nhảy lại những bước đó nữa). Tổng số thao tác trên `st` tối đa là `n` lần `insert` + `n` lần `erase` = `2n` = **`O(n)`**.

### 5.3. Constant Factor (Hệ số hằng) và Bảng dịch Constraints sang Thuật toán
- **Vì sao cùng `O(n)` nhưng thực tế chênh nhau 100 lần (333 ms vs 3 ms ở bài 0003)?**
  - Big-O ẩn đi hệ số hằng `c` trong `T(n) ≈ c * n`.
  - Với `std::unordered_set<char>`: mỗi bước `c` bao gồm tính hàm băm + cấp phát động `new` trên Heap + giải phóng `delete` + duyệt con trỏ bucket gây Cache Miss (`c` rất lớn).
  - Với `Direct-Address Table` (`int lastPos[128]` trên Stack): toàn bộ 512 bytes nằm trọn trong **L1 CPU Cache**, mỗi bước chỉ là 1 lệnh đọc/ghi địa chỉ cộng độ dời (`c` gần bằng 1 chu kỳ xung nhịp).
- **Bảng chuẩn dịch từ Constraints (`N`) sang Thuật toán mục tiêu** *(dựa trên ngưỡng máy chấm ~`10^7` – `10^8` phép toán cơ bản / giây)*:

| Ràng buộc kích thước `N` | Big-O tối đa được phép | Ý nghĩa thiết kế & Nhóm thuật toán khả thi |
| :--- | :--- | :--- |
| `N <= 20` | `O(2^N)` hoặc `O(N!)` | Không gian trạng thái mũ: Backtracking (Quay lui), Bitmask DP, vét cạn tổ hợp/hoán vị. |
| `N <= 400 - 500` | `O(N^3)` | Ba vòng lặp lồng nhau, Floyd-Warshall, Interval DP. |
| `N <= 2,000 - 5,000` | `O(N^2)` | Hai vòng lặp lồng nhau, Quy hoạch động 2 chiều *(trừ khi đề khóa chặt bằng Restrictions Check như bài 0004)*. |
| `N <= 10^5 - 5 * 10^5` | **`O(N)` hoặc `O(N log N)`** | **Vùng phổ biến nhất trên LeetCode** (bài 0001 `10^4`, bài 0003 `5*10^4`): Hash Table, Direct-Address Array, Two Pointers, Sliding Window, Sorting + Binary Search, Monotonic Stack, Heap. `O(N^2)` chắc chắn bị **TLE**. |
| `N >= 10^9` hoặc đề ép `O(log N)` | **`O(log N)` hoặc `O(1)`** | Không được phép duyệt tuyến tính `O(N)`: bắt buộc dùng **Binary Search**, Chia để trị logarit (như lũy thừa nhị phân), hoặc công thức Toán học đóng. |

---

## Chương 6 - Bốn Mô Hình Tư Duy Thuật Toán và Bài LeetCode Tương Tự

Mỗi thuật toán bền vững đều xoay quanh một **Invariant (Bất biến)** — một mệnh đề logic luôn đúng trước và sau mỗi bước chuyển trạng thái. Khi nắm được Invariant của 4 mô hình dưới đây, bạn sẽ giải được cả một họ hàng chục bài LeetCode mà không cần học thuộc code.

### 6.1 - Mô hình 1 Hash Lookup Tra cứu Phần Bù
- **Bài nguồn đã học:** [0001. Two Sum](/learnings/leetcode/0001-two-sum).
- **Phát biểu trừu tượng:** Cho dãy phần tử chưa sắp xếp (hoặc cần bảo toàn chỉ số gốc), cần kiểm tra sự trùng lặp, đếm tần suất, hoặc tìm cặp phần tử `(A[j], A[i])` với `j < i` thỏa phương trình `f(A[j], A[i]) = target`.
- **Core Invariant (Bất biến cốt lõi):** Tại đầu bước lặp thứ `i`, cấu trúc tra cứu `H` (Hash Map, Hash Set, hoặc Direct-Address Array) chứa **chính xác tập hợp toàn bộ các phần tử tiền tố `A[0 .. i - 1]`** (kèm metadata như index hoặc tần suất của chúng).
- **Cơ chế chuyển trạng thái (`O(n)` Time, `O(n)` hoặc `O(|Sigma|)` Auxiliary Space):**
  1. Tại vị trí `i`, biến đổi phương trình để cô lập giá trị cần tìm trong quá khứ (ví dụ **Complement / Phần bù** `need = target - A[i]`).
  2. Truy vấn `H` trong `O(1)` xem `need` đã nằm trong tiền tố `A[0 .. i - 1]` chưa. Nếu có -> kết luận ngay.
  3. Cập nhật `A[i]` vào `H` để duy trì đúng Invariant cho bước `i + 1`. *(Thứ tự "Truy vấn trước — Chèn sau" đảm bảo không bao giờ ghép nhầm phần tử `A[i]` với chính nó)*.
- **Edge Cases bắt buộc kiểm tra:** Hai phần tử giống hệt nhau tạo thành đáp án (ví dụ `[3, 3]`, `target = 6`); số âm và số `0`; mảng không có nghiệm.
- **Bài LeetCode tương tự để tự luyện (theo cấp độ tăng dần):**
  1. **217. Contains Duplicate (Easy):** Kiểm tra tồn tại hai phần tử bằng nhau `A[j] == A[i]` -> áp dụng trực tiếp Invariant trên với `std::unordered_set<int>`.
  2. **242. Valid Anagram (Easy):** Kiểm tra hai chuỗi có cùng bảng tần suất ký tự không -> thay Hash Map bằng **Direct-Address Table** kích thước `26` (`freq[c - 'a']`) để đạt `O(n)` Time, `O(1)` Space.
  3. **49. Group Anagrams (Medium):** Thiết kế **Canonical Key** (khóa chuẩn hóa đại diện cho cả nhóm đảo chữ, như chuỗi đã sắp xếp ký tự hoặc vector tần suất) để gom nhóm bằng `unordered_map<string, vector<string>>`.
  4. **560. Subarray Sum Equals K (Medium):** Kết hợp **Prefix Sum (Tổng tiền tố)** với mô hình Hash Lookup (`need = currentPrefixSum - k`) để đếm số đoạn con liên tiếp có tổng bằng `k` trong `O(n)`.
  5. **128. Longest Consecutive Sequence (Medium):** Tìm dãy giá trị liên tiếp `x, x+1, x+2...` dài nhất trong `O(n)` bằng `unordered_set` (chỉ bắt đầu đếm từ `x` khi `x - 1` không có trong tập hợp).

### 6.2 - Mô hình 2 Linked List Dummy Node và Tail
- **Bài nguồn đã học:** [0002. Add Two Numbers](/learnings/leetcode/0002-add-two-numbers).
- **Phát biểu trừu tượng:** Xây dựng mới, hợp nhất, lọc bỏ hoặc tái cấu trúc các nút của Singly-Linked List khi nút đầu tiên (**Head**) chưa xác định trước hoặc có nguy cơ bị xóa/thay đổi.
- **Core Invariant (Bất biến cốt lõi):**
  - **Sentinel / Dummy Head (`dummy`):** Một nút giả cố định đứng trước phần tử thật đầu tiên; `dummy->next` (hoặc `dummy.next` nếu đặt trên Stack) luôn trỏ tới đầu danh sách kết quả hợp lệ đã xây xong.
  - **Tail Pointer (`tail`):** Luôn trỏ chính xác vào **nút cuối cùng hiện tại** của danh sách đang xây (khởi tạo `tail = dummy`, khi chưa có nút thật nào thì chính `dummy` là nút cuối).
- **Cơ chế chuyển trạng thái (`O(n)` Time, `O(1)` Auxiliary Space):**
  1. Kiểm tra điều kiện bảo vệ `nullptr` riêng rẽ cho từng con trỏ nguồn (dùng toán tử `||` khi các nguồn có độ dài lệch nhau hoặc còn trạng thái treo như `carry != 0`).
  2. Trích xuất dữ liệu an toàn (nếu con trỏ nguồn `== nullptr` thì dùng giá trị trung hòa như `0`) và dịch con trỏ nguồn tiến lên `p = p->next`.
  3. Nối nút tiếp theo vào `tail->next` và lập tức cập nhật `tail = tail->next` để bảo toàn Invariant của `tail`.
  4. Sau khi thoát vòng lặp, trả về `dummy->next`.
- **Edge Cases bắt buộc kiểm tra:** Hai danh sách lệch độ dài lớn (ví dụ 1 nút và 99 nút); phát sinh nút mới ở cuối cùng sau khi cả hai danh sách đã hết (như `99 + 1 = 100` sinh thêm nút `carry = 1`); danh sách đầu vào rỗng (`nullptr`).
- **Bài LeetCode tương tự để tự luyện:**
  1. **21. Merge Two Sorted Lists (Easy):** Nối trực tiếp các node có sẵn của 2 Linked List tăng dần bằng `dummy` và `tail` (không cần `new` node mới — luyện thuần kỹ thuật **Pointer Splicing**).
  2. **206. Reverse Linked List (Easy):** Đảo ngược toàn bộ chiều liên kết `next` tại chỗ với `O(1)` Space — rèn kỷ luật lưu biến tạm `ListNode* nextNode = curr->next;` trước khi bẻ hướng `curr->next = prev;`.
  3. **141. Linked List Cycle (Easy):** Thuật toán **Floyd's Tortoise and Hare (Fast & Slow Pointers)**: con trỏ chậm đi 1 bước (`slow = slow->next`), con trỏ nhanh đi 2 bước (`fast = fast->next->next`) để phát hiện chu trình trong `O(1)` Space.
  4. **19. Remove Nth Node From End of List (Medium):** Kết hợp **Dummy Head** (để xử lý mượt trường hợp nút bị xóa chính là Head gốc) với hai con trỏ giữ khoảng cách cố định `n` bước.

### 6.3 - Mô hình 3 Two Pointers và Sliding Window
- **Bài nguồn đã học:** [0003. Longest Substring Without Repeating Characters](/learnings/leetcode/0003-longest-substring-without-repeating-characters) & [0004. Median of Two Sorted Arrays](/learnings/leetcode/0004-median-of-two-sorted-arrays) (Bước 1 — Merge).
- **Ba biến thể chuẩn của họ Two Pointers:**
  1. **Parallel Pointers on Two Sequences (Hai con trỏ song song trên 2 dãy đã sắp xếp — bài 0004 Bước 1):** Duy trì `i` trên dãy 1 và `j` trên dãy 2; ở mỗi bước chọn phần tử nhỏ hơn để bảo toàn thứ tự toàn cục, kết thúc bằng hai vòng lặp tuần tự vét phần dư.
  2. **Opposite-Direction / Converging Pointers (Hai con trỏ ngược chiều ép từ 2 đầu `left = 0, right = n - 1`):** Áp dụng trên **1 mảng đã sắp xếp**; dựa vào kết quả so sánh tại `(left, right)` để loại bỏ chắc chắn `left` (`left++`) hoặc `right` (`right--`) trong `O(1)` Space.
  3. **Same-Direction Variable-Size Sliding Window (Cửa sổ trượt kích thước động `[left .. right]` — bài 0003):** Áp dụng cho bài toán tìm **Contiguous Subarray / Substring** tối ưu (dài nhất hoặc ngắn nhất) thỏa điều kiện `P`.
- **Core Invariant của Sliding Window:** Ở cuối mỗi bước lặp của `right` (`0 <= right < n`), đoạn đóng `[left .. right]` là **cửa sổ hợp lệ thỏa điều kiện `P` dài nhất kết thúc tại `right`** (với bài tìm max), và cấu trúc trạng thái cửa sổ phản ánh chính xác các phần tử đang nằm trong `[left .. right]`.
  - Khi thêm `s[right]` làm vi phạm `P`, vòng `while` bên trong thu hẹp `left++` (kèm hoàn tác trạng thái của `s[left]`) vừa đủ tới khi `P` đúng trở lại. Độ dài đoạn đóng `[left .. right]` luôn bằng **`right - left + 1`**.
  - Nhờ tính đơn điệu của `left` và `right` (Chương 5.2), độ phức tạp đạt **Amortized `O(n)`**.
- **Edge Cases bắt buộc kiểm tra:** Chuỗi/mảng rỗng (`n == 0`); toàn bộ phần tử giống hệt nhau (`"bbbbb"`); toàn bộ phần tử đôi một phân biệt (`"abcdef"`); trùng lặp không nằm ở đầu cửa sổ mà nằm ở giữa (`"dvdf"`, `"abba"` — đặc biệt chú ý khi nhảy cóc `left = max(left, lastPos[c] + 1)` để `left` không bao giờ bị kéo giật lùi!).
- **Bài LeetCode tương tự để tự luyện:**
  1. **88. Merge Sorted Array (Easy):** Trộn hai mảng tăng dần ngay tại chỗ từ **cuối mảng về đầu mảng** để không ghi đè dữ liệu chưa xét.
  2. **167. Two Sum II - Input Array Is Sorted (Medium):** Bài mẫu kinh điển của **Converging Two Pointers** (`nums[left] + nums[right]` so với `target`) đạt `O(n)` Time, `O(1)` Auxiliary Space.
  3. **209. Minimum Size Subarray Sum (Medium):** Cửa sổ trượt tìm đoạn con liên tiếp **ngắn nhất** có tổng `>= target` (luyện đảo chiều: hễ cửa sổ **đã hợp lệ** thì cập nhật `minLen` và thu hẹp `left++` để tìm cửa sổ ngắn hơn nữa).
  4. **424. Longest Repeating Character Replacement (Medium)** & **567. Permutation in String (Medium):** Kết hợp Sliding Window với bảng tần suất `int freq[26]`.

### 6.4 - Mô hình 4 Binary Search Chặt Đôi Không Gian
- **Bài nguồn đang chinh phục:** [0004. Median of Two Sorted Arrays](/learnings/leetcode/0004-median-of-two-sorted-arrays) (Bước 2 — `O(log(min(m, n)))`).
- **Điều kiện tiên quyết bản chất (Monotonicity / Tính đơn điệu):** Binary Search không chỉ dùng để "tìm một số trong mảng", mà áp dụng được trên **bất kỳ không gian tìm kiếm rời rạc `[low .. high]` nào có tính phân đôi đơn điệu**: tồn tại một ranh giới sao cho một phía của ranh giới luôn làm điều kiện sai/quá nhỏ, phía kia luôn làm điều kiện đúng/quá lớn.
- **Core Invariant của Binary Search chuẩn (`while (low <= high)`):** Nếu nghiệm cần tìm tồn tại, nó **luôn nằm bên trong đoạn đóng `[low .. high]`**.
  - Tại mỗi bước, lấy trung điểm chống tràn `mid = low + (high - low) / 2`:
    - Nếu `mid` là nghiệm -> trả về ngay.
    - Nếu `mid` nằm ở vùng "quá lớn / lệch phải" -> nghiệm không thể ở `[mid .. high]`, thu hẹp không gian còn `[low .. mid - 1]` bằng `high = mid - 1`.
    - Nếu `mid` nằm ở vùng "quá nhỏ / lệch trái" -> nghiệm không thể ở `[low .. mid]`, thu hẹp không gian còn `[mid + 1 .. high]` bằng `low = mid + 1`.
  - Vì kích thước đoạn `high - low + 1` giảm đi ít nhất một nửa sau mỗi bước (và luôn giảm nghiêm ngặt nên không thể lặp vô tận), vòng lặp kết thúc sau tối đa **`⌊log2(N)⌋ + 1` bước = `O(log N)`**.
- **Nâng cấp lên Binary Search on Partition (Tìm vách ngăn — cơ chế cốt lõi của bài 0004 Bước 2):**
  - **Không gian tìm kiếm:** Không tìm trên giá trị phần tử, mà tìm trên **số lượng phần tử `i` lấy từ mảng ngắn hơn `nums1` đưa vào Nửa Trái**, nên miền tìm kiếm là `i ∈ [0, m]` (có `m + 1` vị trí cắt khả dĩ, với `m <= n`).
  - **Ràng buộc cân bằng kích thước:** Tổng số phần tử ở Nửa Trái được khóa cố định là `half = (m + n + 1) / 2`, suy ra số phần tử lấy từ `nums2` tự động là `j = half - i`. (Nhờ ép `m <= n` từ đầu, với mọi `i ∈ [0, m]` ta luôn chứng minh được `0 <= j <= n`, không bao giờ truy cập ngoài biên!).
  - **Điều kiện trật tự chéo & Lính canh vô cực (Infinity Sentinels):**
    - Đặt `left1 = (i == 0) ? INT_MIN : nums1[i - 1]`, `right1 = (i == m) ? INT_MAX : nums1[i]`, và tương tự cho `left2`, `right2`. Các giá trị **Sentinel** `INT_MIN` (`-∞`) và `INT_MAX` (`+∞`) đại diện cho vách ngăn chạm biên rỗng, giúp công thức so sánh đồng nhất mà không cần tách hàng chục nhánh `if/else`.
    - Vì bản thân mỗi mảng đã tăng dần (`left1 <= right1` và `left2 <= right2` luôn đúng), toàn bộ Nửa Trái `<=` toàn bộ Nửa Phải khi và chỉ khi **hai bất đẳng thức chéo** cùng đúng: **`left1 <= right2` và `left2 <= right1`**.
    - Tính đơn điệu để chặt đôi: Nếu `left1 > right2` thì `i` đang quá lớn -> `high = i - 1`; ngược lại (`left2 > right1`) thì `i` đang quá nhỏ -> `low = i + 1`.
- **Bài LeetCode tương tự để bắc cầu từ cơ bản đến Hard:**
  1. **704. Binary Search (Easy):** Rèn khung chuẩn `low = 0, high = n - 1`, `while (low <= high)`, `mid = low + (high - low) / 2` trên mảng đơn.
  2. **35. Search Insert Position (Easy):** Hiểu ý nghĩa của biên `low` sau khi vòng `while (low <= high)` kết thúc (`low` chính là vị trí đầu tiên `>= target` — cơ chế của `std::lower_bound`).
  3. **153. Find Minimum in Rotated Sorted Array (Medium)** & **33. Search in Rotated Sorted Array (Medium):** Phân tích tính đơn điệu từng phần trên mảng tăng dần bị xoay.
  4. **875. Koko Eating Bananas (Medium):** **Binary Search on Answer** — chặt đôi trên miền giá trị đáp án `[1 .. maxPile]` thay vì chỉ số mảng.
  5. **4. Median of Two Sorted Arrays (Hard):** **Binary Search on Partition** với độ phức tạp `O(log(min(m, n)))` Time và `O(1)` Auxiliary Space.

---

## Quy trình 5 câu hỏi chống lệch tư duy trước khi code

Trước khi đặt tay gõ dòng code đầu tiên cho bất kỳ bài LeetCode nào từ ngày 18/12/2026, hãy kiểm tra tuần tự 5 mục này:

1. **Function Signature & Type Safety:** Đầu vào truyền theo kiểu gì (`vector<int>&`, `string`, `ListNode*`)? Kiểu trả về là gì (`int`, `double`, `vector<int>`, `ListNode*`)? Có nguy cơ **Signed Integer Overflow** (cần `long long` hoặc `low + (high - low) / 2`), **Unsigned Underflow** (`.size()`), hay **Integer Division Truncation** (cần `/ 2.0`) không?
2. **Constraints -> Target Asymptotic Complexity:** Kích thước `N` tối đa là bao nhiêu? Đề có khóa cứng yêu cầu độ phức tạp (như `O(n)` hay `O(log(m + n))` qua **Restrictions Check**) không? Từ Bảng Chương 5.3, nhóm độ phức tạp nào bị loại ngay từ đầu?
3. **Problem Invariant & Edge Cases:** Thuộc tính nào của dữ liệu phải được bảo toàn (chỉ số gốc, tính liên tiếp của Substring/Subarray, thứ tự tăng dần có sẵn)? Các biên đặc biệt nào có thể xuất hiện trong Constraints (`N = 0`, 1 mảng rỗng, toàn phần tử trùng nhau, `nullptr`, nhớ `carry` ở chữ số cuối)?
4. **Data Structure & Algorithmic Paradigm Selection:** Dựa trên Chương 4 và Chương 6, cấu trúc nào khớp nhất với thao tác cốt lõi (Direct-Address Table `int[128]` vs `unordered_map`/`unordered_set` vs `Dummy + Tail` vs `Two Pointers / Sliding Window` vs `Binary Search`)?
5. **Scope & Control Flow Layout:** Những biến nào là **Persistent State** phải khai báo **trước** vòng lặp? Những biến nào là **Transient State** khai báo **bên trong** vòng lặp? Các vòng lặp đặt **nối tiếp** hay **lồng nhau**? Và câu lệnh `return` là **Early Return** khi tìm trúng nghiệm hay **Post-Loop Return** sau khi duyệt xong?
