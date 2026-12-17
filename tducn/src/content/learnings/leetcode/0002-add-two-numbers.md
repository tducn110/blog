---
title: "0002. Add Two Numbers — Vượt Qua Bẫy Tràn Số 100 Chữ Số & Làm Chủ Singly-Linked List"
description: "Nhật ký 5 lần thử bài Add Two Numbers: vì sao không thể ghép 100 node thành số nguyên, phân biệt con trỏ ListNode* với std::vector, ngữ nghĩa thoát hàm của return và kỹ thuật Sentinel/Dummy Node + Tail."
track: "leetcode"
kind: "problem"
problemId: "0002"
difficulty: "Medium"
status: "Done"
attempts: 5
complexity: "O(max(m, n)) Time · O(1) Aux Space"
patterns: ["Singly-Linked List","Dummy Node + Tail","Carry Simulation"]
tags: ["LeetCode","DSA","Cpp","LinkedList","Pointers","Simulation"]
publishDate: 2026-12-17T18:22:00+07:00
order: 3
recommendedFont: "sans"
lang: "vi"
---
- **Ngày hoàn thành:** 17/12/2026
- **Trạng thái:** Done (`O(max(m, n))`)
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
- Copy lại `struct ListNode` vào trong `class Solution`.
- Viết `l1(vector<int>& nums, int target)` và dùng `for(int i = nums.size(); i > 0; i--)` để duyệt ngược.
- Ý tưởng: duyệt ngược `2, 4, 3` để ghép thành số `342`, làm tương tự với `l2`, rồi lấy `l1 + l2`.

---

## 2. Phân tích cặn kẽ: Bạn đang hiểu thế nào -> Vì sao sai -> Khắc phục ngay

### Code Lần 1 (nguyên văn)
```cpp
class Solution {
public:
 //Define Singly-linked list :
        struct ListNode{
            int val;
            ListNode *next;
            ListNode() : val(0), next(nullptr) {}
            ListNode(int x): val(x), next(nullptr){}
            ListNode(int x, ListNode*next) : val(x), next(next) {}        }
    }
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        l1(vector<int>& nums, int target){
            for(int i=nums.size();i>0;i--){
                nums[i]=target;
                // t nghix laf se phai thuc hien phep ghep so tuc la cho duyet mang 2  4 3 thi duyet nguoc roi sau do se ghep theo thu tu 3 4 2 xong roi khai bao tuong tu voi l2 roi sau do lay l1+l2 la xong dung k ? 
            }
        }
       
};
```

### A. Copy `struct ListNode` vào trong `class Solution`
- **Bạn đang hiểu thế nào khi viết:** Nghĩ rằng phải tự khai báo lại cấu trúc `ListNode` ở phần giải thì máy mới hiểu `ListNode` là gì.
- **Vì sao hiểu sai:**
  - Phần comment ở đầu bài chỉ là **bản vẽ hướng dẫn** mà LeetCode in ra cho bạn đọc để biết cấu tạo của mỗi node (gồm giá trị `val` và mũi tên `next`). Bản thân hệ thống đã biên dịch sẵn kiểu `ListNode` ở bên ngoài rồi.
  - Khi bạn copy dán vào bên trong `class Solution`, bạn vô tình tạo ra một "loại node mới" nằm riêng trong `Solution`, bị xung đột kiểu với `ListNode` bên ngoài. Ngoài ra lúc copy còn thiếu dấu chấm phẩy kết thúc `struct` và dư dấu ngoặc nhọn làm đóng nhầm `class Solution` trước khi khai báo hàm.
- **Khắc phục ngay:** Tuyệt đối **không copy** phần comment định nghĩa `ListNode` vào `class Solution`. Chỉ đọc comment để biết tên trường dữ liệu (`val`, `next`) và cách khởi tạo node.

### B. Nhầm `ListNode* l1` với `vector<int>` và viết hàm lồng hàm
- **Bạn đang hiểu thế nào khi viết:**
  - Thấy ví dụ đề ghi `l1 = [2,4,3]` nên tưởng `l1` là một mảng `vector` giống bài Two Sum.
  - Nghĩ `l1(vector<int>& nums, int target)` là cách biến/xử lý `l1` như một hàm nhận vào mảng `nums` và `target`.
