---
title: "Giải Phẫu Kiến Trúc T3 Code (Phần 5): Kiểm Toán 2.048 Open Issues, Vá 4 Cụm Lỗi P0/P1 & Tách Bản Chạy Độc Lập Không Cloud"
description: "Kinh nghiệm thực chiến khi fork pingdotgg/t3code (@ 0ee5a0a3c9): kiểm toán 2.048 Open Issues và 381 commits upstream, phân tầng P0/P1 vs cắt ~70% nợ bề mặt, phân tích tận dòng code 4 bản vá lõi (#57442 MCP OAuth, #41973 Antigravity, #58150 bão git, #58025/#57857 worktree lock), tắt phone-home telemetry và kiểm chứng bundle chạy độc lập."
publishDate: 2026-12-17T11:00:00+07:00
order: 5
category: "tech"
tags: ["T3Code", "Security", "OAuth", "Debugging", "SelfHost", "OpenSource", "Forking"]
featured: false
recommendedFont: "sans"
lang: "vi"
---

> **CHUỖI BÀI NGHIÊN CỨU: GIẢI PHẪU KIẾN TRÚC T3 CODE (6 PHẦN)**  
> - [Phần 1: 4 Tầng Triển Khai, 7 Lớp Phần Mềm & Đồ Thị Phụ Thuộc Effect-TS](/posts/giai-phau-kien-truc-t3-code-phan-1-4-tang-7-lop-va-effect-ts)
> - [Phần 2: Vì Sao Chọn SQLite WAL, Máy Trạng Thái Thuần CQRS & Outbox 4 Làn Chống Sập](/posts/giai-phau-kien-truc-t3-code-phan-2-sqlite-wal-cqrs-va-outbox-4-lan)
> - [Phần 3: Kiến Trúc Mạng, 5 Cơ Chế Proxy, Tailscale/Cloudflared & Zero-Trust DPoP](/posts/giai-phau-kien-truc-t3-code-phan-3-mang-proxy-tailscale-va-t3-connect-relay)
> - [Phần 4: 18 Cơ Chế Thực Chiến Ít Ai Biết — Từ agentScope Cgroup, SpawnWorker Đến Btrfs NOCOW](/posts/giai-phau-kien-truc-t3-code-phan-4-18-co-che-thuc-chien-va-chong-sap-he-thong)
> - **Phần 5 (Đang đọc):** Kiểm Toán 2.048 Open Issues, Vá 4 Cụm Lỗi P0/P1 & Tách Bản Chạy Độc Lập Không Cloud
> - [Phần 6: Bài Toán Đa Bề Mặt, UI Delivery, Android Widget Trên Máy Cũ & Thông Báo Self-Host 0 USD](/posts/giai-phau-kien-truc-t3-code-phan-6-da-be-mat-mobile-android-widget-va-thong-bao-0-usd)

---

## 1. Bẫy Của Việc Fork Một Dự Án Đang Phát Triển Cực Nhanh

Tại thời điểm chụp kiểm toán ngày 17/12/2026, kho gốc `pingdotgg/t3code` có **2.048 Open Issues**, **3.359 Open PRs**, và nhánh `upstream/main` đã đi trước mốc fork cục bộ (`0ee5a0a3c9`) đúng **381 commits**.

Nếu lao vào đọc danh sách Issue rồi cherry-pick đại trà hoặc cố sửa mọi thứ, dự án fork sẽ chết chìm trong xung đột merge trước khi kịp chạy độc lập. Cách làm đúng là kiểm chứng từng cụm vấn đề **trực tiếp trên dòng mã nguồn tại `HEAD`**, rồi phân vào 4 giỏ hành động dứt khoát:

```mermaid
flowchart TD
    SNAP["Upstream pingdotgg/t3code: 2.048 Open Issues | +381 commits sau HEAD 0ee5a0a3c9"]

    CAT1["1. FIXED-UPSTREAM: Loi con o HEAD nhung DA SUA trong 381 commits moi"]
    CAT2["2. PARTIAL-AT-HEAD: Da co 1 nua co che nhung bo sot nhanh chinh"]
    CAT3["3. OPEN-CORE: CHUA SUA ca o HEAD lan upstream/main, cham thang loi server"]
    CAT4["4. ELIMINATED-BY-CUT: Nam o Electron, Mobile, Preview, Speech, Relay"]

    ACT1["Cherry-pick chon loc o giai doan tinh gon loi"]
    ACT2["Va ngay bang diff nho dung root cause (P0/P1)"]
    ACT3["Loc nguong P0/P1 va ngay; P2/chinh sach idle chuyen giai doan sau"]
    ACT4["Cat bo surface thua -> Xoa so ~70% backlog ke thua"]

    SNAP --> CAT1
    SNAP --> CAT2
    SNAP --> CAT3
    SNAP --> CAT4

    CAT1 --> ACT1
    CAT2 --> ACT2
    CAT3 --> ACT3
    CAT4 --> ACT4
```

