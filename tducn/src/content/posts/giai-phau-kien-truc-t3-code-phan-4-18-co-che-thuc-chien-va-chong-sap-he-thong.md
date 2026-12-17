---
title: "Giải Phẫu Kiến Trúc T3 Code (Phần 4): 18 Cơ Chế Thực Chiến Ít Ai Biết — Từ agentScope Cgroup, SpawnWorker Đến Btrfs NOCOW"
description: "Tổng hợp 18 cơ chế kỹ thuật hệ thống thực chiến trong T3 Code: Trial Update + SQLite Snapshot Rollback, Activation Gate (forkParked), Linux systemd cgroup & Windows Job Objects, Worker-Thread SpawnWorker + SharedArrayBuffer, Btrfs NOCOW, DueHint 0-SQL, Prompt-Cache Idle Compaction, Hot-Reload Workflows, Node SEA và kiểm thử 5 tầng."
publishDate: 2026-12-17T12:00:00+07:00
order: 4
category: "engineering"
tags: ["SystemsEngineering", "Linux", "Cgroups", "NodeJS", "SQLite", "Performance", "T3Code"]
featured: false
recommendedFont: "sans"
lang: "vi"
---

> **CHUỖI BÀI NGHIÊN CỨU: GIẢI PHẪU KIẾN TRÚC T3 CODE (6 PHẦN)**  
> - [Phần 1: 4 Tầng Triển Khai, 7 Lớp Phần Mềm & Đồ Thị Phụ Thuộc Effect-TS](/posts/giai-phau-kien-truc-t3-code-phan-1-4-tang-7-lop-va-effect-ts)
> - [Phần 2: Vì Sao Chọn SQLite WAL, Máy Trạng Thái Thuần CQRS & Outbox 4 Làn Chống Sập](/posts/giai-phau-kien-truc-t3-code-phan-2-sqlite-wal-cqrs-va-outbox-4-lan)
> - [Phần 3: Kiến Trúc Mạng, 5 Cơ Chế Proxy, Tailscale/Cloudflared & Zero-Trust DPoP](/posts/giai-phau-kien-truc-t3-code-phan-3-mang-proxy-tailscale-va-t3-connect-relay)
> - **Phần 4 (Đang đọc):** 18 Cơ Chế Thực Chiến Ít Ai Biết — Từ agentScope Cgroup, SpawnWorker Đến Btrfs NOCOW
> - [Phần 5: Kiểm Toán 2.048 Open Issues, Vá 4 Cụm Lỗi P0/P1 & Tách Bản Chạy Độc Lập Không Cloud](/posts/giai-phau-kien-truc-t3-code-phan-5-kiem-toan-2048-issues-va-tu-build-ban-doc-lap)
> - [Phần 6: Bài Toán Đa Bề Mặt, UI Delivery, Android Widget Trên Máy Cũ & Thông Báo Self-Host 0 USD](/posts/giai-phau-kien-truc-t3-code-phan-6-da-be-mat-mobile-android-widget-va-thong-bao-0-usd)

---

## Vì Sao Phần Này Quan Trọng Nhất Khi Xây Hệ Thống Điều Phối Agent?

Trên giấy, một ứng dụng gọi Claude Code hay Codex trông chỉ cần `child_process.spawn` cộng với một trang web WebSocket. Nhưng ngay khi đưa cho hàng trăm nghìn lập trình viên chạy thực tế trên macOS, Linux (Btrfs, Hyprland, WSL) và Windows (Antivirus, Job Objects, PowerShell), hàng loạt vấn đề hiểm hóc của hệ điều hành, ổ đĩa, chi phí token và phục hồi crash sẽ xuất hiện.

Kiểm toán sâu mã nguồn `pingdotgg/t3code` (`0ee5a0a3c9`) cho thấy **18 cơ chế thực chiến** được chia thành 5 nhóm giải quyết trực diện những cơn ác mộng đó.

---

## Nhóm 1: Tự Cập Nhật Không Hỏng DB & Phục Hồi Sau Crash

