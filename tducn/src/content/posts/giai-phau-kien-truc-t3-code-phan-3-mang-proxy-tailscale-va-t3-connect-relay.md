---
title: "Giải Phẫu Kiến Trúc T3 Code (Phần 3): Kiến Trúc Mạng, 5 Cơ Chế Proxy, Tailscale/Cloudflared & Zero-Trust DPoP"
description: "Mổ xẻ toàn bộ tầng mạng và bảo mật đường truyền của T3 Code: 5 cơ chế Proxy, thứ tự ưu tiên 6 bậc Multi-Route (Loopback/LAN/Tailscale/Public/SSH/Cloudflared), 5 chiều xử lý Multi, cơ chế chứng thực khóa DPoP ES256, 7 điểm nối T3 Cloud và bài học debug thực tế lỗi TransportError."
publishDate: 2026-12-17T13:00:00+07:00
order: 3
category: "engineering"
tags: ["Networking", "Tailscale", "Cloudflared", "Proxy", "DPoP", "Security", "T3Code"]
featured: false
recommendedFont: "sans"
lang: "vi"
---

> **CHUỖI BÀI NGHIÊN CỨU: GIẢI PHẪU KIẾN TRÚC T3 CODE (6 PHẦN)**  
> - [Phần 1: 4 Tầng Triển Khai, 7 Lớp Phần Mềm & Đồ Thị Phụ Thuộc Effect-TS](/posts/giai-phau-kien-truc-t3-code-phan-1-4-tang-7-lop-va-effect-ts)
> - [Phần 2: Vì Sao Chọn SQLite WAL, Máy Trạng Thái Thuần CQRS & Outbox 4 Làn Chống Sập](/posts/giai-phau-kien-truc-t3-code-phan-2-sqlite-wal-cqrs-va-outbox-4-lan)
> - **Phần 3 (Đang đọc):** Kiến Trúc Mạng, 5 Cơ Chế Proxy, Tailscale/Cloudflared & Zero-Trust DPoP
> - [Phần 4: 18 Cơ Chế Thực Chiến Ít Ai Biết — Từ agentScope Cgroup, SpawnWorker Đến Btrfs NOCOW](/posts/giai-phau-kien-truc-t3-code-phan-4-18-co-che-thuc-chien-va-chong-sap-he-thong)
> - [Phần 5: Kiểm Toán 2.048 Open Issues, Vá 4 Cụm Lỗi P0/P1 & Tách Bản Chạy Độc Lập Không Cloud](/posts/giai-phau-kien-truc-t3-code-phan-5-kiem-toan-2048-issues-va-tu-build-ban-doc-lap)
> - [Phần 6: Bài Toán Đa Bề Mặt, UI Delivery, Android Widget Trên Máy Cũ & Thông Báo Self-Host 0 USD](/posts/giai-phau-kien-truc-t3-code-phan-6-da-be-mat-mobile-android-widget-va-thong-bao-0-usd)

---

## 1. Bản Đồ Mạng Tổng Thể (Network Topology)

Một trong những điểm làm nên sức hút của T3 Code là khả năng điều khiển máy tính làm việc ở nhà từ laptop khác hoặc điện thoại ngoài đường mà không bắt người dùng mở port router thủ công. Để làm được việc đó an toàn (vì máy chủ nắm toàn quyền chạy shell và sửa mã nguồn), T3 Code tách rạch ròi **Control Plane** (xác thực, ghép đôi, cấp đường hầm) khỏi **Data Plane** (HTTP/WS/MCP/TCP preview).

