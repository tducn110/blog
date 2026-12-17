---
title: "Giải Phẫu Kiến Trúc T3 Code (Phần 1): 4 Tầng Triển Khai, 7 Lớp Phần Mềm & Đồ Thị Phụ Thuộc Effect-TS"
description: "Phân tách rạch ròi 3 góc nhìn kiến trúc của T3 Code (pingdotgg/t3code @ 0ee5a0a3c9): 4 tầng triển khai vật lý, 7 lớp phần mềm logic và đồ thị Effect.Layer; kèm 4 nguyên tắc tổ chức monorepo giúp chặn phụ thuộc vòng, khóa ranh giới runtime và xây dựng lại từ con số 0."
publishDate: 2026-12-17T15:00:00+07:00
order: 1
category: "engineering"
tags: ["Architecture", "T3Code", "EffectTS", "Monorepo", "CodingAgents", "SystemsDesign"]
featured: true
recommendedFont: "sans"
lang: "vi"
---

> **CHUỖI BÀI NGHIÊN CỨU: GIẢI PHẪU KIẾN TRÚC T3 CODE (6 PHẦN)**  
> Toàn bộ chuỗi bài được rút ra từ quá trình kiểm toán mã nguồn trực tiếp trên `pingdotgg/t3code` tại mốc commit `0ee5a0a3c9` (7 apps, 34 packages, 46 thư mục server, 67 bảng SQLite ở migration 149) trong dự án tách bản fork chạy độc lập `agent-cli`.
>
> - **Phần 1 (Đang đọc):** 4 Tầng Triển Khai, 7 Lớp Phần Mềm & Đồ Thị Phụ Thuộc Effect-TS
> - [Phần 2: Vì Sao Chọn SQLite WAL, Máy Trạng Thái Thuần CQRS & Outbox 4 Làn Chống Sập](/posts/giai-phau-kien-truc-t3-code-phan-2-sqlite-wal-cqrs-va-outbox-4-lan)
> - [Phần 3: Kiến Trúc Mạng, 5 Cơ Chế Proxy, Tailscale/Cloudflared & Zero-Trust DPoP](/posts/giai-phau-kien-truc-t3-code-phan-3-mang-proxy-tailscale-va-t3-connect-relay)
> - [Phần 4: 18 Cơ Chế Thực Chiến Ít Ai Biết — Từ agentScope Cgroup, SpawnWorker Đến Btrfs NOCOW](/posts/giai-phau-kien-truc-t3-code-phan-4-18-co-che-thuc-chien-va-chong-sap-he-thong)
> - [Phần 5: Kiểm Toán 2.048 Open Issues, Vá 4 Cụm Lỗi P0/P1 & Tách Bản Chạy Độc Lập Không Cloud](/posts/giai-phau-kien-truc-t3-code-phan-5-kiem-toan-2048-issues-va-tu-build-ban-doc-lap)
> - [Phần 6: Bài Toán Đa Bề Mặt, UI Delivery, Android Widget Trên Máy Cũ & Thông Báo Self-Host 0 USD](/posts/giai-phau-kien-truc-t3-code-phan-6-da-be-mat-mobile-android-widget-va-thong-bao-0-usd)

---

## 1. Sai Lầm Phổ Biến Khi Đọc Một Monorepo Điều Phối Coding Agent

Khi mở một dự án lớn như **T3 Code** (một nền tảng điều khiển đa coding agent gồm Claude Code, Codex, Cursor, Antigravity, OpenCode, Pi, Kiro, Muse, Fx và mọi agent theo chuẩn ACP, phục vụ đồng thời Web, Desktop Electron, Mobile React Native, Mobile Nitro và CLI), phản xạ đầu tiên của nhiều kỹ sư là hỏi: *"Hệ thống này có mấy tầng?"*

Câu trả lời sẽ lập tức trở nên mơ hồ nếu ta đánh đồng ba khái niệm khác hẳn nhau:

1. **Tầng triển khai vật lý (Deployment Tiers — 4 tầng):** Ranh giới giữa các máy, mạng và tiến trình hệ điều hành khi phần mềm đang chạy thật.
2. **Lớp phần mềm logic (Software Architectural Layers — 7 lớp):** Ranh giới phụ thuộc giữa các package và module trong mã nguồn.
3. **Đồ thị Dependency Injection (`Effect.Layer`):** Cơ chế lắp ráp các service cụ thể của thư viện `Effect-TS` (`Layer.effect`, `Layer.provide`, `Layer.mergeAll`) tại Composition Root. Một lớp kiến trúc logic có thể được cấu thành từ hàng chục `Effect.Layer` nhỏ.

