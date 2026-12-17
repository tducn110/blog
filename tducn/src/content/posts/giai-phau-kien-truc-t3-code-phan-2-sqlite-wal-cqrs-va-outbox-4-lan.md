---
title: "Giải Phẫu Kiến Trúc T3 Code (Phần 2): Vì Sao Chọn SQLite WAL, Máy Trạng Thái Thuần CQRS & Outbox 4 Làn Chống Sập"
description: "Phân tích sâu tầng lõi Orchestration V2 và 67 bảng SQLite (statev2.sqlite @ migration 149) của T3 Code: lý do kỹ thuật chọn SQLite WAL thay cho DB client-server, vòng lặp atomic OrchestratorV2 -> EventSinkV2 -> 4-lane EffectWorker, Write Batching, Keyset Paging, FTS5 trigram và Wire Slimming."
publishDate: 2026-12-17T14:00:00+07:00
order: 2
category: "engineering"
tags: ["SQLite", "CQRS", "EventSourcing", "OutboxPattern", "T3Code", "Performance"]
featured: false
recommendedFont: "sans"
lang: "vi"
---

> **CHUỖI BÀI NGHIÊN CỨU: GIẢI PHẪU KIẾN TRÚC T3 CODE (6 PHẦN)**  
> - [Phần 1: 4 Tầng Triển Khai, 7 Lớp Phần Mềm & Đồ Thị Phụ Thuộc Effect-TS](/posts/giai-phau-kien-truc-t3-code-phan-1-4-tang-7-lop-va-effect-ts)
> - **Phần 2 (Đang đọc):** Vì Sao Chọn SQLite WAL, Máy Trạng Thái Thuần CQRS & Outbox 4 Làn Chống Sập
> - [Phần 3: Kiến Trúc Mạng, 5 Cơ Chế Proxy, Tailscale/Cloudflared & Zero-Trust DPoP](/posts/giai-phau-kien-truc-t3-code-phan-3-mang-proxy-tailscale-va-t3-connect-relay)
> - [Phần 4: 18 Cơ Chế Thực Chiến Ít Ai Biết — Từ agentScope Cgroup, SpawnWorker Đến Btrfs NOCOW](/posts/giai-phau-kien-truc-t3-code-phan-4-18-co-che-thuc-chien-va-chong-sap-he-thong)
> - [Phần 5: Kiểm Toán 2.048 Open Issues, Vá 4 Cụm Lỗi P0/P1 & Tách Bản Chạy Độc Lập Không Cloud](/posts/giai-phau-kien-truc-t3-code-phan-5-kiem-toan-2048-issues-va-tu-build-ban-doc-lap)
> - [Phần 6: Bài Toán Đa Bề Mặt, UI Delivery, Android Widget Trên Máy Cũ & Thông Báo Self-Host 0 USD](/posts/giai-phau-kien-truc-t3-code-phan-6-da-be-mat-mobile-android-widget-va-thong-bao-0-usd)

---

## 1. Câu Hỏi Đầu Tiên: Vì Sao Một Hệ Thống 67 Bảng Lại Chọn SQLite Thay Vì PostgreSQL Hay MySQL?

Khi nhìn thấy `apps/server/src/persistence/Migrations/` chứa tới **149 migrations** quản lý **67 bảng đang hoạt động**, câu hỏi tự nhiên nhất là: *"Sao không dùng PostgreSQL hay MySQL cho chuẩn server?"*

Trên thực tế, chọn **SQLite nhúng (`node:sqlite` + chế độ WAL)** không phải giải pháp tạm bợ, mà là lựa chọn kiến trúc chính xác nhất cho bài toán **Local-First Developer Tooling**:

| Tiêu chí kỹ thuật | SQLite nhúng (`node:sqlite` + WAL) | Client-Server SQL DB (PostgreSQL / MySQL) |
| :--- | :--- | :--- |
| **Vận hành & cài đặt (Ops)** | **Zero-Ops:** chạy `t3 serve --base-dir <dir>` là tạo ngay một tệp `statev2.sqlite` cô lập hoàn toàn, không cần Docker, không cần daemon DB, không cần cấu hình user/port | Bắt người dùng cuối cài/chạy thêm dịch vụ DB nền trên laptop/desktop; thêm lỗi cổng, mật khẩu, phiên bản |
| **Chi phí giao dịch (Latency)** | **0 network hop:** chạy trực tiếp trong tiến trình server; mỗi transaction nguyên tử ghi 4 bảng chỉ tốn cỡ micro-giây | Mỗi truy vấn chịu vòng khứ hồi TCP/Unix socket + serialize/deserialize giao thức mạng |
| **Phù hợp với mô hình ghi** | **Single-Writer hoàn hảo:** mỗi máy chỉ có 1 process `apps/server` giữ khóa `ServerOwnership`, và `OrchestratorV2` vốn tuần tự hóa lệnh theo `threadId` | Mạnh ở multi-node horizontal write — năng lực mà một local agent daemon không cần tới |
| **Tìm kiếm toàn văn (Full-Text)** | Tích hợp sẵn **FTS5 trigram không dấu** (`orchestration_v2_message_search`) ngay trong cùng 1 file DB | Cần cài extension hoặc dựng thêm Elasticsearch/Meilisearch |
| **Sao lưu & Rollback cập nhật** | Snapshot toàn bộ trạng thái trước khi chạy migration mới chỉ bằng cách copy cụm `statev2.sqlite` + `-wal` + `-shm` (không cần viết down-migration cho 149 file) | Cần `pg_dump`/WAL archiving phức tạp khi tự cập nhật ứng dụng desktop |

### Cấu Hình SQLite Thực Chiến (`apps/server/src/persistence/Sqlite.ts`)

Để SQLite chịu được tải ghi liên tục từ nhiều coding agent chạy song song mà không bị lỗi `SQLITE_BUSY` hay phình đĩa, T3 Code bật bộ tham số rất chặt:

- `journal_mode = WAL`: cho phép nhiều luồng đọc (WebSocket stream, sidebar, tìm kiếm) chạy song song không chặn luồng ghi.
- `synchronous = NORMAL` kèm `checkpoint_fullfsync = ON`: cân bằng tốc độ commit thường nhật với độ bền dữ liệu khi checkpoint WAL xuống tệp chính.
- `foreign_keys = ON`, `busy_timeout = 5000`: giữ toàn vẹn tham chiếu và chờ lịch sự nếu có khóa ngắn hạn.
- `auto_vacuum = INCREMENTAL`, `temp_store = MEMORY`, `journal_size_limit = 128MB`: chống phình tệp WAL vô hạn khi hệ thống chạy nhiều ngày.
- **Khóa `ServerOwnership`:** ngăn lệnh CLI phụ (như `t3 status` hoặc `t3 doctor`) vô tình chạy migration đụng độ khi daemon `apps/server` đang giữ DB.

---

## 2. Cấu Trúc 67 Bảng Của `statev2.sqlite` (Mốc Migration 149)

Một điểm cần lưu ý khi đọc lịch sử repo là quá trình chuyển dịch từ V1 sang V2: 6 bảng V1 cũ (`projection_thread_activities`, `projection_turns`, `projection_thread_proposed_plans`, `projection_pending_approvals`, `projection_state`, `checkpoint_diff_blobs`) đã bị `DROP` ở migration `063_DropUnusedV1Projections.ts`. Toàn bộ 67 bảng đang hoạt động được phân vào 11 nhóm chức năng rõ ràng:

| Nhóm bảng | Số lượng | Các bảng tiêu biểu | Vai trò trong kiến trúc |
| :--- | :---: | :--- | :--- |
| **Event Log & Idempotency V2** | 3 | `orchestration_v2_events`, `orchestration_v2_command_receipts`, `orchestration_v2_projection_metadata` | Nhật ký sự kiện cửa sổ giới hạn (bounded replay window), sổ biên nhận chống chạy trùng lệnh và mốc `last_sequence` |
| **Effect Outbox V2** | 1 | `orchestration_v2_effect_outbox` | Hàng đợi side-effect bền vững theo 4 làn; tự dọn các bản ghi đã settle quá 7 ngày |
| **Thread, Run & Content Projections** | 12 | `orchestration_v2_projection_threads`, `_runs`, `_run_attempts`, `_nodes`, `_messages`, `_plans`, `_turn_items`, `_turn_item_counts`, `_thread_item_counts`, `orchestration_v2_turn_item_positions`, `orchestration_v2_message_search` (FTS5) | Nguồn chân lý để đọc (authoritative read models), chỉ số vị trí phân trang keyset và chỉ mục tìm kiếm trigram không dấu |
| **Provider & Subagent Projections** | 6 | `_provider_sessions`, `_provider_threads`, `_provider_turns`, `_provider_session_bindings`, `_subagents`, `_runtime_requests` | Ánh xạ App ID (chính) sang Native Provider Ref (phụ); lưu trạng thái subagent và yêu cầu duyệt/hỏi người dùng |
| **Checkpoints & Context Handoff** | 4 | `_checkpoints`, `_checkpoint_scopes`, `_context_handoffs`, `_context_transfers` | Mốc snapshot Hidden Git Ref theo thư mục và gói chuyển ngữ cảnh khi fork hoặc đổi provider |
| **Project & Workspace** | 4 | `projection_projects`, `task_folders`, `layout_command_approvals`, `pending_settle_scripts` | Danh sách project, workspace đa thư mục, sổ duyệt lệnh `t3.json` và script chạy khi settle |
| **Auth, Devices & Peer Links** | 4 | `auth_sessions`, `auth_pairing_links`, `auth_connect_devices`, `peer_environment_links` | Phiên đăng nhập có scope + DPoP thumbprint, link ghép đôi, thiết bị được duyệt và liên kết peer |
| **Durable Workflow Engine** | 13 | `workflow_runs`, `workflow_steps`, `workflow_hooks`, `workflow_mail`, `workflow_marks`, `workflow_signals`, `workflow_store`, `workflow_triggers`, `workflow_waits`, `workflow_pool_places`... | Toàn bộ trạng thái bền vững cho engine workflow TypeScript nhiều bước |
| **Scheduled Tasks & Webhooks** | 5 | `scheduled_tasks`, `scheduled_task_webhook_deliveries`, `_relay_deliveries`, `_pending`, `_replay_keys` | Tác vụ cron/webhook, chống phát lại và hàng đợi giữ webhook |
| **Integrations & UI Auxiliary** | 7 | `issue_tracker_accounts`, `issue_tracker_bindings`, `pull_request_files_viewed`, `pull_request_review_guides`, `mcp_app_model_context`, `agent_feedback`, `home_widgets` | Tích hợp Linear/Jira, tiến độ xem diff PR, ngữ cảnh MCP App và Home Widgets |
| **Legacy V1 Compatibility** | 8 | `orchestration_events`, `projection_threads`, `provider_session_runtime`, `orchestration_v2_legacy_imports`... | Bảo toàn dữ liệu V1 phục vụ `LegacyV1ThreadImporter` khi nâng cấp từ bản cũ |

### Quan Hệ Thực Thể Cốt Lõi

```mermaid
erDiagram
    projection_projects ||--o{ orchestration_v2_projection_threads : "chua nhieu thread"
    projection_projects ||--o{ task_folders : "nhieu thu muc workspace"
    orchestration_v2_projection_threads ||--o{ orchestration_v2_events : "replay log gioi han"
    orchestration_v2_projection_threads ||--o{ orchestration_v2_command_receipts : "idempotency"
    orchestration_v2_projection_threads ||--o{ orchestration_v2_effect_outbox : "side-effect queue"
    orchestration_v2_projection_threads ||--o{ orchestration_v2_projection_runs : "moi prompt la 1 run"
    orchestration_v2_projection_runs ||--o{ orchestration_v2_projection_run_attempts : "lan thu / retry"
    orchestration_v2_projection_runs ||--o{ orchestration_v2_projection_turn_items : "tool call / output"
    orchestration_v2_projection_threads ||--o{ orchestration_v2_projection_messages : "hoi thoai"
    orchestration_v2_projection_threads ||--o{ orchestration_v2_projection_checkpoints : "hidden Git ref"
    orchestration_v2_projection_threads ||--o{ orchestration_v2_projection_runtime_requests : "duyet / hoi user"
    orchestration_v2_projection_threads ||--o{ orchestration_v2_projection_subagents : "subagents"
    orchestration_v2_projection_provider_sessions ||--o{ orchestration_v2_projection_provider_threads : "native thread"
    orchestration_v2_projection_provider_threads ||--o{ orchestration_v2_projection_provider_turns : "native turn"
```