```mermaid
sequenceDiagram
    autonumber
    participant OS as systemd / launchd / Task Scheduler
    participant L as Stable Launcher (serviceLauncher.ts)
    participant OLD as Server Child Cu
    participant FS as Disk (SQLite WAL/SHM + Snapshot)
    participant NEW as Server Child Moi (Trial)
    participant REC as ProviderRuntimeRecoveryService

    OS->>L: Quan ly tien trinh launcher on dinh
    OLD->>L: Yeu cau update qua IPC (khong sua unit OS)
    L->>FS: 1. Ghi pending update (atomic rename + fsync)
    L->>OLD: Dung child cu va doi thoat sach
    L->>FS: 2. Kiem tra dung luong dia & snapshot (main + -wal + -shm)
    L->>NEW: 3. Khoi chay child moi o che do Trial
    NEW->>FS: Chay 149 SQLite migrations
    NEW->>NEW: Bind HTTP & giu moi fiber nen sau Activation Gate (forkParked)
    alt Trial thanh cong
        NEW-->>L: Bao "prepared" qua IPC
        L->>FS: 4. Commit phien ban moi ben vung
        L-->>NEW: Gui "committed" qua IPC
        NEW->>NEW: Mo Activation Gate -> bat EffectWorker / Schedulers
        NEW->>REC: reconcile("startup") [Retire process-bound, MAX_RESENDS=3]
    else Trial loi hoac timeout
        L->>NEW: Kill child moi
        L->>FS: 5. Khoi phuc SQLite snapshot (khong can down-migration)
        L->>OLD: Khoi dong lai phien ban cu an toan
    end
```

1. **Stable Launcher + Trial Update + SQLite Snapshot Rollback (`serviceLauncher.ts`, `cloud/updateHandoff.ts`):** Viết down-migration an toàn cho 149 file SQLite gần như bất khả thi. T3 Code để một tiến trình `__service-launcher` ổn định giữ unit OS (`systemd`/`launchd`), ghi trạng thái `pending` bằng `atomic rename + fsync`, kiểm tra dung lượng đĩa và snapshot nguyên bộ `statev2.sqlite` + `-wal` + `-shm` trước khi bật server mới ở chế độ Trial. Nếu migration lỗi, launcher kill bản mới, trả lại snapshot nguyên vẹn và bật lại bản cũ.
2. **Activation Gate (`forkParked`) & Ngắt Trace Dài Vô Tận (`serverActivation.ts`):** Mọi background fiber (`EffectWorker`, `UsageLimitRecoveryWorker`, `BackgroundCompactionService`, `DelegatedTaskQuestionReactor`, `ThreadSettlementService`) được sinh qua `forkParked` và đứng chờ sau một `Deferred` gate trong suốt pha Trial, chỉ được phép chạy side-effect khi launcher gửi tín hiệu `committed`. Đồng thời `withoutParentSpan` xóa `Tracer.ParentSpan` khỏi context của fiber nền để trace khởi động không bị kéo dài nhiều ngày.
3. **Phục Hồi Có Trần Chống Vòng Lặp Crash (`ProviderRuntimeRecoveryService.ts`):** Khi `reconcile("startup")` chạy, server đóng session/request cũ, **retire** 7 loại effect gắn với tiến trình đã chết (`PROCESS_BOUND`) và xếp lại 11 loại `REPLAY_SAFE`. Trần cứng **`MAX_RESENDS = 3`** lần mỗi turn chặn kịch bản một prompt lỗi làm server crash vô hạn; tuyệt đối không tự chạy tiếp các thread đã `archived`, `settled`, `snoozed`, bị user dừng hoặc đang chờ approval/question/secret.
4. **Tự Động Snooze & Đánh Thức Khi Hồi Quota (`UsageLimitRecoveryWorker.ts`):** Khi provider adapter trả lỗi phân loại riêng `usage_limit` kèm mốc thời gian reset, worker tự động snooze thread và phát lệnh tiếp tục (`autoResumeLimitedThreads`) ngay khi quota mở lại.

---

## Nhóm 2: Tối Ưu Ngữ Cảnh, Đa Provider & Chi Phí Token