Tách bạch được ba trục này là chìa khóa để đọc hiểu toàn bộ monorepo mà không bị choáng bởi 7 apps và 34 packages.

---

## 2. Tư Tưởng Gốc: Server-Owned Execution

Toàn bộ kiến trúc T3 Code xoay quanh một bất biến duy nhất: **Server-Owned Execution** (máy chủ sở hữu môi trường thực thi).

Mỗi instance `apps/server` đại diện cho một **Environment** gắn với một máy cụ thể. Chỉ duy nhất `apps/server` có quyền chạm vào filesystem, kho Git, PTY terminal, tiến trình coding agent, khóa bí mật và tệp cơ sở dữ liệu `statev2.sqlite`. Mọi giao diện (Web, Desktop, Mobile, CLI hay agent bên ngoài qua MCP) đều là client thuần: chúng gửi **ý định (Command)** qua giao thức đã kiểm quyền, và nhận lại **dòng trạng thái (Projection & Delta Stream)** đã được chuẩn hóa.

Hệ quả kiến trúc rất rõ ràng:

- **Đóng giao diện không làm chết agent:** Đóng tab trình duyệt, tắt app điện thoại hay rớt Wi-Fi đều không làm đứt tiến trình coding agent đang chạy trên máy chủ.
- **Một nguồn chân lý duy nhất:** Không có chuyện client tự đoán trạng thái bằng đồng hồ cục bộ hay lưu nhánh sự thật riêng; mở đồng thời Desktop, Web và Mobile vào cùng một thread sẽ thấy cùng một dòng sự kiện.
- **Biên bảo mật tập trung:** Toàn bộ việc kiểm tra 17 phạm vi quyền (`RpcAuthorization`, `McpToolAccess`, `ManagedPolicy`) đều do server cưỡng chế độc lập, dù client có bị chỉnh sửa hay không.

---

## 3. Phân Lớp Chi Tiết: 4 Tầng Triển Khai & 7 Lớp Phần Mềm

### 3.1. 4 Tầng Triển Khai Vật Lý (Deployment Tiers)

| Tầng | Tên tầng | Thành phần trong repo | Trách nhiệm cốt lõi |
| :--- | :--- | :--- | :--- |
| **Tầng 1** | Client Surfaces | `apps/web/`, `apps/desktop/`, `apps/mobile/`, `apps/mobile-nitro/`, `apps/server/src/bin.ts`, `cli/` | Nhận tương tác người dùng hoặc lệnh terminal; không tự mở filesystem hay đọc credential của môi trường remote |
| **Tầng 2** | Access & Remote Routing | `infra/relay/`, `packages/tailscale/`, `packages/ssh/`, `apps/server/src/cloud/` | Mở đường kết nối tới server qua Loopback, LAN, Tailscale, SSH hoặc T3 Connect (`cloudflared`). Relay là trusted broker cấp DPoP bootstrap, không đứng giữa luồng dữ liệu thường |
| **Tầng 3** | Environment Host (Server Core) | `apps/server/` | Trái tim hệ thống: giữ workspace, SQLite `statev2.sqlite`, Orchestration V2, MCP Server/Gateway, PTY, Git/Worktree, Checkpoints, Workflows, Scheduled Tasks |
| **Tầng 4** | External Execution & Integrations | `packages/provider-*`, `packages/source-control-*`, `packages/issue-tracker-*`, `packages/secret-provider-*`, `native/` | Tiến trình CLI/ACP của 10 coding agents, helper native chạy cách ly (Ghostty VT, Rust resource-monitor, speech, snapshot), Git forges (GitHub/GitLab/...), Issue trackers (Linear/Jira), Secret stores (1Password) |

### 3.2. 7 Lớp Phần Mềm Logic (Software Layers)