```mermaid
flowchart LR
    subgraph CLIENT_NET["May Client (Web / Desktop / Mobile / CLI)"]
        UI["UI Surfaces (Web / Desktop / Mobile)"]
        VITE["Vite Dev Proxy (Chi dev: /api /ws /oauth /.well-known /mcp)"]
        CR["client-runtime: EnvironmentRegistry + EnvironmentSupervisor"]
        SOCKS["Desktop Fixed SOCKS5 Proxy (LoopbackTunnel.ts)"]
        SSH_C["SSH Client / Port Forward (packages/ssh)"]
        CLI_C["CLI: t3 thread / t3 up / t3 connect"]
    end

    subgraph NET_PATHS["6 Bac Route & Out ra khoi LAN (NAT Traversal)"]
        P_LOOP["Rank 0: Loopback 127.0.0.1:3773"]
        P_LAN["Rank 1: LAN Private IPv4 (DirectEndpoints.ts)"]
        P_TS["Rank 2: Tailscale Serve HTTPS :443 / Tailnet 100.x"]
        P_PUB["Rank 3: Custom HTTPS Reverse Proxy (Nginx/Caddy)"]
        P_SSH["Rank 4: SSH TCP Forward (Local -> Remote :3773)"]
        P_CF["Rank 5: Cloudflare Edge (QUIC / HTTP2 fallback)"]
    end

    subgraph T3_CLOUD["He sinh thai Server T3 Code (External / Cloud)"]
        RELAY["T3 Connect Relay (infra/relay: Worker + Postgres + HookInboxObject)"]
        CLERK["Clerk Cloud Auth (Session JWT / PKCE :34338)"]
        HOSTED["Hosted Web (app.t3.codes)"]
        T3_AUX["T3 Services (ingest.t3.codes / manifest / releases)"]
    end

    subgraph HOST_A["May Chu Environment A (apps/server :3773)"]
        CF_D["cloudflared Connector (Outbound -> 127.0.0.1:3773)"]
        TS_D["tailscaled serve :443 -> 127.0.0.1:3773"]
        SRV_A["apps/server HTTP/WS/MCP"]
        PREV_T["PreviewTunnel (/api/preview/tunnel)"]
        MCP_GW["McpGateway (/mcp/up/{name})"]
        PEER_C["PeerMcpClient + PeerThreadRelay"]
        LOCAL_DEV["Dev Server cuc bo (localhost:5173)"]
        UP_MCP["Upstream MCP Servers (Linear/Notion)"]
    end

    subgraph HOST_B["May Chu Environment B (Peer Linked)"]
        SRV_B["apps/server B (/mcp OAuth + T3-Mode-Limit + linkOrigin)"]
    end

    UI --> CR
    UI -. "Dev mode" .-> VITE
    VITE -. "changeOrigin=false" .-> SRV_A
    HOSTED -. "Secret o #fragment" .-> UI

    CR -->|"Rank 0"| P_LOOP
    CR -->|"Rank 1"| P_LAN
    CR -->|"Rank 2"| P_TS
    CR -->|"Rank 3"| P_PUB
    CR -->|"Rank 4"| SSH_C
    SSH_C --> P_SSH
    CR -->|"Rank 5: Data path"| P_CF
    CR -. "Control plane: Xin DPoP" .-> RELAY
    CR -. "Cloud login" .-> CLERK
    CLI_C -. "PKCE :34338" .-> CLERK
    CLI_C -->|"AcpMcpStdioBridge"| SRV_A

    P_LOOP --> SRV_A
    P_LAN --> SRV_A
    P_TS --> TS_D
    TS_D --> SRV_A
    P_PUB --> SRV_A
    P_SSH --> SRV_A
    CF_D ==>|"Outbound Tunnel (Khong mo port router)"| P_CF
    P_CF -->|"HTTPS/WSS"| CF_D
    CF_D --> SRV_A

    RELAY -. "Ed25519 JWT: Mint / Webhook Hold" .-> SRV_A
    SRV_A -. "Telemetry / Manifest / Update" .-> T3_AUX

    SOCKS -->|"1 TCP = 1 WS"| PREV_T
    PREV_T -->|"Chan servedPort"| LOCAL_DEV
    SRV_A --> MCP_GW
    MCP_GW --> UP_MCP
    SRV_A --> PEER_C
    PEER_C -->|"OAuth /mcp"| SRV_B
```

**Điểm cốt lõi cần nhìn ra từ sơ đồ:** T3 Connect Relay (`infra/relay`) **không** làm proxy cắt ngang lưu lượng chat, code hay terminal của người dùng. Nó chỉ đóng vai trò Control Plane (ký chéo Ed25519 để cấp bootstrap token gắn khóa DPoP và giữ webhook khi máy offline trong `HookInboxObject`). Luồng dữ liệu thật đi thẳng `Client -> Cloudflare Edge -> cloudflared -> apps/server`, hoặc tự động hạ cấp sang đường ngắn hơn (LAN / Tailscale) nếu hai máy nhìn thấy nhau trực tiếp.

---

## 2. 5 Cơ Chế Proxy Chuyên Biệt Trong Codebase

Thay vì dùng một reverse proxy chung chung, T3 Code triển khai 5 lớp proxy với các ranh giới bảo mật rất khác nhau:

| Cơ chế Proxy | Đường dẫn mã nguồn | Cơ chế hoạt động | Ràng buộc bảo mật bắt buộc |
| :--- | :--- | :--- | :--- |
| **1. Vite Dev Single-Origin Proxy** | `apps/web/vite.config.ts`, `packages/shared/src/devProxy.ts` | Khi phát triển local, Vite proxy 5 tiền tố `/api`, `/oauth`, `/.well-known`, `/ws`, `/mcp` về server đích với `changeOrigin: false` | Bắt buộc giữ nguyên header `Host` gốc để OAuth metadata, Origin cookie và chữ ký DPoP không bị sai lệch; cấm cứng việc gắn `VITE_HTTP_URL` / `VITE_WS_URL` làm chết trình duyệt remote |
| **2. Desktop Preview Loopback SOCKS5 Proxy** | `apps/desktop/src/preview/LoopbackTunnel.ts`, `apps/server/src/preview/PreviewTunnel.ts` | Để webview Desktop xem trước ứng dụng web đang chạy trên `localhost:<port>` của máy remote mà không đổi origin `localhost`, Desktop chạy **Fixed SOCKS5 proxy** (vì Chromium bỏ qua PAC cho loopback), đóng gói mỗi TCP socket thành 1 WebSocket qua `/api/preview/tunnel` | Trên Linux/macOS kiểm tra chủ tiến trình OS (`/proc/net/tcp`, `lsof`) trước khi cho đi qua SOCKS5; server chặn cứng `port === servedPort` để triệt tiêu SSRF quay ngược vào chính API server |
| **3. MCP Gateway Upstream Proxy** | `apps/server/src/mcp/McpGateway.ts`, `McpGatewayHttp.ts` | Coding agent chỉ nhìn thấy địa chỉ nội bộ `/mcp/up/<name>` kèm bearer của phiên T3; gateway chuyển tiếp request và chỉ gắn OAuth token thật của dịch vụ ngoài (Linear, Notion...) ở chặng cuối | Agent không bao giờ đọc được OAuth token gốc của bên thứ ba; thu hồi binding sẽ ngắt ngay mọi stream đang mở |
| **4. Peer Thread Relay & Forwarding** | `apps/server/src/peer/PeerThreadRelay.ts`, `PeerForwarding.ts`, `PeerMcpClient.ts` | Chuyển tiếp stream đọc của một thread từ Environment B qua Environment A theo đúng chuẩn `ThreadStream`; chuyển lệnh MCP kèm khóa idempotency theo namespace | Chỉ được thu hẹp quyền qua header `T3-Mode-Limit`; dưới mức Full Access bị rào cứng bởi `linkOrigin` (`apps/server/src/mcp/linkOrigin.ts`) |
| **5. OTLP Traces Proxy** | `apps/server/src/http.ts:layerOtlpTracesProxyRoute` | Chuyển tiếp trace OpenTelemetry từ client về backend quan sát | Không lộ thông tin cấu hình exporter ra phía trình duyệt |

---

## 3. 6 Bậc Định Tuyến (Multi-Route Ranking) & 5 Đường "Out Ra Khỏi Mạng LAN"

Thứ tự ưu tiên kết nối được định nghĩa tường minh tại `packages/client-runtime/src/connection/routes.ts:ROUTE_KIND_RANK`:

1. **Rank 0 — `loopback` (`127.0.0.1:3773`):** Nhanh nhất, chỉ dùng khi cùng máy. Client tuyệt đối không lưu `loopback` làm route học được từ máy remote.
2. **Rank 1 — `lan` (`apps/server/src/environment/DirectEndpoints.ts`):** Bind IPv4 mạng nội bộ. T3 Code chủ động lọc bỏ các card mạng ảo (`isVirtualInterface`), Docker/bridge cô lập (`/sys/class/net`), và dùng `closeNonPrivateNetworkConnections` để chặn kết nối lọt từ ngoài dải mạng private.
3. **Rank 2 — `tailnet` / `vpn` (`packages/tailscale/src/tailscale.ts`):** Hỗ trợ hai chế độ:
   - **`tailscale serve` HTTPS cổng 443** trỏ vào `127.0.0.1:3773`, sinh địa chỉ `https://<host>.<tailnet>.ts.net` có chứng chỉ TLS thật -> mở được ngay từ web HTTPS mà không vướng lỗi mixed content.
   - **IP Tailnet trực tiếp** (`100.x.y.z` hoặc IPv6 `fd7a:...`) cho các client native hoặc mạng nội bộ Tailscale.