5. **Context Handoff Đa Provider & Portable Fork (`ContextHandoffService.ts`, `handoffBudget.ts`):** Cho phép chuyển giữa chừng từ Claude sang Codex trên cùng một thread hoặc fork thread trên provider không có native fork. Hệ thống tính ngân sách token/byte (`DEFAULT_HANDOFF_TOKEN_CAP`, cắt ngắn command output) và chuyển ngữ cảnh theo hai chiến lược: `delta_since_target_last_seen` (chỉ gửi phần phát sinh mới) hoặc `full_thread_summary`.
6. **Speculative Background Compaction (`BackgroundCompactionService.ts`):** Chuẩn bị trước bản nén ngữ cảnh ngay trong RAM ở chế độ nền (`starting -> preparing -> ready -> applying`). Nếu người dùng gửi thay đổi làm lệch trạng thái, watcher lập tức hủy bản chuẩn bị (`dropWhere`); nếu khớp, lượt chạy tiếp theo lắp ngay bản compact mà không phải chờ đợi.
7. **Prompt-Cache-Aware Idle Compaction (`IdleCompactionService.ts`):** Tự động gửi `/compact` tới thread Claude đang rảnh **ngay trước khi cửa sổ prompt cache hết hạn** (`beforeCacheExpires`) để tận dụng cache nóng với chi phí đọc thấp (chủ động bỏ qua Codex vì cơ chế cache của Codex không hết hạn theo cửa sổ ngắn tương tự).
8. **Delegated Task Question Reactor & Auto-Cancel Wakeup (`DelegatedTaskQuestionReactor.ts`):** Khi subagent bị chặn chờ người dùng trả lời (`runtime-request`), reactor gửi một `message.dispatch` có `commandId` tất định đánh thức agent cha đọc câu hỏi qua `t3_pending_request` để tự xử lý hoặc hỏi lại người dùng. Nếu người dùng đã trả lời thẳng cho subagent trước khi agent cha kịp chạy, `cancelQueuedWakes` tự rút lệnh đánh thức đang xếp hàng.
9. **Server-Owned Thread Settlement & PR Watch/Sync (`ThreadSettlementService.ts`, `PullRequestSyncReactor.ts`):** Trạng thái `settled` của thread do server quyết định và lưu bền vững (client không tự đoán bằng đồng hồ máy). Khi PR được merge/close, reactor đồng bộ trạng thái và thực thi `settleProjectScript` có giới hạn slot 5 phút qua bảng `pending_settle_scripts`.

---

## Nhóm 3: Hệ Điều Hành, Cô Lập Tiến Trình & Ổ Đĩa

10. **OS-Level Agent Containment — Linux systemd cgroup & Windows Job Objects (`process/agentScope.ts`, `windowsJob.ts`):** Một coding agent chạy `cargo build`, `next build` hoặc vòng lặp rò RAM có thể khiến OOM-killer giết luôn `apps/server` hoặc `sshd`. Trên Linux, mỗi phiên agent bị nhốt vào systemd user slice riêng (`app-t3code-agents-<hash>.slice`) với giới hạn cứng:
    - `CPUWeight=10`, `IOWeight=10`, `TasksMax=25%`
    - `MemoryMax = max(RAM - 4 GiB, 75%)`, `MemoryHigh = max(RAM - 6 GiB, 50%)` (chỉ đặt `MemoryHigh` khi máy có swap, vì không có swap thì `MemoryHigh` làm treo toàn bộ tiến trình thay vì OOM-kill sạch!)
    - `TimeoutStopSec=10s`, `Delegate=yes` (vẫn cho phép container rootless như Podman/kind hoạt động bên trong agent)
    - Trên Windows dùng **Windows Job Objects** để kết liễu sạch cả cây tiến trình con khi bấm Stop.