| Lớp | Tên lớp | Đường dẫn thực tế | Vai trò & Chiều phụ thuộc |
| :--- | :--- | :--- | :--- |
| **Layer 1** | Presentation & CLI Entrypoints | `apps/{web,desktop,mobile,mobile-nitro}/`, `apps/server/src/{bin.ts,binCli.ts,cli/}` | Hiển thị UI hoặc xuất stdout/`--json`; gọi Layer 2 (GUI) hoặc Layer 4 (CLI) |
| **Layer 2** | Shared Client Runtime | `packages/client-runtime/` | Một chủ sở hữu duy nhất cho kết nối đa môi trường (`connection/supervisor.ts`), xác thực DPoP (`authorization/`), RPC (`rpc/`) và đồng bộ/cache state (`state/`) dùng chung cho Web, Desktop, Mobile |
| **Layer 3** | Typed Wire Contracts & Primitives | `packages/contracts/`, `packages/shared/` | Toàn bộ Effect `Schema` cho RPC/V2/MCP/Auth/Provider và các tiện ích thuần (`KeyedLock`, `nodeSqliteClient`, `devProxy`, `relayJwt`). Biên trung lập, không phụ thuộc ngược lên bất kỳ app nào |
| **Layer 4** | Server Transport, Auth & Boundary | `apps/server/src/{ws.ts,http.ts,auth/,mcp/,guest/,policy/}` | Handler mỏng: giải mã request -> kiểm tra 17 scope -> gọi đúng 1 Effect Service -> map lỗi ra giao thức (`7+2` nhóm WS RPC, 21 HTTP layers, 18 MCP toolkits) |
| **Layer 5** | Application & Orchestration Core | `apps/server/src/{orchestration-v2/,project/,workflows/,scheduledTasks/,peer/,pullRequest/,issue/,review/,secrets/,assets/}` | Máy trạng thái event-sourced thuần (`OrchestratorV2` -> `EventSinkV2` -> `EffectWorker`) và các domain service. Không chứa câu lệnh `if (provider === "claude")` tràn lan |
| **Layer 6** | Adapter & Integration Boundary | `packages/provider-core/`, `apps/server/src/provider/`, `packages/provider-*`, `packages/effect-acp/`, `vcs/`, `checkpointing/`, `terminal/` | Cô lập toàn bộ giao thức đặc thù của 10 provider drivers, Git/Worktree, Hidden Git Ref Checkpoints và PTY sau interface chuẩn (`ProviderAdapter`, `ProviderHost`, `VcsDriver`) |
| **Layer 7** | Persistence, OS & Composition Root | `apps/server/src/{persistence/,process/,background/,workspace/,observability/,server.ts}`, `orchestration-v2/runtimeLayer.ts` | SQLite WAL + 149 migrations, `AsarSafeFileSystem`, `SpawnWorker`, `ServerOwnership` lock, cgroup/Job Objects và điểm lắp ghép toàn bộ đồ thị `Effect.Layer` |

### 3.3. Sơ Đồ Quan Hệ 4 Tầng & 7 Lớp

