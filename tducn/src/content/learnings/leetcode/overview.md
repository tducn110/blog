---
title: "Tổng Quan Quy Ước Học Tập, Bảng Tiến Độ & Checklist Ngày 18/12/2026"
description: "Bảng điều phối tiến độ LEARNINGS/leetcode, Learning Contract 5 bước, Checklist lấp lỗ hổng lý thuyết ngày 18/12/2026 và nhật ký tổng kết phiên học 17/12/2026."
track: "leetcode"
kind: "overview"
difficulty: "Foundation"
status: "Done"
patterns: ["Mistake-Driven Learning","3-Axis Diagnosis","Study Checklist"]
tags: ["DSA","LeetCode","Cpp","LearningLog","StudyPlan"]
publishDate: 2026-12-17T15:14:00+07:00
updatedDate: 2026-12-17T19:40:00+07:00
order: 0
recommendedFont: "sans"
lang: "vi"
---
> **Learning Contract (Quy ước học tập)**
>
> 1. **Đọc Constraints trước khi làm:** Xác định rõ Input, Output, giới hạn kích thước và yêu cầu Big-O (lưu ý LeetCode có thể bật **Restrictions Check**).
> 2. **Tự phân tích & tự code trước:** Bạn nêu cách hiểu hiện tại và gửi code tự viết (kể cả khi chưa chạy được).
> 3. **Học từ sai lầm theo 3 trục:** Lưu nguyên văn mọi lần code sai, chỉ rõ **bạn đang hiểu thế nào -> vì sao sai -> đang nhầm với khái niệm gì -> cách khắc phục**, tách bạch 3 trục **Lý thuyết / Syntax / Thuật toán**.
> 4. **Không đưa code giải sẵn:** Chỉ giải thích bản chất, mental model bằng lời và syntax rời từng mảnh để bạn tự ghép.
> 5. **Điều kiện hoàn thành (Done):** Chỉ lưu code hoàn chỉnh và đánh dấu **Done** sau khi bạn tự viết và submit **Accepted** (qua cả Test cases lẫn Restrictions Check) trên LeetCode.

---

## Tài liệu Lý thuyết Nền tảng Liên kết
- **[0000. Lý Thuyết Nền Tảng C++ & Tư Duy DSA Liên Kết](/learnings/leetcode/0000-core-theory-and-patterns)** — Tổng hợp thuần lý thuyết rút trực tiếp từ các lỗi sai & prompt ở 4 bài `0001` -> `0004`, kết nối thành dây chuyền từ Mô hình thực thi -> Bộ nhớ -> Kiểu dữ liệu -> Cấu trúc dữ liệu -> Big-O & Constraints -> 4 Mô hình thuật toán kèm danh sách bài LeetCode tương tự.

---

## Bảng tiến độ

| # | Bài toán | Mức độ | Kỹ thuật / Cấu trúc dữ liệu | Độ phức tạp đạt được | Số lần thử | Ngày làm | Trạng thái | Ghi chú |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| 0001 | Two Sum | Easy | Brute Force, Hash Map (`unordered_map`) | `O(n^2)` -> `O(n)` Time, `O(n)` Space | 7 | 17/12/2026 | Done | [0001-two-sum.md](/learnings/leetcode/0001-two-sum) |
| 0002 | Add Two Numbers | Medium | Singly-Linked List, Dummy Node + Tail, Carry | `O(max(m, n))` Time, `O(max(m, n))` Space | 5 | 17/12/2026 | Done | [0002-add-two-numbers.md](/learnings/leetcode/0002-add-two-numbers) |
| 0003 | Longest Substring Without Repeating Characters | Medium | Sliding Window, `unordered_set<char>` *(ghi chú tối ưu mảng ASCII 128)* | `O(n)` Time, `O(min(n, 128))` Space | 4 | 17/12/2026 | Done | [0003-longest-substring-without-repeating-characters.md](/learnings/leetcode/0003-longest-substring-without-repeating-characters) |
| 0004 | Median of Two Sorted Arrays | Hard | Two Pointers Merge (`O(m+n)`), Binary Search Partition (`O(log(min(m,n)))`) | Đã pass test `O(m+n)` (chờ viết `O(log(m+n))`) | 4 (Bước 1) | 17/12/2026 | In Progress | [0004-median-of-two-sorted-arrays.md](/learnings/leetcode/0004-median-of-two-sorted-arrays) |