- **Vì sao hiểu sai:**
  1. **Nhầm cấu trúc dữ liệu (`Vector` vs `Linked List`):**
     - `vector` giống một **dãy tủ đánh số `0, 1, 2...`**: biết ngay độ dài và nhảy thẳng vào bất kỳ ngăn nào.
     - `Linked List` giống trò **truy tìm theo manh mối**: bạn không biết tổng số trạm, không có số thứ tự, không đi giật lùi được. Bạn chỉ cầm tờ chỉ đường tới trạm đầu tiên (`l1`); ở mỗi trạm chỉ xem được con số tại trạm đó và mũi tên đi tiếp tới trạm sau (hoặc hết đường).
  2. **Nhầm lẫn cú pháp hàm trong C++:** C++ không cho phép định nghĩa một hàm khác lồng bên trong thân hàm `addTwoNumbers`. Hơn nữa `l1` đang là tên **biến đầu vào**, không phải tên hàm; còn `nums` và `target` là tàn dư của bài Two Sum, không tồn tại trong bài này.
- **Khắc phục ngay:** Tách bạch hoàn toàn 2 cấu trúc: gặp `ListNode*` thì bỏ ngay thói quen dùng `.size()` hay chỉ số `[i]`, thay bằng tư duy **đi từng bước một chiều từ trạm đầu tới khi hết đường**.

### C. Lỗi đếm ngược vị trí (`for i = size; i > 0`) và phép gán (`nums[i] = target`)
- **Bạn đang hiểu thế nào khi viết:** Muốn đếm ngược từ phần tử cuối cùng về đầu mảng, rồi lấy từng giá trị ở vị trí `i` ra ngoài để ghép thành số.
- **Vì sao hiểu sai:**
  1. **Sai ranh giới vị trí (Index):** Máy tính đếm vị trí từ `0`. Một mảng có 3 phần tử chỉ có vị trí `0, 1, 2`. Xuất phát tại vị trí bằng đúng độ dài (`3`) là bước ra ngoài vùng nhớ hợp lệ ngay lượt đầu; còn dừng khi `> 0` lại bỏ rơi mất phần tử đầu tiên ở vị trí `0`.
  2. **Nhầm phép gán `=` với phép lấy giá trị:** Dấu `=` đơn nghĩa là **ghi đè giá trị bên phải vào ô nhớ bên trái**. Viết `nums[i] = target` là xóa giá trị đang có trong mảng để chép `target` đè lên, ngược hoàn toàn với ý định đọc giá trị ra.
- **Khắc phục ngay:** Nhớ quy tắc bất di bất dịch: vị trí hợp lệ luôn là `0` đến `độ_dài - 1`; dấu `=` luôn là **ghi vào**, không phải **đọc ra**.

### D. Tư duy thuật toán: Muốn duyệt ngược -> ghép thành số nguyên -> cộng `l1 + l2`
- **Bạn đang hiểu thế nào khi viết:** Thấy ví dụ `2 -> 4 -> 3` đại diện cho số `342`, nên nghĩ cách tự nhiên là đọc ngược lại, ghép thành `342` và `465`, rồi cộng thẳng `l1 + l2` ra `807`.
- **Vì sao hiểu sai (3 lỗi gốc rễ):**
  1. **Đi ngược chủ ý của đề bài:** Khi cộng tay hai số, ta luôn phải cộng từ **hàng đơn vị** (phải sang trái) vì còn phải nhớ sang hàng tiếp theo. Nhưng Linked List chỉ đi được **một chiều từ đầu đến cuối**. Vì vậy đề bài **cố tình xếp ngược sẵn** hàng đơn vị lên đầu (`2 -> 4 -> 3`) để bạn chỉ cần đi xuôi một mạch là khớp đúng thứ tự cộng tay, **không cần đảo ngược**.
  2. **Tràn bộ nhớ số nguyên (Integer Overflow):** Một biến số nguyên thông thường trong C++ chỉ chứa tối đa khoảng 10 chữ số (`int`) hoặc 18–19 chữ số (`long long`). Đề bài cho danh sách dài tới **100 node** (số có 100 chữ số) -> cố ghép thành một con số sẽ bị tràn ô nhớ và ra kết quả rác.
  3. **Không cộng trực tiếp 2 con trỏ và sai kiểu trả về:** `l1` và `l2` là địa chỉ trạm đầu tiên, không thể dùng `l1 + l2`. Đồng thời đề yêu cầu trả về **một Linked List mới** (chứ không phải một con số), và cuối hàm phải có lệnh `return` trả về danh sách kết quả đó.