```mermaid
flowchart TD
    subgraph T1["Tang 1: Client Surfaces (Layer 1)"]
        CLI["CLI: t3 bin (bin.ts -> binCli.ts -> cli/*)"]
        WEB["Web UI (apps/web)"]
        DESK["Desktop Electron (apps/desktop)"]
        MOB["Mobile RN & Nitro (apps/mobile, mobile-nitro)"]
        EXT["External Agents (MCP Clients)"]
    end

    subgraph L2["Layer 2: Shared Client Runtime"]
        CR["packages/client-runtime (Supervisor / DPoP Auth / RPC / State Cache)"]
    end

    subgraph T2["Tang 2: Access & Remote Routing"]
        DIRECT["Loopback / LAN / Tailscale / SSH"]
        RELAY["T3 Connect Relay (infra/relay: Broker DPoP & Webhook Hold)"]
    end

    subgraph L3["Layer 3: Shared Wire Boundary"]
        CONT["packages/contracts (Effect Schema) + packages/shared"]
    end

    subgraph T3["Tang 3: Environment Host (apps/server)"]
        subgraph L4["Layer 4: Transport, Auth & Policy"]
            WS["ws.ts (7+2 WS RPC Groups + Streams)"]
            HTTP["http.ts (21 HTTP Route Layers)"]
            MCP["mcp/ (McpHttpServer / Gateway / 18 Toolkits)"]
            AUTH["auth/ (EnvironmentAuth / RpcAuthorization / McpOAuth)"]
        end

        subgraph L5["Layer 5: Application & Orchestration Core"]
            ORCH["OrchestratorV2 (Pure State Machine - No I/O)"]
            SINK["EventSinkV2 (Atomic SQLite Tx + PubSub)"]
            WORK["OrchestrationEffectWorkerV2 (4 Lanes)"]
            DOM["Domain Services (project / workflows / peer / pr / secrets)"]
        end

        subgraph L6["Layer 6: Adapter & Integration Boundary"]
            PROV["ProviderRegistry + 10 Drivers (provider-core / ACP / SDKs)"]
            VCS["vcs/ + git/ + checkpointing/ (Hidden Git Refs)"]
            PTY["terminal/ (TerminalManager + NodePtyAdapter)"]
            INTEG["source-control-* / issue-tracker-* / secret-provider-*"]
        end

        subgraph L7["Layer 7: Persistence & OS Foundation"]
            DB[("SQLite statev2.sqlite (WAL + 149 Migrations)")]
            OS["process/ + AsarSafeFileSystem + SpawnWorker + native/*"]
        end
    end

    subgraph T4["Tang 4: External Execution"]
        AG["Agent Processes (Claude / Codex / Antigravity / OpenCode / Pi / ACP)"]
        FORGE["GitHub / GitLab / Linear / Jira / 1Password"]
    end

    WEB --> CR
    DESK --> CR
    MOB --> CR
    CR --> DIRECT
    CR -. "1. Mint DPoP bootstrap" .-> RELAY
    RELAY -. "2. Signed Ed25519 mint" .-> HTTP
    DIRECT --> WS
    DIRECT --> HTTP
    CLI -->|"Daemon / REST"| HTTP
    CLI -->|"t3 thread via AcpMcpStdioBridge"| MCP
    EXT -->|"PKCE OAuth /mcp"| MCP

    CR -. "Schema contract" .-> CONT
    L4 -. "Schema contract" .-> CONT

    WS --> AUTH
    HTTP --> AUTH
    MCP --> AUTH
    WS --> ORCH
    WS --> DOM
    MCP --> ORCH
    MCP --> DOM
    HTTP --> DOM

    ORCH --> SINK
    SINK --> DB
    SINK -. "Live deltas" .-> WS
    DB -->|"Claim by lane"| WORK
    WORK --> PROV
    WORK --> VCS
    WORK --> PTY
    WORK --> DOM
    PROV -->|"ProviderEventIngestorV2 (feed back)"| ORCH
    DOM --> INTEG
    DOM --> VCS
    DOM --> DB

    PROV --> AG
    PROV --> OS
    VCS --> OS
    PTY --> OS
    INTEG --> FORGE
```

**Chú thích đọc sơ đồ:**
- Mũi tên nét liền (`-->`) biểu diễn luồng gọi và dữ liệu trực tiếp trong thời gian chạy (runtime).
- Mũi tên nét đứt (`-.->`) biểu diễn đường điều khiển phụ (bootstrap DPoP, pub-sub live delta, ràng buộc biên dịch/decode schema).
- Điểm tinh tế nằm ở vòng phản hồi `PROV --> ORCH`: kết quả stream từ tiến trình coding agent không sửa trực tiếp database hay đẩy thẳng ra UI, mà đi qua `ProviderEventIngestorV2` quay ngược vào `OrchestratorV2` dưới dạng domain command.

---

## 4. 4 Nguyên Tắc Tổ Chức Codebase (Structural DNA)

Điều giữ cho một monorepo gồm 34 packages và hơn 8.700 tệp TypeScript không bị mục rữa sau hàng nghìn commit không phải là "quy ước bằng lời trong README", mà là bốn cơ chế cấu trúc được máy cưỡng chế.

### 4.1. Subpath Exports Theo Ranh Giới Runtime — Tuyệt Đối Không Dùng Barrel `index.ts`

Trong nhiều dự án TypeScript, lập trình viên có thói quen gom mọi export vào `packages/shared/src/index.ts`. Với một hệ thống chạy đồng thời trên Node.js server, trình duyệt Web, Electron và React Native Hermes, barrel file là thảm họa vì hai lý do: kéo nhầm module `node:fs`/`node:crypto` vào bundle mobile, và làm CLI tốn hàng trăm mili-giây parse mã không dùng tới lúc khởi động.

T3 Code giải quyết dứt điểm bằng cách **cấm barrel** ở `packages/shared/package.json` (mỗi tiện ích là một subpath export riêng như `./KeyedLock`, `./formatBytes`, `./devProxy`), và tách rõ mỗi gói `packages/provider-*` thành các cửa ngõ theo môi trường chạy (xem mẫu `packages/provider-pi/package.json`):