11. **Worker-Thread Process Spawner + `SharedArrayBuffer` Atomics (`process/SpawnWorker.ts`):** Hai vấn đề ẩn của `child_process.spawn`: (a) trên Windows, `CreateProcess` chạy đồng bộ trên luồng chính nên Antivirus quét file có thể treo event loop Node.js nhiều giây; (b) hai lệnh `spawn()` đồng thời trên Windows làm tiến trình B kế thừa nhầm stdio pipe handle của tiến trình A khiến pipe không bao giờ EOF. T3 Code lập pool tối đa 4 `node:worker_threads` inline (chạy được trong cả Electron ASAR và Node SEA) và tuần tự hóa thao tác tạo tiến trình Windows bằng `new Int32Array(new SharedArrayBuffer(4))` + `Atomics.compareExchange` / `wait` / `notify`.
12. **Btrfs `NOCOW` Chống Phân Mảnh SQLite (`noCopyOnWrite.ts`):** SQLite ghi đè page tại chỗ nên rất dễ phân mảnh nghiêm trọng trên hệ thống tệp Copy-on-Write Btrfs (`BTRFS_SUPER_MAGIC = 0x9123683e`). Server tự phát hiện Btrfs qua `statfs` và chạy `chattr +C` gắn cờ `No_COW` cho thư mục/tệp DB mới, giống cơ chế của `systemd-journald`.
13. **Zero-SQL Idle Poller (`scheduling/DueHint.ts`):** Thay vì để bộ lịch vài giây lại chạy `SELECT` vào SQLite khi chẳng có việc gì tới hạn, `DueHint` lưu mốc `dueAtMs` kèm một biến đếm `version`. Mọi luồng ghi gọi `invalidate()` tăng `version`; các nhịp tick rảnh thấy `nowMs < dueAtMs` (trong cửa sổ backstop 10 phút) thoát ngay với **0 câu lệnh SQL**, và khi tính mốc mới chỉ chấp nhận nếu `readVersion === version` để tránh race condition.
14. **Event Loop Stall Detector (`EventLoopMonitor.ts`), OS PATH/Mise Hydration (`os-jank.ts`) & Atomic Dir Watcher (`watchDirectoryReplacements.ts`):**
    - Tự viết `makeLagTracker` bằng timer 1000ms để khắc phục lỗi `monitorEventLoopDelay` của Node bỏ sót khoảng lag đầu tiên sau reset; ghi nhận lag $\ge 2000\text{ ms}$ kèm `resourceUsage()` vào rotating log 256 KB.
    - `os-jank.ts` nạp `PATH` từ login shell và đặc biệt mang theo **`__MISE_DIFF`**, **`FNM_MULTISHELL_PATH`**, **`JAVA_HOME`** (thiếu `__MISE_DIFF` khiến wrapper `mise x claude -- claude` đệ quy vô tận).
    - `watchDirectoryReplacements.ts` theo dõi thư mục cha bằng danh tính `dev:ino:birthtimeNs` và buffer vào sliding queue `capacity: 1` để không mất sự kiện khi editor thay thế nguyên thư mục bằng rename.

---

## Nhóm 4: Workflow Bền Vững, Đóng Gói SEA & Biên Bảo Mật

15. **Hot-Reloadable Durable TypeScript Workflows (`workflows/WorkflowRuntime.ts`):** Cho phép viết workflow bền vững nhiều bước bằng TypeScript (`T3.workflow`, lưu trên 13 bảng `workflow_*`). Khi chỉnh sửa file lúc server đang chạy, runtime dùng `AsyncLocalStorage` + `NodeModule.registerHooks` gắn `?n` cache-busting (theo dõi cả file helper nội bộ được import), giới hạn nạp 20 giây; nếu bản sửa lỗi cú pháp hay runtime thì **giữ nguyên bản tốt cuối cùng đang chạy**.
16. **Node SEA Virtual ESM Loader & Flush V8 Compile Cache (`bin.ts`, `compileCache.ts`):** Khi đóng gói thành Single Executable Application (`node:sea`), `bin.ts` đăng ký `NodeModule.registerHooks` để nạp lười các chunk ESM trực tiếp từ SEA raw assets trong khi vẫn giữ URL gốc trỏ tới binary trên đĩa. Ngay sau startup, `compileCache.ts` chủ động gọi `NodeModule.flushCompileCache()` ghi bytecode xuống đĩa vì tiến trình trên Windows thường bị ép tắt trước khi kịp flush.
17. **Tách 2 Miền Secret (`ServerSecretStore.ts` vs `SecretResolver.ts`):** Tách tuyệt đối khóa bí mật của server khỏi tham chiếu secret người dùng/agent (1Password hoặc thẻ hỏi trực tiếp `SecretRequests`). Mọi request chứa tham chiếu buộc server tự giải mã secret đều bị đòi thêm quyền `providers:manage` bên cạnh scope của RPC đó — chặn chiêu leo thang trích xuất secret từ phiên quyền thấp.
18. **HMAC Media Tickets (`AssetSigner.ts`) & Chia `7+2` Nhóm `RpcGroup` (`ws.ts`):** Thẻ `<img>`/`<video>` không gửi được header `Authorization`/DPoP nên server phát vé HMAC ngắn hạn (trên Mobile URL video được ghim suốt phiên phát để làm mới token không làm video chạy lại từ đầu). Còn ở `ws.ts`, vì `RpcGroup.toLayer` của Effect tính tích Đề-các `handlers x RPCs` khi kiểm kiểu TypeScript, đặt tất cả vào một group sẽ chạm trần type-instantiation — nên `ws.ts` chủ động tách 7 nhóm chuyên biệt và chẻ phần dư thành 2 nhóm rời (`SplitWsRpcGroup` + `OtherWsRpcGroup`).