- **Khắc phục ngay:** Chuyển sang tư duy **cộng từng trạm như tiểu học**:
  - Đi song song từ đầu đến cuối cả 2 danh sách, dùng một biến nhớ (`carry`, ban đầu là `0`).
  - Tại mỗi bước, cộng chữ số ở trạm 1 (nếu còn) + chữ số ở trạm 2 (nếu còn) + biến nhớ -> lấy **hàng đơn vị** (`tổng chia lấy dư cho 10`) tạo thành node mới gắn vào kết quả, giữ lại **phần nhớ** (`tổng chia nguyên cho 10`) cho bước kế tiếp.
  - Tiếp tục cho đến khi cả 2 danh sách đều hết và không còn số nhớ.

### E. Lần thử thứ 2 (cố áp dụng Linked List nhưng trộn lẫn `for`, `while` và syntax)
**Code đã viết:**
```cpp
int carry=0;
for(int i=0;i<=l1;i++)||for(int i=0;i<=l2;i++){
    l1->val+l2->val%10=next;
}
l1->val;
l1=l1->next;
while(l1!=nullptr||l2!=nullptr||carry!=0){
    new ListNode(x)
}
```
- **Bạn đang hiểu thế nào khi viết:**
  - Nghĩ cần `for` để duyệt `l1`, `l2` rồi nối bằng `||` (hoặc); muốn cộng 2 số chia lấy dư cho 10 rồi gán vào `next`; nhớ syntax `l1->val`, `l1 = l1->next`, `while(...)`, `new ListNode(x)` trong ghi chú nhưng đặt rời rạc chưa ghép thành một quy trình.
- **Vì sao hiểu sai:**
  1. **Dùng `for` nối `||` và so sánh `i <= l1`:**
     - `||` là toán tử logic nối **hai điều kiện đúng/sai**, không nối được 2 vòng lặp `for`.
     - `i` là số đếm (`int`), còn `l1` là **địa chỉ ô nhớ** (`ListNode*`) -> không so sánh `i <= l1` được.
     - Vòng `while (l1 != nullptr || l2 != nullptr || carry != 0)` **chính là** vòng lặp duyệt Linked List rồi, không cần vòng `for` nào ở trên nữa.
  2. **Biểu thức `l1->val + l2->val % 10 = next;` (4 lỗi cùng lúc):**
     - **Ưu tiên phép toán:** `%` chạy trước `+`, nên thiếu ngoặc sẽ thành `l1->val + (l2->val % 10)` thay vì `(tổng) % 10`.
     - **Chiều phép gán `=`:** Phải là `biến_nhận = giá_trị`, không viết ngược `biểu_thức = biến`.
     - **`next` là con trỏ nối node, không phải biến chứa số:** Node mới được tạo ra phải gắn vào `tail->next`, không phải gán một con số vào `next`.
     - **Quên `carry` và quên kiểm tra `nullptr`:** Nếu 1 trong 2 list ngắn hơn đã hết trước (`nullptr`), đọc `->val` sẽ làm **sập chương trình (Crash)**. Phải kiểm tra nếu node còn khác `nullptr` mới lấy `->val`, hết rồi thì coi giá trị là `0`.
  3. **Đặt `l1->val;` và `l1 = l1->next;` ở ngoài `while`:**
     - `l1->val;` đứng một mình không làm gì cả (đọc ra rồi bỏ).
     - `l1 = l1->next;` phải nằm **bên trong** `while` (kèm kiểm tra `if (l1 != nullptr)`) để mỗi lượt lặp tiến thêm 1 bước; đặt ngoài `while` thì vòng `while` đứng im tại chỗ (lặp vô tận).
  4. **Tạo `new ListNode(x)` nhưng không móc vào dây kết quả:**
     - `x` chưa được tính/khai báo.
     - Tạo node mới mà không gán vào đuôi danh sách kết quả thì node đó bị trôi mất. Cần một **nút giả (`dummy`)** giữ đầu dây và một con trỏ **`tail`** chạy ở đuôi để móc từng node mới vào (`tail->next = ...` rồi `tail = tail->next`).