- `./client`: chỉ chứa metadata, nhãn hiển thị, schema tùy chọn — an toàn 100% cho trình duyệt và Hermes.
- `./settings`: cấu trúc cài đặt provider.
- `./server`, `./server/driver`, `./server/usage`: phần chạy tiến trình con, đọc token và gọi SDK phía máy chủ.

### 4.2. Đảo Phụ Thuộc Tuyệt Đối Qua `ProviderHost`

Tất cả 10 built-in provider drivers (chia làm hai họ: JSON-RPC/SDK riêng như `CodexDriver`, `ClaudeDriver`, `OpenCodeDriver`, `CursorDriver`, `MuseDriver`, `PiDriver`; và họ chuẩn ACP gồm `AntigravityDriver`, `FxDriver`, `KiroDriver`, `AcpRegistryDriver`) đều đứng sau `ProviderAdapter` (`packages/provider-core/src/server/ProviderAdapter.ts`).

Quan trọng hơn: **mọi gói `packages/provider-*` bị cấm import `apps/server`**. Thay vào đó, chúng khai báo nhu cầu thông qua interface `ProviderHost` (`packages/provider-core/src/server/ProviderHost.ts`), còn `apps/server/src/provider/ProviderHostLive.ts` bơm triển khai thực tế vào lúc khởi chạy (`paths` ngoài workspace, `settings.withSnapshot`, `resolveAttachmentPath`, `trackAgent` gắn `T3CODE_THREAD_ID`, `credentials(namespace, bindingId)`, `compatibility`).

Nhờ thiết kế này, `AcpRegistryDriver` tuân thủ nghiêm đặc tả ACP chung cho mọi agent bên thứ ba: không có nhánh hack theo tên hãng; nếu một agent thiếu capability (ví dụ không hỗ trợ native fork), tầng orchestration ở Layer 5 tự động degrade sang chiến lược portable fork.

### 4.3. Vertical Domain Slice & Đồ Thị Kiểu `Effect.Layer`

Mỗi nghiệp vụ trong `apps/server/src/` (từ `project/`, `workflows/`, `scheduledTasks/` đến `peer/`, `secrets/`, `assets/`) đều đi theo đúng một khuôn mẫu duy nhất:

1. Khai báo `TaggedError` định kiểu rõ nguyên nhân lỗi.
2. Khai báo `Context.Service` (hợp đồng nghiệp vụ).
3. Viết hàm `make` dùng `Effect.fn("Service.operation")` — chỉ `yield*` các service phụ thuộc từ Effect Context, không truyền hàng dài tham số constructor.
4. Xuất `layer` (cấu thành đồ thị phụ thuộc `Layer<Out, Err, In>`).

Tại Composition Root (`apps/server/src/server.ts` và `apps/server/src/orchestration-v2/runtimeLayer.ts`), toàn bộ cây phụ thuộc được kiểm tra tĩnh ngay lúc compile TypeScript: nếu một service tầng thấp lỡ `yield*` nhầm một service chưa được cung cấp hoặc tạo vòng tròn phụ thuộc, trình biên dịch lập tức báo lỗi. Đặc biệt, `runtimeLayer.ts` tách `layerCore` khỏi `layerLeaves` để môi trường production và bộ test dùng chung một đồ thị kiến trúc, chỉ hoán đổi các nút lá (như SQLite `:memory:` hoặc `TestClock`).

### 4.4. Kiến Trúc Được Cưỡng Chế Bằng Máy (Machine-Enforced Guardrails)

Thay vì trông chờ code review bằng mắt người, repo chứa hẳn một plugin Oxlint riêng tại `oxlint-plugin-t3code/` với hơn 30 quy tắc chặn vi phạm kiến trúc ngay khi chạy `vp run check`:

- **Chặn rò rỉ bảo mật:** `no-rpc-permission-bypass`, `no-layout-command-approval-writes` (cấm mọi module ngoài luồng client RPC có quyền `terminal:operate` ghi vào bảng duyệt lệnh `t3.json`), `no-raw-mcp-registration`.
- **Chặn rò rỉ runtime:** `no-hermes-unsupported-apis` (bảo vệ React Native), `no-global-process-runtime`.
- **Cưỡng chế kỷ luật Effect & Test:** `prefer-effect-fn`, `prefer-catch-tags`, `no-unbounded-retry`, `no-wall-clock-in-tests`, `no-polling-loop-in-tests`.
- **Cưỡng chế đồ thị & kích thước:** `knip.jsonc` chặn export chết không ai gọi; `apps/mobile/src/dependency-graph.test.ts` chặn import ngược tầng; `apps/web/scripts/verify-eager-chunks.ts` gác ngưỡng dung lượng bundle khởi động.