### Hai Chi Tiết Bảo Mật & Hiệu Năng Thưởng Thêm Ở Biên Thực Thi

- **Git Push Hook Sandboxing + Kiểm tra `noexec` (`GitVcsDriver.ts`):** Dưới mức Full Access, mọi lệnh Git của agent đều chạy với `-c core.hooksPath=/dev/null` và `hook.<name>.enabled=false`. Muốn chạy push hook (kể cả shim `husky 9`), người dùng phải duyệt digest nội dung từng hook; driver đặt launcher trong thư mục tạm và chạy thử script kiểm tra mount không bị `noexec` trước khi push.
- **Ghostty Web Terminal bằng WASM (`apps/web/src/terminal/ghostty/`):** Không dùng `xterm.js`. T3 Code biên dịch thẳng **`libghostty-vt` sang WebAssembly** (`native/libghostty-vt/VERSION` dùng chung 1 C ABI pin cho cả Web và Android) kèm Canvas 2D batch renderer.

---

## Kiến Trúc Kiểm Thử, Benchmark & Eval 5 Tầng

Để 18 cơ chế trên không bị phá vỡ âm thầm bởi các PR về sau, repo duy trì 5 tầng kiểm chứng nghiêm ngặt (`docs/internals/15_testing.md`, `16_performance-regressions.md`):

| Tầng kiểm chứng | Vị trí | Kỷ luật kỹ thuật bắt buộc |
| :--- | :--- | :--- |
| **1. `TestClock` Unit Tests** | `apps/**/src/**/*.test.ts`, `packages/**/src/**/*.test.ts` | Dùng `it.effect` + đồng hồ ảo `TestClock`; 5 lint rule cấm tuyệt đối `sleep`, `Date.now` và vòng polling; chờ side-effect bằng `EffectWorker.drain` hoặc `Deferred` |
| **2. Domain Stories DSL** | `apps/server/stories/*.story.ts` | 13 file kịch bản đa bước gom theo domain (`Checkpointing`, `RestartAndRecovery`, `SteeringAndStop`...) thay vì xả hàng trăm file integration rời rạc |
| **3. Recorded Provider Replays** | `apps/server/replays/*.replay.test.ts`, `packages/provider-testing/` | 11 bộ phát lại transcript ghi từ provider thật qua trọn bộ adapter + orchestrator + SQLite, kết hợp `adapterContract` |
| **4. Wire, SQL & Perf Budgets** | `apps/server/benchmarks/`, `scripts/metrics/` | Đếm cứng byte RX/TX trên HTTP/SSE/WS và số câu lệnh SQL (`SqlStatementCounter.integration.ts`); đo A/B luân phiên (`A B`, `B A`) chống nhiễu máy |
| **5. Real-App Scenarios & LLM Evals** | `scripts/scenarios/*.e2e.ts`, `evals/` | `scenarios:prove` lái app thật với provider miễn phí `Replay (dev)` (chỉ pass khi chứng minh fail ở base và pass ở head); `evals/` chấm điểm mô hình thật trực tiếp trên prompt/MCP schema gốc |

---

## Kết Luận Phần 4

Sự khác biệt giữa một bản demo wrapper CLI và một công cụ dùng hàng ngày của hơn 500.000 lập trình viên nằm gọn ở 18 cơ chế vừa phân tích: cô lập cgroup, chống khóa event loop khi spawn, không làm phân mảnh Btrfs, không spam SQL khi rảnh, và không bao giờ mất dữ liệu lúc nâng cấp migration.

Trong [Phần 5](/posts/giai-phau-kien-truc-t3-code-phan-5-kiem-toan-2048-issues-va-tu-build-ban-doc-lap), chúng ta sẽ bước vào thực chiến: **kiểm toán toàn bộ 2.048 Open Issues trên upstream, lập Ma trận Giữ/Tùy biến/Cắt, mổ xẻ và vá 4 cụm lỗi P0/P1 (bảo mật MCP OAuth, rớt token Antigravity, bão 340 tiến trình git và kẹt dọn worktree), rồi build bản standalone chạy độc lập hoàn toàn không cloud.**