### F. Lần thử thứ 3 (đã đúng khung `while`, nhưng sai nặng về `return`, khởi tạo node và móc `tail`)
**Code đã viết:**
```cpp
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
      int carry=0;
      ListNode* dummy;
        ListNode() : carry(0), next(tail){}
        while(l1!=nullptr||l2!=nullptr||carry!=0){
            if(l1!=nullptr)
            {
                return l1->val;

            }
            return 0;
        if (l2!=nullptr){
            return l2->val;

        }
        return 0;
    sum=val1+val2+carry;
    carry=sum/10.

        }
    new ListNode(sum%=10, next(tail))
        }
       
};
```
- **Tiến bộ rõ rệt:** Đã bỏ được `struct ListNode` copy và vòng `for`, đã nắm khung `while (l1 != nullptr || l2 != nullptr || carry != 0)` và tư duy `dummy` / `tail` / `carry`.
- **Lỗ hổng Lý thuyết (quan trọng nhất ở lần này — không chỉ là syntax):**
  1. **Hiểu sai bản chất lệnh `return`:** Bạn viết `return l1->val;` và `return 0;` vì nghĩ `return` là "đưa giá trị ra cho dòng dưới tính `val1`, `val2`". Thực tế `return` sẽ **thoát ngay khỏi toàn bộ hàm `addTwoNumbers`** (và `int` cũng sai kiểu trả về `ListNode*` của hàm). Để giữ giá trị dùng tiếp trong vòng lặp, phải **khai báo và gán biến** (`int val1 = 0;`, `if (...) val1 = l1->val;`), tuyệt đối không `return`.
  2. **Nhầm cú pháp định nghĩa constructor với cách tạo object:** `ListNode() : val(0), next(nullptr) {}` là cú pháp **viết bên trong `struct`** để định nghĩa khuôn, không dùng để tạo node trong hàm. Muốn tạo node mới phải dùng `new ListNode(0)`.
  3. **Chưa dịch con trỏ `l1`, `l2` trong `while`:** Nếu không có `if (l1 != nullptr) l1 = l1->next;` (và tương tự với `l2`), vòng `while` sẽ lặp mãi tại node đầu tiên (**lặp vô tận**).
  4. **Đặt tạo node mới ngoài `while` & không nối dây:** Mỗi lượt cộng trong `while` sinh ra 1 chữ số -> phải tạo node mới và móc vào `tail->next` ngay **bên trong `while`**, rồi tiến `tail = tail->next;`. Đồng thời không truyền `tail` vào `next` của node mới (làm tạo vòng tròn khép kín); node mới chỉ cần `new ListNode(sum % 10)` (mặc định `next` là `nullptr`).
- **Lỗ hổng Syntax:**
  - `ListNode* dummy;` chưa gán `new ListNode(0)`, và chưa khai báo `ListNode* tail = dummy;`.
  - Biến `val1`, `val2`, `sum` chưa được khai báo kiểu `int`.
  - `carry = sum / 10.` gõ nhầm dấu chấm `.` thay vì dấu chấm phẩy `;`.
  - Thiếu `;` sau `new ListNode(...)`, thiếu `return dummy->next;` ở cuối hàm, và dư 1 dấu `}`.