---

## 5. Lộ Trình Xây Dựng Từ Con Số 0 (Build-From-Scratch Blueprint)

Nếu phải dựng lại một engine điều phối coding agent tương tự từ trang giấy trắng (hoặc trích xuất lõi gọn cho một bản CLI riêng), thứ tự đặt từng viên gạch để không bao giờ dính phụ thuộc vòng là 7 bước tuần tự:

```mermaid
flowchart LR
    S1["1. Contracts & Shared (Branded IDs, Schema, No-Barrel)"]
    S2["2. SQLite Foundation (WAL, 5 Nhom Bang Loi, Ownership Lock)"]
    S3["3. Event-Sourced Core (Orchestrator -> EventSink -> 4-Lane Worker)"]
    S4["4. Adapter Boundary (ProviderAdapter/Host, Batcher, Checkpoint)"]
    S5["5. Thin Transports & Auth (EnvironmentAuth, HTTP, /mcp, WS)"]
    S6["6. Composition Root & CLI (runtimeLayer -> server -> binCli)"]
    S7["7. Optional Extensions (Web/Mobile, Tailscale/SSH, Workflows, Lint Gates)"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

| Bước | Trọng tâm cần xây | Lý do phải đặt ở thứ tự này | Cách kiểm chứng độc lập |
| :--- | :--- | :--- | :--- |
| **1** | `packages/contracts` + `packages/shared` (không barrel) | Chốt ngôn ngữ dữ liệu trung lập trước, không phụ thuộc Node hay trình duyệt | Pure schema encode/decode tests |
| **2** | `persistence/Sqlite.ts` (WAL + `ServerOwnership`) + 5 nhóm bảng lõi | Neo chặt schema và covering/partial index trước khi viết query | Migration test trên SQLite `:memory:` |
| **3** | `OrchestratorV2` + `EventSinkV2` + `EffectWorker` 4 làn | Cô lập toàn bộ luật trạng thái, idempotency, retry, stop khỏi LLM và mạng | 100% deterministic unit test không cần LLM |
| **4** | `ProviderAdapter`/`ProviderHost`, `ProviderCommitBatch`, `CommandOutputHub`, `CheckpointStore` | Đóng gói mọi sự phức tạp của CLI/ACP/Git/PTY và backpressure stream sau adapter | `adapterContract` + recorded replay fixtures |
| **5** | `EnvironmentAuth` + handler mỏng `http.ts`, `mcp/`, `ws.ts` | Khi service ở bước 3–4 đã chắc, mỗi transport chỉ còn 3 bước: decode -> check scope -> gọi service | RPC/MCP integration tests |
| **6** | `runtimeLayer.ts` -> `server.ts` -> `binCli.ts` (lazy subcommands, exit code `2`) | Nối toàn bộ cây `Effect.Layer` tại một điểm duy nhất; tách `layerCore` / `layerLeaves` | End-to-end terminal smoke test |
| **7** | Web/Mobile UI, Tailscale/SSH, Workflows, Peer Links, custom lint & wire budgets | Tránh over-engineering từ ngày đầu; mọi mở rộng bám vào tầng ngoài mà không phá lõi | `check:changed`, `report:wire`, `report:server` |

---

## 6. Kết Luận Phần 1

Điểm mạnh nhất của kiến trúc T3 Code không nằm ở việc nó dùng nhiều công nghệ mới, mà ở chỗ **mọi ranh giới đều có lý do vận hành cụ thể và được kiểm chứng bằng trình biên dịch/linter**: tách tầng vật lý khỏi lớp logic, tách contract khỏi runtime, tách quyết định thuần khỏi side-effect, và đảo phụ thuộc ở biên provider.

Trong [Phần 2](/posts/giai-phau-kien-truc-t3-code-phan-2-sqlite-wal-cqrs-va-outbox-4-lan), chúng ta sẽ mổ xẻ sâu xuống bên trong Lớp 5 và Lớp 7: **vì sao T3 Code chọn SQLite WAL thay vì PostgreSQL/MySQL, cấu trúc 67 bảng của `statev2.sqlite`, vòng lặp nguyên tử `OrchestratorV2 -> EventSinkV2 -> Outbox 4 làn`, và đường ống tối ưu truy vấn chống nghẽn khi nhiều agent cùng stream token.**