4. **Rank 3 — `public`:** Reverse Proxy HTTPS do người dùng tự dựng (Nginx, Caddy, Cloudflare Zero Trust).
5. **Rank 4 — `ssh` (`packages/ssh/src/tunnel.ts`, `apps/server/src/cli/sshHelper.ts`):** Mở TCP port-forward cục bộ tới cổng remote (quét cửa sổ 200 cổng quanh 3773). Có thể tự phát hiện server đang chạy (`external`) hoặc tự tải và chạy `t3` (`managed`) — khi ngắt kết nối chỉ tắt server nếu chính launcher đã mở.
6. **Rank 5 — `relay` (T3 Connect — `ManagedEndpointRuntime.ts`):** Server chạy tiến trình con `cloudflared` mở đường hầm **outbound** bằng Post-Quantum QUIC (nếu mạng công ty chặn UDP thì tự động hạ xuống `--protocol http2` với TTL 24 giờ). Để chống SSRF, tunnel chỉ được phép trỏ vào loopback của chính `apps/server`.

### Bài Học Debug Thực Tế: Lỗi `TransportError` Ở `/.well-known/t3/environment`

Khi thử chạy server standalone cục bộ rồi dùng điện thoại (iOS/Android) quét mã QR ghép đôi, một lỗi rất phổ biến là app báo:

> `Failed to fetch` / `TransportError` không truy cập được `/.well-known/t3/environment`.

Nguyên nhân cực kỳ kinh điển nhưng dễ nhầm: lệnh khởi chạy gắn cờ `--host 127.0.0.1`. Khi bind vào loopback, server sinh luôn URL ghép đôi là `http://127.0.0.1:3774/pair#token=...`. Trên điện thoại, `127.0.0.1` chính là **bản thân chiếc điện thoại** chứ không phải máy Linux chạy server!

Cách xử lý đúng theo kiến trúc mạng của T3 Code:
- **Trong cùng Wi-Fi/LAN:** bind `--host 0.0.0.0` (hoặc IP LAN thật như `192.168.1.x`) và mở cổng tương ứng trên firewall cục bộ.
- **Ra ngoài mạng LAN (khuyên dùng cho self-host không dùng T3 Connect):** giữ server lắng nghe an toàn trên `127.0.0.1:3774`, rồi dùng `tailscale serve` (hoặc bind IP Tailnet `100.x.y.z`) để cấp đường truyền mã hóa WireGuard đầu-cuối mà không mở cổng nào ra Internet công cộng.

---

## 4. Kiến Trúc Xử Lý "Multi" Trên 5 Chiều Đồng Thời

T3 Code xử lý đồng thời 5 bài toán đa chiều khác nhau ở cả client và server:

1. **Multi-Route trên 1 Environment (`packages/client-runtime/src/connection/resolver.ts`, `supervisor.ts`):** Mỗi `ConnectionCatalogEntry` lưu 1 route chính và tập `alternateRoutes`. Khi nối qua relay, server gửi kèm `DirectEndpoints` (LAN/Tailscale HTTPS) để client tự ghép đường gần hơn (`mergeLearnedRoutes`). Luật bảo mật cứng: **cấm hạ cấp token HTTPS xuống plain HTTP (`sendsTokenInClear`)**, và khi máy thức dậy sau sleep, `EnvironmentSupervisor` kiểm tra socket cũ trước thay vì ngắt và nối lại mù quáng.
2. **Multi-Environment trên 1 Client (`registry.ts`):** Một giao diện giữ nhiều `EnvironmentSupervisor` độc lập theo từng `environmentId`. Máy hay gập màn hình (laptop) được đánh dấu `alwaysOn: false` (`apps/server/src/cloud/alwaysOn.ts`) để không làm nghẽn trạng thái kết nối của các máy chủ luôn bật.
3. **Multi-Device cùng nối 1 Environment (`ws.ts`, `EnvironmentAuth.ts`):** Web, Desktop, Mobile và CLI mở đồng thời nhiều `ShellStream` / `ThreadStream` với con trỏ replay riêng. Mỗi thiết bị có dòng phiên riêng trong `auth_sessions` gắn cặp khóa **DPoP (ES256)** — kể cả token bị lộ trên đường truyền, kẻ tấn công không có private key của thiết bị vẫn không giả mạo được request; và người dùng có thể thu hồi lẻ từng thiết bị.
4. **Multi-Server Collaboration (`apps/server/src/peer/`):** Nhiều server T3 ghép đôi với nhau qua OAuth `/mcp` (`PeerLinks.ts`), hỗ trợ ủy quyền task (`RemoteDelegation.ts`) và bàn giao nguyên một thread kèm trạng thái Git (`ThreadHandoff.ts`, `HandoffGit.ts`).
5. **Multi-Provider-Instance & Multi-Folder:** Một driver có thể chạy nhiều tài khoản độc lập qua `providerInstanceId`; một thread có thể làm việc đồng thời trên nhiều thư mục/repo (`task_folders`) với phạm vi checkpoint riêng (`checkpoint_scopes`).