### G. Lần thử thứ 4 (đã rất sát — chỉ còn sai thứ tự trong/ngoài `while` và quên gán `tail->next`)
**Code đã viết:**
```cpp
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
      int carry=0;
      ListNode* dummy=new ListNode(0);
      ListNode* tail=dummy;
        ListNode(): carry(0), next(tail){};
        while(l1!=nullptr||l2!=nullptr||carry!=0){
            int val1=0;
            int val2=0;
            if(l1!=nullptr){
                val1=l1->val;
                l1=l1->next;
            }
            if(l2!=nullptr){
                val2=l2->val;
                l2=l2->next;
            }
             new ListNode(sum%=10)
             tail=tail->next;
        }
       
    sum=val1+val2+carry;
    carry=sum/10;

        }
   
        }
       
};
```
- **Tiến bộ:** Khởi tạo `carry`, `dummy`, `tail`, vòng `while`, và 2 khối `if` lấy `val1`/`val2` + dịch `l1`/`l2` đã **đúng hoàn toàn**.
- **Lỗi còn lại:**
  1. **Còn sót dòng `ListNode(): carry(0), next(tail){};`:** Dư và sai cú pháp -> xóa hẳn.
  2. **Sai vị trí & thứ tự thực thi (`sum` và `carry` đặt ngoài `while`):**
     - `val1`, `val2` chỉ sống bên trong `while`, và bạn cần tính `int sum = val1 + val2 + carry;` + `carry = sum / 10;` **bên trong `while`, ngay trước khi tạo node mới**.
     - Dùng `sum % 10` (không dùng `%=` vì `%=` sửa trực tiếp giá trị của `sum`).
  3. **Chưa gán node mới vào `tail->next`:** Viết trơ `new ListNode(...)` (thiếu `;`) thì `tail->next` vẫn là `nullptr`, nên `tail = tail->next;` ở dòng dưới sẽ làm `tail` biến thành `nullptr` và gây crash ở lượt sau. Phải gán `tail->next = new ListNode(sum % 10);`.
  4. **Thiếu `return dummy->next;` cuối hàm và dư 1 dấu `}`.**

### H. Lần thử thứ 5 (2 lỗi nhỏ cuối cùng trước khi pass)
**Code đã viết (đoạn cuối trong `while`):**
```cpp
tail->next = new ListNode(sum % 10);
return dummy->next;
}
```
- **Lỗi 1:** Đặt `return dummy->next;` **bên trong** vòng `while` -> thoát hàm ngay sau node đầu tiên. Phải đặt **sau** dấu `}` đóng `while`.
- **Lỗi 2:** Quên dịch `tail = tail->next;` -> lượt sau sẽ ghi đè lên `dummy->next` làm mất node cũ.
- **Kết quả sau khi sửa 2 dòng này:** Submit **PASS** trên LeetCode!

### Tổng kết 3 lỗ hổng gốc rễ qua bài 0002
1. **Lý thuyết nền tảng C++:**
   - Hiểu bản chất Linked List (duyệt một chiều bằng con trỏ `->val`, `->next`, `nullptr`) khác hoàn toàn mảng/`vector`.
   - Hiểu lệnh `return` là **thoát toàn bộ hàm ngay lập tức**, không phải dùng để truyền giá trị sang biến ở dòng dưới.
   - Phân biệt cú pháp **định nghĩa constructor** (`ListNode() : ... {}` trong `struct`) với **tạo node mới** (`new ListNode(x)`).
   - Phạm vi & thứ tự thực thi: mọi bước tính `sum`, cập nhật `carry`, tạo node mới, móc `tail->next` và đẩy `tail`, `l1`, `l2` đều phải nằm đúng thứ tự **bên trong `while`**.
2. **Syntax C++:** Khai báo kiểu biến (`int sum`), chấm phẩy `;` (không gõ `.`), không dùng `sum %= 10` khi còn cần `sum` nguyên vẹn, kiểm soát cặp ngoặc `{ }`.
3. **Thuật toán & Kỹ thuật Linked List:**
   - Đọc **Constraints** trước khi chọn cách giải (list dài tới 100 node -> loại ngay cách ghép thành số nguyên do tràn số).
   - Kỹ thuật **Dummy Node (`dummy`) + Con trỏ đuôi (`tail`)**: giúp xây Linked List mới mượt mà, không cần tách trường hợp đặc biệt cho node đầu tiên.

---

## 3. Lý thuyết nền tảng & Ý nghĩa của Constraints

### 3.1. Bản chất Singly-Linked List (Danh sách liên kết đơn)
- **Cấu tạo mỗi Node (`struct ListNode`):** Gồm đúng 2 thành phần: `val` (giá trị số nguyên) và `next` (con trỏ `ListNode*` lưu địa chỉ của node kế tiếp; node cuối cùng có `next == nullptr`).
- **So sánh nhanh với `vector`:**
  - `vector`: các ô nhớ nằm **liền kề**, biết sẵn `.size()`, truy cập thẳng `nums[i]` trong `O(1)`.
  - `Linked List`: các node nằm **rải rác trong RAM** và móc nối bằng con trỏ `next`, không có `.size()`, không dùng `l1[i]`, chỉ đi xuôi một chiều từ đầu tới khi gặp `nullptr`.