### Phát Hiện Quan Trọng Từ Kiểm Toán: 5 Issue Lớn Hóa Ra Cùng Chung 1 Nguyên Nhân

Một trong những giá trị lớn nhất của việc đọc thẳng code thay vì đọc tiêu đề GitHub Issue là phát hiện 5 báo lỗi tưởng như không liên quan nhau (`#42123`, `#57363`, `#57783`, `#57221`, `#57376`) thực chất đều xuất phát từ cùng một chỗ: hằng số `DEFAULT_IDLE_TIMEOUT_MS = 2 phút` và `NO_RESUME_IDLE_TIMEOUT_MS = 30 phút` trong `apps/server/src/orchestration-v2/ProviderSessionManager.ts` kết hợp với việc đóng cgroup scope:

- Hết 2 phút nghỉ, Codex bị tắt tiến trình nên lượt kế tiếp mất 20–60 giây nạp lại lịch sử (`#42123`).
- Kết quả `BackgroundCompaction` trong RAM của Claude bị vứt bỏ khi session đóng sau 2 phút (`#57363`).
- `gpg-agent` do `git commit -S` khởi chạy nằm chung Linux cgroup scope bị giết sau 2 phút nên mất cache mật khẩu GPG (`#57783`).
- OpenCode server dùng chung bị hạ theo session nhàn rỗi (`#57221`).
- Tiến trình nền tách bằng `setsid` vẫn bị Linux cgroup v2 diệt sạch sau 30 phút (`#57376`).

Vì đây là đánh đổi chính sách giữa RAM giữ session và độ nhanh phản hồi (mức P2), ta không sửa vội bằng một con số cứng khác mà tách sang hạng mục cấu hình hóa idle timeout ở giai đoạn tối ưu daemon. Ngược lại, **4 cụm lỗi P0/P1** dưới đây ảnh hưởng trực tiếp tới bảo mật, xác thực, CPU và ổ đĩa — cần được vá ngay lập tức.

---

## 2. Phân Tích & Vá Dứt Điểm 4 Cụm Lỗi Lõi Mức P0/P1

### 2.1. `[P0 Bảo mật #57442]` Leo Thang Quyền Scope Trong MCP OAuth

**Root cause trên `0ee5a0a3c9`:** Khi một MCP client gửi yêu cầu OAuth PKCE kèm tham số thu hẹp quyền — ví dụ chỉ xin `scope="orchestration:read orchestration:operate"` — các hàm trong `apps/server/src/auth/McpOAuth.ts` và `EnvironmentAuth.ts` lại bỏ qua `request.scope` và cấp cứng trọn bộ quyền `mcpClientScopes(access)` (vốn bao gồm cả `settings:write` và `source-control:write`).

**Cách vá chuẩn RFC 6749 §3.3:**
- Tách rõ trường hợp client **không gửi `scope`** (`requestedScopes === undefined` -> giữ nguyên mặc định `mcpClientScopes(access)` để không phá các client cũ) với trường hợp client **chủ động yêu cầu tập scope cụ thể**.
- Khi `requestedScopes` có mặt, thực hiện phép giao giữa `requestedScopes` và `mcpClientScopes(access)` (có xác thực từng token theo schema `packages/contracts/src/auth.ts`). Nếu có scope ngoài thẩm quyền hoặc phép giao rỗng, trả lỗi OAuth chuẩn `invalid_scope` thay vì âm thầm nâng quyền.
- **Kiểm chứng:** `McpOAuth.test.ts` (13/13 pass) + `EnvironmentAuth.test.ts` (22/22 pass) + kiểm thử trực tiếp luồng PKCE trên server chạy thật.

### 2.2. `[P0 Mất Auth #41973]` Đa Tài Khoản Antigravity Bị Rớt Đăng Nhập (Issue Hot Nhất Repo — 104 Bình Luận)