Một chi tiết thiết kế cực kỳ thực dụng của T3 Code: **đây không phải Event Sourcing thuần túy theo sách giáo khoa** (nơi ta xóa sạch DB rồi replay toàn bộ sự kiện từ năm đầu tiên). Vì nhật ký `orchestration_v2_events` có cửa sổ giới hạn (bounded replay window) để tránh phình đĩa vô hạn, các bảng `orchestration_v2_projection_*` được cập nhật **trong cùng một transaction SQLite** với event và đóng vai trò **nguồn sự thật hiện tại (authoritative read models)**.

---

## 3. Vòng Đời Command: Pure Decider -> Atomic EventSink -> Outbox 4 Làn

Nếu để code xử lý WebSocket gọi thẳng CLI của Claude/Codex rồi mới lưu DB, chỉ cần mạng chập chờn hoặc tiến trình sập giữa chừng là trạng thái DB và tiến trình con sẽ lệch nhau vĩnh viễn. T3 Code tách quy trình này thành ba nhịp dứt khoát trong `apps/server/src/orchestration-v2/`:

1. **`OrchestratorV2` (`Orchestrator.ts`) — Pure Decider:** Dùng `KeyedLock.make<ThreadId>()` khóa tuần tự theo từng thread (nhiều thread khác nhau vẫn chạy song song, nhưng một thread không bao giờ xảy ra race condition). Nó kiểm tra `CommandPolicy` và `RuntimePolicy` hoàn toàn thuần túy (không làm bất kỳ I/O mạng hay ổ đĩa nào) và xuất ra tập `events + outboxEffects`.
2. **`EventSinkV2` (`EventSink.ts`) — Atomic Commit:** Mở đúng **1 transaction SQLite duy nhất** để ghi đồng thời 4 thứ: `command_receipts` (chống gửi trùng `commandId`), `events`, `projection_*` và `effect_outbox`. Commit xong mới trả ACK cho client (nghĩa là *"ý định đã được lưu bền vững"*, chưa có nghĩa LLM đã chạy xong), đẩy live delta ra WebSocket và đánh thức đúng làn của `EffectWorker`.
3. **`OrchestrationEffectWorkerV2` (`EffectWorker.ts`) — 4 Làn Outbox Độc Lập:** Đọc `orchestration_v2_effect_outbox` bằng cơ chế thuê lease (`lease_owner`, `lease_expires_at`), thực thi side-effect và chuyển kết quả về lại `OrchestratorV2` qua `ProviderEventIngestorV2`.

```mermaid
sequenceDiagram
    autonumber
    actor Caller as Client (Web / CLI / MCP)
    participant Trans as Transport (ws.ts / McpHttpServer)
    participant Orch as OrchestratorV2 (Pure Decider)
    participant Sink as EventSinkV2 (Atomic Commit)
    participant DB as SQLite (statev2.sqlite)
    participant Worker as EffectWorker (4 Lanes)
    participant Prov as ProviderTurnStart / Adapter
    participant Ingest as ProviderEventIngestorV2
    participant Chk as CheckpointCaptureService

    Caller->>Trans: Gui Command (thread.sendMessage)
    Trans->>Trans: Kiem tra Scope (RpcAuthorization / McpToolAccess)
    Trans->>Orch: dispatch(command) [KeyedLock theo threadId]
    Orch->>Orch: Kiem tra Policy (Khong I/O)
    Orch->>Sink: writeWithEffects(events, outboxEffects, commandId)
    rect rgb(235, 245, 255)
        Note over Sink,DB: 1 SQLite Transaction duy nhat (Atomic)
        Sink->>DB: INSERT command_receipts (Idempotency)
        Sink->>DB: INSERT events (Replay log)
        Sink->>DB: UPSERT projection_* (Read models)
        Sink->>DB: INSERT effect_outbox (Pending intents)
    end
    Sink-->>Trans: Ack command (Da luu y dinh)
    Sink-->>Caller: Day delta qua ThreadStream / ShellStream
    Sink->>Worker: Danh thuc dung lane (control / turns / titles / housekeeping)

    Worker->>DB: claimNext(lane="turns") [Khoa lease]
    Worker->>Prov: Thuc thi provider-turn.start
    Prov-->>Ingest: Stream ProviderAdapterEvent (text, tool_call, turn_end)
    Ingest->>Orch: Chuyen thanh domain command / batch commit
    Orch->>Sink: Cap nhat projection (run = completed khi turn xong)
    Sink->>DB: Ghi outbox checkpoint.capture (lane="housekeeping")
    Sink-->>Caller: Stream realtime den Client

    Worker->>DB: claimNext(lane="housekeeping")
    Worker->>Chk: Chup workspace vao Hidden Git Ref
    Chk->>Orch: Bao checkpoint da settle
```