- **Phân biệt toán tử `.` (dot) và `->` (arrow):**
  - Dùng **`.`** khi biến là **đối tượng thường (trên Stack)**: vd `ListNode dummy(0);` -> truy cập bằng `dummy.val`, `dummy.next`.
  - Dùng **`->`** khi biến là **con trỏ (lưu địa chỉ)**: vd `ListNode* l1` -> truy cập bằng `l1->val`, `l1->next` (tương đương `(*l1).val`).
- **Phân biệt định nghĩa Constructor vs tạo Node mới:**
  - `ListNode(int x) : val(x), next(nullptr) {}` là **cú pháp định nghĩa khuôn** nằm bên trong `struct` (LeetCode đã viết sẵn ở ngoài, không copy lại vào `class Solution`).
  - `new ListNode(x)` là **câu lệnh tạo 1 node thật** trên Heap và trả về con trỏ `ListNode*` trỏ vào node đó.
- **Kỹ thuật Dummy Node (`dummy`) + Con trỏ đuôi (`tail`):**
  - `dummy` là **nút giả đứng cố định** ở đầu dây để giữ mốc, giúp ta không phải viết `if/else` tách riêng trường hợp tạo node đầu tiên.
  - `tail` là **con trỏ di động** luôn đứng ở cuối dây để móc từng node mới vào (`tail->next = ...; tail = tail->next;`). Kết thúc chỉ cần trả về `dummy->next`.
- **Nguyên tắc an toàn với `nullptr` & bản chất lệnh `return`:**
  - Truy cập `p->val` hoặc `p->next` khi `p == nullptr` sẽ làm **sập chương trình (Null Pointer Dereference / Crash)** -> luôn kiểm tra `if (p != nullptr)` trước.
  - Lệnh `return` sẽ **kết thúc và thoát toàn bộ hàm ngay lập tức** (không dùng để gán giá trị tạm cho biến trong vòng lặp).
- **Phép chia nguyên `/` và chia lấy dư `%` (cộng từng chữ số):**
  - Với `sum = val1 + val2 + carry` (tối đa `9 + 9 + 1 = 19`):
    - Hàng đơn vị ghi vào node mới: `sum % 10`.
    - Phần nhớ chuyển sang hàng kế tiếp: `carry = sum / 10`.
  - **Thứ tự ưu tiên phép toán:** `*`, `/`, `%` chạy **trước** `+`, `-` -> luôn tách ra biến `sum` hoặc bọc ngoặc `(...)` trước khi chia `% 10`, và dùng `sum % 10` (không dùng `%=` nếu còn cần `sum` cho `sum / 10`).

### 3.2. Constraints (Ràng buộc đề bài) & Độ phức tạp
Trong LeetCode, **Constraints** là "luật chơi" về giới hạn dữ liệu đầu vào mà hệ thống cam kết sẽ test — đọc kỹ ngay từ đầu giúp chọn đúng thuật toán và biết trường hợp nào **không cần lo**:

- **Số lượng node của mỗi list trong `[1, 100]`:**
  - Có ít nhất `1` node -> không có chuyện list rỗng hoàn toàn ngay từ đầu.
  - Tối đa `100` node (số có tới 100 chữ số) -> vượt xa `int` (~10 chữ số) và `long long` (~19 chữ số), đây là lý do **cấm cửa** cách ghép thành số nguyên (bị tràn số) và buộc phải cộng từng node.
- **`0 <= Node.val <= 9`:**
  - Mỗi node chắc chắn là đúng 1 chữ số đơn -> tổng mỗi lượt tối đa `9 + 9 + 1 = 19`, nên biến nhớ `carry` chỉ có thể là `0` hoặc `1`.
- **Không có chữ số `0` vô nghĩa đứng đầu (no leading zeros):**
  - Ví dụ không có số kiểu `007`, chỉ có số `0` đứng một mình -> dữ liệu sạch, không cần xử lý xóa số `0` thừa ở cuối danh sách kết quả.