**Root cause trên `0ee5a0a3c9`:** Từ Antigravity CLI `1.5.16+`, biến môi trường cũ `AGY_ACP_FORCE_FILE_STORAGE="1"` không còn tác dụng và CLI đòi biến mới `AGY_CLI_FORCE_FILE_TOKEN_STORAGE="1"` để cô lập token theo file thay vì ghi đè chéo nhau vào Keychain hệ điều hành. Điểm trớ trêu nằm ở `apps/server/src/provider/antigravityAuthSupport.ts`: hàm đọc quota `antigravityUsageEnvironment` đã gắn đúng biến mới này, nhưng hàm chạy agent chính `antigravityEnvironment` và danh sách `removedEnvironmentKeys` lại bỏ sót!

**Cách vá tối thiểu:**
- Thêm `"AGY_CLI_FORCE_FILE_TOKEN_STORAGE"` vào `removedEnvironmentKeys` và đặt `AGY_CLI_FORCE_FILE_TOKEN_STORAGE: "1"` đồng bộ ngay trong `antigravityEnvironment`.
- **Kiểm chứng:** `antigravityAuthSupport.test.ts` (16/16 pass).

### 2.3. `[P1 Bão CPU #58150]` Bão ~340 Tiến Trình `git` Mỗi 15 Phút & Quét Thừa Project Đã Archive

**Root cause trên `0ee5a0a3c9`:**
1. Tại `apps/server/src/project/RepositoryIdentityResolver.ts`, bộ nhớ đệm ánh xạ repo dùng hằng số `DEFAULT_POSITIVE_CACHE_TTL = 15 phút` cứng không có jitter. Kết quả: mọi project nạp lúc khởi động đều hết hạn đồng loạt vào đúng phút 15, 30, 45... gây bão spawn hàng trăm tiến trình `git` trong vòng vài giây.
2. Tại `apps/server/src/pullRequest/PullRequestService.ts`, hàm quét toàn bộ workspace (`readWorkspaceProjects`) đọc cả những project đã bị người dùng lưu trữ (`archivedAt !== null`).

**Cách vá tối thiểu & giữ tính tất định cho TestClock:**
- Bổ sung jitter dương **tất định theo khóa đường dẫn** nằm trong khoảng $[15\text{ phút}, 20\text{ phút})$ tại `RepositoryIdentityResolver.ts` (không rút ngắn dưới 15 phút để bảo toàn contract cache, không dùng `Math.random` gây flaky test, giữ nguyên negative TTL 1 phút).
- Khi quét workspace không chỉ định `projectId` cụ thể trong `PullRequestService.ts`, lọc bỏ các project có `archivedAt !== null` (nếu người dùng chủ động truy vấn một `projectId` cụ thể thì vẫn phục vụ bình thường).
- **Kiểm chứng:** `RepositoryIdentityResolver.test.ts` (16/16 pass) + `PullRequestService.test.ts` (73/73 pass).

### 2.4. `[P1 Kẹt Đĩa #58025 & #57857]` Khóa `t3-create-*` Mồ Côi & Rác Thư Mục `.removing-*`

**Root cause trên `0ee5a0a3c9`:**
1. Khi tạo Git Worktree, `GitVcsDriverCore.ts` gắn file khóa có lý do `t3-create-${uuid}`. Nếu server bị tắt đột ngột giữa chừng, khóa này ở lại mãi mãi và chặn mọi lần gọi `removeLinkedWorktree` về sau.
2. Khi xóa worktree, `worktreeContentsWorker.ts` đổi tên thư mục sang `${worktreePath}.removing-*` để xóa nền. Nếu tiến trình chết giữa lúc xóa, các thư mục `.removing-*` nằm chiếm dung lượng vĩnh viễn vì `storageCleanup.ts` bỏ qua chúng.

**Cách vá an toàn tuyệt đối (không chạm khóa của người dùng):**
- Bổ sung `staleCreateLockBeforeMs` vào `apps/server/src/vcs/worktreeRemoval.ts:removeLinkedWorktree`: chỉ mở khóa khi lý do khớp chính xác tiền tố `^t3-create-` **và** thời gian sửa đổi tệp `locked` cũ hơn mốc khởi động server / ngưỡng grace. Mọi khóa Git do chính lập trình viên đặt thủ công đều được giữ nguyên tuyệt đối.
- Trong `apps/server/src/storageCleanup.ts`, bổ sung bước quét và dọn các thư mục `.removing-*` đã quá ngưỡng grace.
- **Kiểm chứng:** `storageCleanup.test.ts` (3/3 ca hồi quy lock/removing pass trong tổng bộ kiểm thử 171 test).

---