---

## 5. 7 Điểm Nối Với Hệ Sinh Thái Server Của T3 Code (Bản Đồ Khi Muốn Self-Host Độc Lập)

Nếu bạn muốn kiểm toán quyền riêng tư hoặc tách một bản fork chạy độc lập 100% không liên lạc về máy chủ của `pingdotgg`, đây là trọn bộ 7 điểm chạm mạng ra ngoài trong codebase:

| Điểm nối T3 Cloud | Vị trí mã nguồn | Hành vi mặc định | Hướng xử lý khi self-host |
| :--- | :--- | :--- | :--- |
| **1. T3 Connect Relay** (`T3CODE_RELAY_URL`) | `apps/server/src/cloud/`, `relay/`, `infra/relay/` | Tạo tunnel `cloudflared`, ký chéo Ed25519 mint DPoP, giữ webhook offline | Tắt hoàn toàn nếu không cấu hình Relay; thay bằng Tailscale / SSH / Reverse Proxy |
| **2. Clerk Cloud Auth** | `cloud/publicConfig.ts`, `CliTokenManager.ts`, `packages/shared/src/connectAuth.ts` | Đăng nhập tài khoản cloud (PKCE loopback cổng `34338` hoặc Device Grant) | Không cần tới khi chỉ dùng pairing cục bộ / Tailscale |
| **3. Hosted Web App** (`app.t3.codes`) | `packages/shared/src/connectAuth.ts`, `apps/web/src/hostedPairing.ts` | Phục vụ bundle tĩnh; nhận pairing secret qua URL `#fragment` (không gửi lên origin hosted) | Tự phục vụ `apps/web` ngay từ `apps/server` qua LAN/Tailscale |
| **4. T3 Chat Plan Cap** | `infra/relay/src/t3chat/` | Giới hạn số environment theo gói tài khoản trên Relay | Tự biến mất khi không dùng `infra/relay/` |
| **5. Telemetry / Analytics** (`ingest.t3.codes`) | `apps/server/src/telemetry/AnalyticsService.ts` | Mặc định upstream bật gửi product analytics về `ingest.t3.codes` kèm PostHog key cứng | **Bắt buộc tắt mặc định (`enabledByDefault = false`)** và gỡ default host/key trong bản độc lập |
| **6. Remote Manifest & Pricing** (`raw.githubusercontent.com`) | `provider/ModelManifest.ts`, `usage/UsageService.ts`, `triage/triagePrompt.ts` | Kéo `model-manifest.json` từ `pingdotgg/t3code` và bảng giá từ `BerriAI/litellm` | Bổ sung `T3CODE_OFFLINE=1` để dùng 100% `BUNDLED_MODEL_MANIFEST` |
| **7. Install Scripts & Releases** (`t3.codes/install.sh`) | `packages/shared/src/cliRelease.ts`, `cli/install.ts`, `cloud/selfUpdate.ts`, `desktopUpdate/` | Tự kiểm tra và tải bản cập nhật từ release upstream | Trỏ sang release nội bộ hoặc tắt auto-update |

---

## 6. Kết Luận Phần 3

Kiến trúc mạng của T3 Code giải quyết khéo léo hai bài toán tưởng như mâu thuẫn: **trải nghiệm remote không cần cấu hình phức tạp** (Multi-Route 6 bậc + outbound `cloudflared`) và **nguyên tắc Zero-Trust ở biên môi trường** (DPoP ES256, `PreviewTunnel` chống SSRF, `McpGateway` giấu OAuth token, `DirectEndpoints` lọc card ảo). Khi muốn tự chủ hoàn toàn, việc nắm chắc danh sách 7 điểm chạm cloud cho phép bạn cắt sạch mọi kết nối ngoài mà vẫn giữ nguyên vẹn năng lực điều khiển qua LAN, Tailscale hoặc SSH.

Trong [Phần 4](/posts/giai-phau-kien-truc-t3-code-phan-4-18-co-che-thuc-chien-va-chong-sap-he-thong), chúng ta sẽ khám phá phần thú vị nhất mà ít tài liệu kiến trúc nào nhắc tới: **18 cơ chế thực chiến ở tầng OS, bộ nhớ, ổ đĩa, chi phí prompt-cache và crash recovery giúp T3 Code không tự sập trong quá trình chạy thực tế.**