**Độ phức tạp bài làm của bạn:**
- **Time Complexity:** `O(max(m, n))` — duyệt đúng 1 lần qua cả 2 danh sách có độ dài `m` và `n` (tối ưu tuyệt đối).
- **Space Complexity:** `O(max(m, n))` cho danh sách kết quả trả về (`O(1)` bộ nhớ phụ ngoài output).
- **Ghi chú C++ về Stack vs Heap cho `dummy` (để biết thêm):**
  - Dùng `ListNode* dummy = new ListNode(0);` cấp phát trên **Heap** mà không `delete` sẽ để lại 1 node rác nhỏ (trên LeetCode không sao).
  - Nếu muốn tự giải phóng bộ nhớ sạch sẽ khi thoát hàm, có thể khai báo `dummy` trên **Stack**: `ListNode dummy(0); ListNode* tail = &dummy;` và cuối hàm `return dummy.next;` (chú ý dấu `.` vì `dummy` là biến thường, không phải con trỏ).

---

## 4. Luồng chạy đúng bằng lời (Mental Model chuẩn trước khi gõ code)
Hãy tưởng tượng bạn đang xâu một chuỗi hạt kết quả:
1. Tạo 1 **nút giả (`dummy`)** để làm móc giữ đầu dây, và 1 con trỏ **`tail`** ban đầu đứng tại `dummy`. Tạo `carry = 0`.
2. Mở vòng lặp `while (l1 != nullptr || l2 != nullptr || carry != 0)`:
   - Lấy giá trị của `l1` (nếu `l1 != nullptr` thì lấy `l1->val`, hết rồi thì lấy `0`).
   - Lấy giá trị của `l2` (nếu `l2 != nullptr` thì lấy `l2->val`, hết rồi thì lấy `0`).
   - Tính `sum = val1 + val2 + carry`.
   - Tính số nhớ mới: `carry = sum / 10`.
   - Tạo hạt mới với giá trị `sum % 10` và **móc vào sau `tail`**, sau đó dời `tail` tới hạt vừa móc.
   - Nếu `l1` chưa hết thì tiến `l1` sang node tiếp theo; tương tự với `l2`.
3. Hết `while`, trả về **hạt ngay sau `dummy`** (bỏ qua nút giả ban đầu).

---

## 5. Syntax C++ đầy đủ cho Linked List cần nhớ
- **Khởi tạo nút giả & con trỏ đuôi:**
  - Trên Heap: `ListNode* dummy = new ListNode(0);` và `ListNode* tail = dummy;` -> cuối hàm `return dummy->next;`
  - Trên Stack (tự giải phóng bộ nhớ): `ListNode dummy(0);` và `ListNode* tail = &dummy;` -> cuối hàm `return dummy.next;`
- **Vòng lặp duyệt song song 2 Linked List + biến nhớ:**
  - `while (l1 != nullptr || l2 != nullptr || carry != 0) { ... }` *(toán tử `||` là HOẶC, `&&` là VÀ, `!=` là khác)*.
- **Đọc giá trị và tiến node an toàn (tránh crash `nullptr`):**
  - `int val1 = 0;`
  - `if (l1 != nullptr) { val1 = l1->val; l1 = l1->next; }`
- **Tính tổng, biến nhớ và móc node mới vào đuôi:**
  - `int sum = val1 + val2 + carry;`
  - `carry = sum / 10;`
  - `tail->next = new ListNode(sum % 10);`
  - `tail = tail->next;`
- **Trả kết quả sau khi kết thúc `while`:** `return dummy->next;`

---

## 6. Trạng thái
- [x] Đã tự viết lại code
- [x] Đã submit thành công trên LeetCode

---

## 7. Code hoàn chỉnh của bạn (`O(max(m, n))`)
```cpp
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        int carry = 0;
        ListNode* dummy = new ListNode(0);
        ListNode* tail = dummy;
        while (l1 != nullptr || l2 != nullptr || carry != 0) {
            int val1 = 0;
            int val2 = 0;
            if (l1 != nullptr) {
                val1 = l1->val;
                l1 = l1->next;
            }
            if (l2 != nullptr) {
                val2 = l2->val;
                l2 = l2->next;
            }
            int sum = val1 + val2 + carry;
            carry = sum / 10;
            tail->next = new ListNode(sum % 10);
            tail = tail->next;
        }
        return dummy->next;
    }
};
```