### Vì Sao Phải Chia Outbox Thành Đúng 4 Làn (`EFFECT_LANES`)?

18 loại effect trong `EffectOutbox.ts` được tách vào 4 làn chạy độc lập:

- **`control`:** Lệnh cắt ngang độ ưu tiên cao nhất (`provider-turn.interrupt` / bấm Stop, hủy yêu cầu). Nếu một provider ở làn `turns` đang treo mạng, lệnh Stop đi làn `control` vẫn cắt ngang được ngay lập tức thay vì xếp hàng sau chính lượt đang treo.
- **`turns`:** Mở session và chạy lượt tương tác với coding agent (`provider-turn.start`).
- **`titles`:** Sinh tiêu đề tự động cho thread — tách riêng để việc gọi model nhẹ tạo tiêu đề không bao giờ làm chậm turn lập trình chính.
- **`housekeeping`:** Chụp `checkpoint.capture` vào **Hidden Git Ref** (`CheckpointStore.ts` lưu snapshot workspace mà không xả commit rác lên branch Git của người dùng), dọn terminal và chạy script settle.

Thêm vào đó, khi server bị tắt đột ngột và khởi động lại (`ProviderRuntimeRecoveryService.ts`), 18 loại effect còn được chia theo chính sách phục hồi: **7 loại `PROCESS_BOUND`** bị retire ngay vì tiến trình cũ đã chết, còn **11 loại `REPLAY_SAFE`** được xếp lại vào hàng đợi để chạy tiếp an toàn (kèm trần `MAX_RESENDS = 3` để một prompt gây crash không bao giờ tạo vòng lặp vô tận).

### Máy Trạng Thái 10 Trạng Thái Của `Run` (`OrchestrationV2RunStatus`)

Tách mốc hoàn tất turn khỏi bước chụp checkpoint Git thể hiện rất rõ trong máy trạng thái tại `packages/contracts/src/orchestrationV2.ts`:

```mermaid
stateDiagram-v2
    [*] --> preparing : Command dispatch (workspace / handoff)
    preparing --> queued : Thread dang ban (queue_after_active)
    preparing --> starting : Thread ranh -> outbox provider-turn.start
    queued --> starting : Run truoc ket thuc hoac huy
    queued --> cancelled : User huy truoc khi chay
    starting --> running : Provider mo turn thanh cong
    starting --> failed : Loi khoi tao / het retry
    starting --> interrupted : User bam Stop (lan control)
    running --> waiting : Cho duyet tool / cau hoi user
    waiting --> running : User tra loi runtime-request
    running --> completed : Provider xong turn (UI het active ngay)
    waiting --> completed : Hoan tat sau khi cho
    running --> interrupted : User Stop hoac detach
    waiting --> interrupted : User Stop khi dang cho
    running --> failed : Loi provider / usage_limit / qua MAX_RESENDS
    waiting --> failed : Loi trong qua trinh cho
    completed --> rolled_back : User revert checkpoint
    interrupted --> rolled_back : User revert checkpoint
    failed --> rolled_back : User revert checkpoint
```

Nhờ ranh giới này, ngay giây provider kết thúc lượt nói, UI chuyển `completed` lập tức — người dùng không phải nhìn vòng xoay "đang chạy" thêm vài giây chỉ để chờ Git chụp snapshot nền.