## 3. Cứng Hóa Chế Độ Chạy Độc Lập Hoàn Toàn (Zero Cloud Phone-Home)

Để bản build `apps/server/dist/bin.mjs` thực sự là một máy chủ cá nhân tự chủ, hai điểm phone-home mặc định ở `apps/server` phải được gỡ bỏ tận gốc:

1. **Tắt Telemetry gửi về `ingest.t3.codes` (`apps/server/src/telemetry/AnalyticsService.ts`):** Đổi `enabledByDefault` sang `false` và gỡ mặc định PostHog API key + host `https://ingest.t3.codes` của `pingdotgg` (chỉ hoạt động nếu người dùng tự chủ động cấu hình endpoint riêng). Đồng thời dọn luôn export thừa `isCiEnvironment` trong `packages/shared/src/otelEnvironment.ts` để giữ `knip` sạch 0 cảnh báo.
2. **Hỗ trợ Offline tuyệt đối cho `ModelManifest` (`apps/server/src/provider/ModelManifest.ts`):** Thêm cờ `T3CODE_OFFLINE=1` và cho phép cấu hình `T3CODE_MODEL_MANIFEST_URL` (để trống = tắt fetch từ GitHub `pingdotgg/t3code` và dùng 100% `BUNDLED_MODEL_MANIFEST` nhúng sẵn).

---

## 4. Quy Trình Kiểm Chứng & Chạy Thử Đầu-Cuối Trên Thư Mục Cô Lập

Một quy tắc sống còn khi kiểm thử trên máy có cài sẵn T3 Code: **tuyệt đối không bao giờ trỏ server thử nghiệm vào `~/.t3/userdata`**. Mọi thao tác kiểm thử độc lập đều chạy trên một `--base-dir` cô lập hoàn toàn:

```bash
# 1. Kiem tra tinh (format, Oxlint + Effect rules, typecheck, knip, i18n, graphql)
vp run check:changed

# 2. Build bundle doc lap duy nhat (~5s)
vp run --filter t3 build:bundle

# 3. Khoi chay daemon doc lap hoan toan khong goi Cloud/GitHub
T3CODE_OFFLINE=1 node apps/server/dist/bin.mjs serve \
  --base-dir ~/.agent-cli-standalone \
  --host 127.0.0.1 \
  --port 3774 \
  --no-browser
```

**Kết quả kiểm chứng thực tế trên máy Linux (Node v26.14.0):**
- **Chất lượng tĩnh:** `vp run check` quét sạch **8.752 files** với `0` lỗi / `0` cảnh báo; `vp run knip:check` pass sạch `0` unused exports.
- **Unit & Integration Tests:** `356/356` ca kiểm thử pass qua 10 bộ suite liên quan trực tiếp (cộng `17/17` suite `otelEnvironment`).
- **End-to-End Smoke Test (`STANDALONE_SMOKE_OK`):** Boot sạch 149 migrations trên SQLite mới, chứng minh xác thực `/api/auth/session`, chứng minh thực tế lỗi `#57442` đã bị chặn qua luồng MCP OAuth PKCE thật (`POST /mcp` `initialize`), chạy thành công trọn bộ CLI `status`, `auth`, `project add/rename/remove`, `doctor`, xác nhận `0` lưu lượng tới `ingest.t3.codes`, và thoát sạch bằng `SIGTERM` không rò tiến trình con.

---

## 5. Kết Luận Phần 5

Khi kế thừa một mã nguồn mở lớn có hơn 2.000 issues, bí quyết để không bị quá tải là **đo lường trước khi sửa**: tách rạch ròi ~70% lỗi sẽ biến mất theo bề mặt cắt bỏ, nhóm các issue lặp lại về đúng root cause, vá gọn các lỗi P0/P1 đã chứng minh bằng test hồi quy, và tự kiểm chứng độc lập bằng một bundle chạy cô lập hoàn toàn.

Trong [Phần 6 — Phần cuối của chuỗi bài](/posts/giai-phau-kien-truc-t3-code-phan-6-da-be-mat-mobile-android-widget-va-thong-bao-0-usd), chúng ta sẽ giải quyết bài toán thực tế nhất với người dùng cá nhân tự host: **chỉnh sửa UI có hiện trên điện thoại không, rào cản 99 USD + macOS trên iOS, cấu trúc Android Home Screen Widgets trong `apps/mobile-nitro`, kiểm chứng thực tế trên máy Android 11 cấu hình thấp (POCO C40) và kiến trúc thông báo 0 USD qua Telegram Bot.**