---

## Checklist Ngày 18/12/2026 — Lấp Lỗ Hổng Lý Thuyết & Đối Chiếu Bài Tương Tự

> Toàn bộ mục bên dưới trỏ trực tiếp sang tài liệu thuần lý thuyết [0000-core-theory-and-patterns.md](/learnings/leetcode/0000-core-theory-and-patterns) (được chẩn đoán từ ngày 17/12/2026 trên 4 bài `0001`–`0004`).

### Phần A. Lý thuyết nền tảng C++ & Máy tính (Đọc hiểu bản chất — không học vẹt)
- [ ] **Chẩn đoán 3 đứt gãy tư duy:** Đọc mục [Chẩn đoán gốc rễ](/learnings/leetcode/0000-core-theory-and-patterns#chẩn-đoán-gốc-rễ-từ-các-prompt-và-lỗi-sai-của-bạn) để nhận diện vì sao ý tưởng ban đầu ở cả 4 bài ([0001](/learnings/leetcode/0001-two-sum), [0002](/learnings/leetcode/0002-add-two-numbers), [0003](/learnings/leetcode/0003-longest-substring-without-repeating-characters), [0004](/learnings/leetcode/0004-median-of-two-sorted-arrays)) bị lệch.
- [ ] **Hàm, Scope `{ }` & Lệnh `return`:** Đọc [Chương 1 - Mô hình Thực thi và Scope](/learnings/leetcode/0000-core-theory-and-patterns#chương-1---mô-hình-thực-thi-chương-trình-và-scope) (nắm chắc biến nào đặt ngoài vòng lặp, biến nào đặt trong vòng lặp, vòng lặp nối tiếp vs lồng nhau, và khi nào được phép `return`).
- [ ] **Giá trị vs Tham chiếu (`&`) vs Con trỏ (`*`, `->`, `nullptr`) & Stack/Heap:** Đọc [Chương 2 - Mô hình Bộ nhớ](/learnings/leetcode/0000-core-theory-and-patterns#chương-2---mô-hình-bộ-nhớ-c-tham-chiếu-con-trỏ-stack-và-heap) (hiểu dứt điểm vì sao `*i` sai ở [0001](/learnings/leetcode/0001-two-sum), vì sao `new ListNode` dùng `->` ở [0002](/learnings/leetcode/0002-add-two-numbers), và vì sao Stack nhanh hơn Heap ở [0003](/learnings/leetcode/0003-longest-substring-without-repeating-characters)).
- [ ] **Giới hạn Kiểu dữ liệu (Overflow, Chia thực `/ 2.0`, Mã ASCII `0..127`):** Đọc [Chương 3 - Hệ thống Kiểu và Giới hạn Vật lý](/learnings/leetcode/0000-core-theory-and-patterns#chương-3---hệ-thống-kiểu-dữ-liệu-và-giới-hạn-vật-lý).

### Phần B. Bản đồ Cấu trúc Dữ liệu & Big-O (Chọn đúng công cụ từ Constraints)
- [ ] **Dây chuyền 4 nhóm Cấu trúc dữ liệu (`vector`/`string` -> `Linked List` -> `unordered_set`/`unordered_map` -> `set`/`map`):** Đọc [Chương 4 - Bản đồ Cấu trúc Dữ liệu](/learnings/leetcode/0000-core-theory-and-patterns#chương-4---bản-đồ-cấu-trúc-dữ-liệu-khi-nào-dùng-cái-gì) để không còn trộn lẫn API (`.size()`, `push_back`, `->next`, `.count()`) giữa các bài.
- [ ] **Quy tắc nhân Big-O, Amortized `O(n)` & Bảng tra Constraints:** Đọc [Chương 5 - Big-O và Đọc Constraints](/learnings/leetcode/0000-core-theory-and-patterns#chương-5---độ-phức-tạp-big-o-và-đọc-constraints-trước-khi-code) (hiểu vì sao `N` lần chèn `map` là `O(N log N)` chứ không phải `O(log N)`, và vì sao Sliding Window `for` lồng `while` vẫn là `O(n)`).

### Phần C. 4 Mô hình Tư duy Thuật toán & Luyện bài LeetCode tương tự
- [ ] **Mô hình 1 — Hash Lookup (`O(1)` tra cứu phần bù):** Ôn [Mục 6.1](/learnings/leetcode/0000-core-theory-and-patterns#61---mô-hình-1-hash-lookup-tra-cứu-phần-bù) -> Tự thử sức 1–2 bài tương tự: *LeetCode 217 (Contains Duplicate)* hoặc *LeetCode 242 (Valid Anagram)*.
- [ ] **Mô hình 2 — Linked List Dummy Node + Tail:** Ôn [Mục 6.2](/learnings/leetcode/0000-core-theory-and-patterns#62---mô-hình-2-linked-list-dummy-node-và-tail) -> Tự thử sức bài tương tự: *LeetCode 21 (Merge Two Sorted Lists)*.
- [ ] **Mô hình 3 — Two Pointers & Sliding Window:** Ôn [Mục 6.3](/learnings/leetcode/0000-core-theory-and-patterns#63---mô-hình-3-two-pointers-và-sliding-window) -> Tự thử tối ưu mảng ASCII 128 ô cho [0003](/learnings/leetcode/0003-longest-substring-without-repeating-characters) hoặc làm *LeetCode 88 (Merge Sorted Array)* / *LeetCode 167 (Two Sum II)*.
- [ ] **Mô hình 4 — Binary Search (từ cơ bản đến Partition):** Ôn [Mục 6.4](/learnings/leetcode/0000-core-theory-and-patterns#64---mô-hình-4-binary-search-chặt-đôi-không-gian) -> Làm bài cầu nối *LeetCode 704 (Binary Search)* để quen tay khung `low/high/mid`, sau đó quay lại hoàn tất Bước 2 `O(log(min(m, n)))` của [0004-median-of-two-sorted-arrays.md](/learnings/leetcode/0004-median-of-two-sorted-arrays).
- [ ] **Áp dụng Quy trình 5 câu hỏi trước khi code:** Đọc [Quy trình 5 câu hỏi chống lệch tư duy](/learnings/leetcode/0000-core-theory-and-patterns#quy-trình-5-câu-hỏi-chống-lệch-tư-duy-trước-khi-code) trước mỗi bài mới.

---

## Nhật ký buổi học

### 17/12/2026 (15:14 – 19:25) — Làm 4 bài `0001` -> `0004` & Tổng hợp Lý thuyết Gốc
- **Các bài đã đính kèm trong ngày 17/12/2026:**
  1. [0001-two-sum.md](/learnings/leetcode/0001-two-sum) — **Done** (7 lần thử, pass cả `O(n^2)` và `O(n)` Hash Map).
  2. [0002-add-two-numbers.md](/learnings/leetcode/0002-add-two-numbers) — **Done** (5 lần thử, pass `O(max(m, n))` với Singly-Linked List + `dummy`/`tail` + `carry`).
  3. [0003-longest-substring-without-repeating-characters.md](/learnings/leetcode/0003-longest-substring-without-repeating-characters) — **Done** (4 lần thử, pass `O(n)` Sliding Window + `unordered_set<char>`).
  4. [0004-median-of-two-sorted-arrays.md](/learnings/leetcode/0004-median-of-two-sorted-arrays) — **In Progress** (4 lần thử ở Bước 1, đã tự viết và chạy Accepted 0 ms cho thuật toán Merge `O(m + n)`, gặp `Restrictions Check` yêu cầu `O(log(m + n))` -> chuyển sang học lý thuyết Binary Search cho ngày 18/12/2026).
- **Tổng kết chẩn đoán cuối ngày:**
  - Nhận diện rõ điểm nghẽn chính nằm ở **hệ thống lý thuyết nền tảng chưa nối liền mạch** (mô hình thực thi/scope, bộ nhớ tham chiếu-con trỏ, giới hạn kiểu dữ liệu, bản đồ cấu trúc dữ liệu và quy tắc tính Big-O từ Constraints).
  - Đã đúc kết toàn bộ thành tài liệu thuần lý thuyết [0000-core-theory-and-patterns.md](/learnings/leetcode/0000-core-theory-and-patterns) kèm Checklist học & luyện bài tương tự cho ngày **18/12/2026**.