---

## 4. Đường Ống Chống Nghẽn Khi Nhiều Agent Stream Đồng Thời (Write Batching, Keyset Paging & Wire Slimming)

Khi 3 coding agent cùng chạy `npm test` hay sinh mã ở tốc độ 50–200 chunk/giây, một kiến trúc SQLite + WebSocket ngây thơ sẽ sụp ở ba điểm: nghẽn khóa ghi SQLite, tràn dung lượng DB vì log shell, và đơ trình duyệt vì JSON WebSocket quá lớn. T3 Code dựng một đường ống đa tầng giải quyết cả ba:

```mermaid
flowchart TD
    subgraph WRITE["Duong Ghi Toc Do Cao (Write & Ingest Path)"]
        P_EVT["Provider Stream (50-200 chunks/s)"]
        CMD_HUB["CommandOutputHub (RAM Ring Buffer: max 64 live, 100ms frame, 16KB tail) - BO QUA SQLITE"]
        BATCH["ProviderCommitBatch (Max 64 events / 1MiB / 100ms + Coalesce + Anti-starvation 30s)"]
        LOCK["OrchestratorV2 (KeyedLock theo ThreadId)"]
        TX["EventSinkV2: 1 SQLite Tx"]
        FTS["Triggers -> FTS5 Trigram contentless"]
    end

    subgraph STORAGE["SQLite statev2.sqlite (WAL + Covering/Partial Indexes)"]
        T_SHELL["Active Shell Indexes (089 / 098 / 138)"]
        T_ORD["turn_item_positions (thread_id, ordinal) -> Keyset O(log N)"]
        T_FTS["orchestration_v2_message_search (FTS5 trigram)"]
        T_OUT["effect_outbox (4 Lan)"]
    end

    subgraph READ["Duong Doc & Truyen Mang Toi Uu (Multi-Tier Read & Wire Pipeline)"]
        R_SHELL["ShellStream + ShellChangeLog (3 nac resume: RAM<=50 / SQLite<=1000 / Snapshot+SHA256)"]
        R_PAGE["threadHistoryPaging (10 user turns / 75-500 items / 1MiB + Gap Cursor)"]
        R_COAL["ThreadLiveEventCoalescer (Gom 50ms / max 512 pending)"]
        R_WIRE["WireProjection + withRecordIdTable (Nen UUID thanh mang ids)"]
        R_SRCH["ThreadSearch (FTS5 trigram >=3 ky tu, khong dau)"]
    end

    P_EVT -->|"stdout/stderr shell"| CMD_HUB
    P_EVT -->|"message / turn_item / plan"| BATCH
    BATCH --> TX
    LOCK --> TX
    TX --> T_SHELL
    TX --> T_ORD
    TX --> T_OUT
    TX --> FTS
    FTS --> T_FTS

    T_SHELL --> R_SHELL
    T_ORD --> R_PAGE
    T_FTS --> R_SRCH
    TX -. "Live PubSub" .-> R_COAL
    R_PAGE --> R_WIRE
    R_COAL --> R_WIRE
    CMD_HUB -. "Chi subscribe khi mo rong dong lenh" .-> R_WIRE
```

Sáu kỹ thuật đáng học nhất trong đường ống này:

1. **Cho log shell ồn ào đi vòng qua SQLite (`CommandOutputHub.ts`):** Output `stdout`/`stderr` của lệnh build đi vào bộ đệm vòng trong RAM (tối đa 64 lệnh live, khung 100ms, giữ đuôi 16KB), chỉ stream tới client nào đang thực sự bấm mở dòng lệnh đó — tuyệt đối không xả hàng vạn dòng log vào bảng `orchestration_v2_events`.
2. **Gom batch có ưu tiên và chống chết đói (`ProviderCommitBatch.ts`):** Gom tối đa 64 sự kiện hoặc 1 MiB (giữ cửa sổ tối đa 100ms) vào 1 transaction SQLite duy nhất và tự gộp (coalesce) các bản ghi trung gian cùng entity. Thread chính được ưu tiên cao hơn subagent, nhưng bất kỳ subagent nào chờ quá 30 giây (`STARVATION_MILLIS`) sẽ được nâng hạng để không bị bỏ đói.
3. **Truy vấn hẹp ăn khớp với Partial/Covering Index (`ProjectionStore.ts`):** Thay vì `SELECT *` nguyên cả thread khổng lồ, `ProjectionStore` tách hơn 40 truy vấn cực hẹp (`getTurnStartContext`, `getRunningTurnContext`, `listActiveShellIndex`...) khớp 1-1 với các index trong 149 migrations.
4. **Phân trang Keyset $O(\log N)$ + Gap Cursor (`threadHistoryPaging.ts`):** Dùng bảng phụ `orchestration_v2_turn_item_positions(thread_id, turn_item_id, ordinal)` thay cho `OFFSET` chậm dần theo kích thước bảng. Mỗi trang lịch sử bị chặn cứng ở mức 1 MiB (10 user turns / 75–500 items); nếu người dùng nhảy về một tin nhắn rất cũ ở giữa lịch sử, server trả về khoảng trống (`historyGapCursor`) thay vì ép tải toàn bộ đoạn giữa.
5. **Resume 3 nấc cho Sidebar (`ShellStream.ts`):** Khi client mất mạng rồi nối lại, `planShellResume` thử lần lượt: (1) `ShellChangeLog` ngay trong RAM ($\le 50$ aggregate thay đổi), (2) replay từ SQLite ($\le 1000$ events và $\le 8\text{ MiB}$), và chỉ khi vượt ngưỡng mới phải (3) xuất snapshot mới kèm băm `projectIdentitiesDigest` SHA-256.
6. **Nén dây mạng 2 tầng (`ThreadLiveEventCoalescer.ts` + `withRecordIdTable`):** Gom delta streaming trong cửa sổ 50ms (tối đa 512 pending), loại bỏ thân output thô chưa cần thiết, rồi nội suy (intern) toàn bộ chuỗi UUID dài lặp đi lặp lại ở các trường `id`/`*Id`/`*Ids` thành chỉ số nguyên nhỏ trỏ vào mảng `ids: [...]`.

---

## 5. Điểm Cần Lưu Ý Khi Vận Hành FTS5 Contentless

Một chi tiết thực chiến rất dễ bỏ sót: bảng tìm kiếm `orchestration_v2_message_search` (`069_ThreadMessageSearch.ts`) dùng cấu hình `content = ''`, `contentless_delete = 1`, `tokenize = 'trigram remove_diacritics 1'`. Điều này giúp tiết kiệm gần một nửa dung lượng lưu trữ (không nhân bản nội dung tin nhắn) và cho phép gõ chuỗi con từ 3 ký tự tiếng Việt không dấu cực nhanh.

Tuy nhiên, bảng FTS5 contentless neo trực tiếp vào `rowid`. Do đó, bất cứ khi nào chạy `VACUUM` (ví dụ trong quy trình bảo trì `t3 doctor`), `rowid` có thể thay đổi và hệ thống bắt buộc phải rebuild lại chỉ mục FTS5 ngay sau đó.

---

## 6. Kết Luận Phần 2

T3 Code chứng minh rằng một tệp SQLite duy nhất hoàn toàn có thể gánh một hệ thống điều phối đa agent thời gian thực với độ tin cậy cao, **miễn là bạn thiết kế đúng mô hình ghi/đọc**: gom batch chống nghẽn transaction, tách log tạm ra RAM, phân làn outbox để lệnh điều khiển không bao giờ bị chặn, và khóa cứng ngân sách byte trên đường truyền WebSocket.

Trong [Phần 3](/posts/giai-phau-kien-truc-t3-code-phan-3-mang-proxy-tailscale-va-t3-connect-relay), chúng ta sẽ bước ra khỏi máy chủ cục bộ để mổ xẻ toàn bộ **kiến trúc mạng: 5 cơ chế Proxy, 5 đường Out ra khỏi mạng LAN (Tailscale Serve, Cloudflared, SSH, Reverse Proxy), 5 chiều xử lý Multi, cơ chế khóa DPoP và 7 điểm nối với hạ tầng T3 Cloud.**
