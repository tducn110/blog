---
title: "Giải Phẫu Kiến Trúc T3 Code (Phần 6): Bài Toán Đa Bề Mặt, UI Delivery, Android Widget Trên Máy Cũ & Thông Báo Self-Host 0 USD"
description: "Phân tích ranh giới phân phối UI giữa Web, Desktop (DesktopCustomFrontend), iOS App Store và Android APK tự build; so sánh Android Home Screen Widgets giữa apps/mobile và apps/mobile-nitro; kiểm chứng tương thích thực tế trên POCO C40 (Android 11 / kernel 4.19 / MIUI 13) và giải pháp thông báo Telegram Bot 0 USD."
publishDate: 2026-12-17T10:00:00+07:00
order: 6
category: "tech"
tags: ["Android", "Widgets", "iOS", "Mobile", "SelfHost", "TelegramBot", "T3Code"]
featured: false
recommendedFont: "sans"
lang: "vi"
---

> **CHUỖI BÀI NGHIÊN CỨU: GIẢI PHẪU KIẾN TRÚC T3 CODE (6 PHẦN)**  
> - [Phần 1: 4 Tầng Triển Khai, 7 Lớp Phần Mềm & Đồ Thị Phụ Thuộc Effect-TS](/posts/giai-phau-kien-truc-t3-code-phan-1-4-tang-7-lop-va-effect-ts)
> - [Phần 2: Vì Sao Chọn SQLite WAL, Máy Trạng Thái Thuần CQRS & Outbox 4 Làn Chống Sập](/posts/giai-phau-kien-truc-t3-code-phan-2-sqlite-wal-cqrs-va-outbox-4-lan)
> - [Phần 3: Kiến Trúc Mạng, 5 Cơ Chế Proxy, Tailscale/Cloudflared & Zero-Trust DPoP](/posts/giai-phau-kien-truc-t3-code-phan-3-mang-proxy-tailscale-va-t3-connect-relay)
> - [Phần 4: 18 Cơ Chế Thực Chiến Ít Ai Biết — Từ agentScope Cgroup, SpawnWorker Đến Btrfs NOCOW](/posts/giai-phau-kien-truc-t3-code-phan-4-18-co-che-thuc-chien-va-chong-sap-he-thong)
> - [Phần 5: Kiểm Toán 2.048 Open Issues, Vá 4 Cụm Lỗi P0/P1 & Tách Bản Chạy Độc Lập Không Cloud](/posts/giai-phau-kien-truc-t3-code-phan-5-kiem-toan-2048-issues-va-tu-build-ban-doc-lap)
> - **Phần 6 (Đang đọc):** Bài Toán Đa Bề Mặt, UI Delivery, Android Widget Trên Máy Cũ & Thông Báo Self-Host 0 USD

---

## 1. Câu Hỏi Thực Tế: Nếu Tôi Tự Sửa Giao Diện Trên Bản Fork, Điện Thoại Nối Qua LAN Có Thấy Giao Diện Mới Không?

Đây là câu hỏi khiến rất nhiều người lần đầu self-host nhầm lẫn giữa **Server-Served Web UI** và **Compiled Native Mobile App**. Câu trả lời phụ thuộc hoàn toàn vào việc bạn đang mở bề mặt nào:

| Bề mặt Client | Nguồn tải giao diện (UI Bundle) | Sửa UI trong fork có hiện không? | Ghi chú kỹ thuật trong mã nguồn |
| :--- | :--- | :--- | :--- |
| **Web cục bộ (trình duyệt trên PC / iPhone / Android)** | Phục vụ trực tiếp từ `apps/server` (build của `apps/web`) qua LAN hoặc Tailscale | **Có — 100% thấy ngay** | Trình duyệt tải chính HTML/CSS/JS từ server của bạn; có thể thêm ra màn hình chính (PWA) |
| **Hosted Web (`app.t3.codes`)** | Phục vụ từ hạ tầng tĩnh của `pingdotgg`, chỉ mở WebSocket vào server bạn | **Không** | Chỉ tải giao diện chuẩn của upstream; chỉ dùng server của bạn làm backend dữ liệu |
| **Desktop Electron (`apps/desktop`)** | Mặc định dùng bundle đóng gói sẵn, **nhưng có cổng nạp UI ngoài** | **Có** | Hỗ trợ chuyển sang proxy URL hoặc thư mục `assetDirectory` qua `apps/desktop/src/app/DesktopCustomFrontend.ts:DesktopCustomFrontend` |
| **iOS App Store (`.ipa` cài sẵn)** | Mã React Native / Swift biên dịch cứng trong gói cài đặt của Apple | **Không** | App iOS chỉ gọi HTTP/WS/RPC tới server, không bao giờ tải giao diện từ server. Muốn đổi UI phải tự build `.ipa` |
| **Android APK tự build (`apps/mobile` / `apps/mobile-nitro`)** | Tự biên dịch trên máy Linux bằng Android SDK/Gradle rồi sideload `.apk` | **Có — 100% toàn quyền** | Tốn **0 USD**, không cần máy macOS, không cần duyệt kho ứng dụng |

### Rào Cản Thật Sự Trên iOS: 99 USD/Năm, macOS & APNs

Nếu bạn chỉ dùng máy Linux và muốn có một app iOS tự sửa giao diện + nhận thông báo đẩy khi đóng app, bạn sẽ đụng cùng lúc ba bức tường hệ sinh thái Apple:

1. **Bắt buộc có macOS + Xcode** để biên dịch và ký số `.ipa` (không thể build bản iOS native trực tiếp từ Linux).
2. **Phí Apple Developer 99 USD/năm:** Nếu dùng tài khoản Apple miễn phí (Personal Team), app sideload chỉ sống 7 ngày và bị khóa sạch các quyền nâng cao như **App Groups**, **Widgets**, **Sharing Extension** (chính `apps/mobile/app.config.ts` dòng 215 đã phải ghi chú `enabled: !isIosPersonalTeamBuild`) và **Push Notifications (APNs)**.
3. **Thông báo đẩy trên app App Store gốc đi qua T3 Connect Relay:** Chứng chỉ đẩy APNs gắn chặt với Bundle ID của `pingdotgg`, nên nếu dùng app tải từ App Store mà không đăng nhập T3 Connect, server tự host của bạn không thể tự gửi APNs trực tiếp tới app đó.

---

## 2. Chuyển Hướng Sang Android: So Sánh 2 Bản Mobile & Hệ Thống Home Screen Widgets

Ngược hẳn với iOS, Android cho phép bạn tự biên dịch `.apk` trực tiếp trên máy Linux với chi phí **0 USD**. Đặc biệt, trong repo T3 Code hiện tồn tại song song **hai ứng dụng Android** với năng lực Widget chênh lệch nhau rất lớn:

| Tiêu chí | `apps/mobile` (React Native / Expo — bản Play Store) | `apps/mobile-nitro` (Native Nitro UI) |
| :--- | :--- | :--- |
| **`minSdk`** | `24` (Android 7.0 — `apps/mobile/app.config.ts:460`) | `26` (Android 8.0 — `apps/mobile-nitro/android/app/build.gradle.kts:18`) |
| **Widget 1: Subscription Usage** (quota Codex/Claude) | **Có** (`expo-widgets`, `SubscriptionUsage.android.tsx`) | **Có** (Native Kotlin `SubscriptionUsageWidgetProvider.kt`) |
| **Widget 2: Agent Activity** (agent đang chạy / chờ duyệt) | **Không** (`android: null` ở `app.config.ts:198`; `publishAgentActivityWidget.ts` rỗng) | **Có** (Native Kotlin `AgentActivityWidgetProvider.kt`) |
| **Widget 3: Home Widget** (widget động do agent tạo, có nút tương tác) | **Không** | **Có** (Native Kotlin `HomeWidgetProvider.kt` + `HomeWidgetEditReceiver.kt`) |
| **Phụ thuộc Firebase (`google-services.json`)** | `t3-agent-notifications` kế thừa `ExpoFirebaseMessagingService` | File `google-services.json` là **tùy chọn** (`build.gradle.kts:8-10`); không có thì chỉ tắt FCM push |
| **Native ABI cho Terminal** | Đủ 4 ABI (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`) | Dùng chung cùng `jniLibs` (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`) |

### Điểm Đáng Giá Nhất Của `apps/mobile-nitro` Cho Người Tự Host: Widget Không Cần Cloud Hay Firebase

Đọc trực tiếp mã nguồn tại `apps/mobile-nitro/Modules/T3Platform/android/src/main/java/com/margelo/nitro/app/t3platform/T3AndroidOSIntegrations.kt` cho thấy cơ chế cập nhật cả 3 Home Screen Widgets hoạt động hoàn toàn nội bộ trên máy:

```mermaid
flowchart LR
    SRV["apps/server Standalone (LAN / Tailscale)"] -->|"WebSocket Sync"| APP["apps/mobile-nitro (client-runtime)"]
    APP -->|"setWidgetSnapshot(kind, json, deadlines)"| PREFS[("SharedPreferences 't3-widgets'")]
    PREFS -->|"ACTION_APPWIDGET_UPDATE"| PROV["AppWidgetProvider (Home / AgentActivity / SubscriptionUsage)"]
    PROV -->|"RemoteViews"| SCREEN["Android Home Screen"]
    APP -->|"scheduleExpiries"| ALARM["AlarmManager (T3WidgetExpiryReceiver)"]
    ALARM -. "Het han -> Ve lai 'Out of date'" .-> PROV
```

- **Ưu điểm:** Chỉ cần điện thoại nối vào server standalone qua LAN hoặc Tailscale, cả 3 widget tự động cập nhật ngay lập tức mà **không cần T3 Connect, không cần Clerk, không cần Firebase**.
- **Giới hạn cần biết:** Khi app bị hệ điều hành đóng hẳn dưới nền (đứt WebSocket), widget không tự mở kết nối để poll server; đến hạn `expiresAt`, `AlarmManager` (`T3WidgetExpiryReceiver.kt`) chỉ kích hoạt vẽ lại trạng thái `Out of date` để tránh hiển thị số liệu cũ gây hiểu nhầm.

---

## 3. Case Study Phần Cứng Thực Tế: POCO C40 (Android 11 / Kernel 4.19 / MIUI 13)

Để kiểm chứng khả năng tận dụng một chiếc điện thoại Android giá rẻ cũ làm màn hình phụ hiển thị Widget và điều khiển agent, ta đối chiếu thẳng cấu hình **POCO C40** (codename `frost`) với mọi ngưỡng `Build.VERSION.SDK_INT` trong codebase T3 Code:

- **Thông số phần cứng & OS:** Android 11 (**API 30**), MIUI 13 for POCO, chip **JLQ JR510 64-bit (`arm64-v8a`)**, RAM 3GB hoặc 4GB, Linux Kernel **4.19**.
- **Kết quả kiểm tra tương thích:**
  - **Cài đặt & chạy 3 Widget:** API 30 vượt `minSdk 26` của `apps/mobile-nitro` và khớp chuẩn `arm64-v8a` -> **chạy đầy đủ cả 3 native widgets**.
  - **Khác biệt theo ngưỡng `SDK_INT` đã xác minh trong mã nguồn:**
    - `API 26–30` (Android 8–11, gồm POCO C40): Chạy trọn vẹn app + 3 widget; màu nền widget tự động lùi về `setBackgroundColor` thay vì `setBackgroundTintList` bo nền của Android 12+ (`HomeWidgetProvider.kt:78-86`, `AgentActivityWidgetProvider.kt:46-59`).
    - `API 31+` (Android 12+): Bật màu động Material You (`HybridT3Platform.kt:448`).
    - `API 36+` (Android 16): Bật **Live Updates** — thẻ trạng thái ongoing nổi kiểu Live Activity (`T3AgentNotifications.kt:107`, `T3AgentNotificationsModule.kt:39`).

### Vì Sao POCO C40 Không Thể Cập Nhật Lên Android 16 (Và Vì Sao Không Cần Cố)?

1. **Chính hãng đã EOL:** Xiaomi đã ngừng hỗ trợ POCO C40; bản ổn định cuối cùng dừng ở **Android 11 / MIUI 13** (mã build `V13.0.x.RGFMIXM`, ký tự `R` = Android 11).
2. **Rào cản Kernel 4.19 & chip JLQ JR510:** Android 16 AOSP đã loại bỏ hỗ trợ Linux Kernel 4.19 và 5.4 (yêu cầu GKI 5.10/5.15+ với các tính năng `eBPF`/`BTF` và VINTF mới). Cộng đồng mod cho chip hiếm JLQ JR510 chủ yếu chỉ thử Project Treble GSI tới tầm Android 13–14 (dễ lỗi camera/cảm biến và dễ brick nếu xóa nhầm phân vùng). Ép flash Android 16 lên nền vendor Android 11 + kernel 4.19 là bất khả thi để sử dụng hằng ngày.
3. **Không cần Android 16 cho bài toán self-host:** Cả 3 Home Screen Widgets vốn chỉ cần Android 8 (`minSdk 26`). Còn trên **MIUI 13**, điểm mấu chốt lại nằm ở việc tắt cơ chế giết app nền: bắt buộc vào Cài đặt ứng dụng của POCO C40 bật **Tự khởi chạy (Autostart)** và chỉnh **Tiết kiệm pin -> Không hạn chế (No restrictions)** để MIUI không cắt WebSocket ngay khi bạn thoát ra màn hình chính. Với máy RAM 3–4GB, bản native `apps/mobile-nitro` cũng nhẹ và ít bị đẩy khỏi RAM hơn hẳn bản React Native `apps/mobile`.

---

## 4. Kiến Trúc Thông Báo & Điều Khiển Self-Host 0 USD Hoàn Chỉnh

Ghép toàn bộ phân tích từ Phần 1 đến Phần 6, một lập trình viên cá nhân dùng Linux + iPhone (không trả 99 USD/năm, không có macOS) + một máy Android phụ (như POCO C40) có thể dựng trọn bộ hệ sinh thái điều khiển coding agent **0 USD, 0 phụ thuộc T3 Cloud**:

```mermaid
flowchart TD
    SRV["apps/server Standalone (Linux + SQLite WAL + T3CODE_OFFLINE=1)"]
    TS["Tailscale Serve HTTPS / Tailnet (WireGuard E2E)"]
    TG["Telegram Bot Bridge (Phat su kien tu EventSinkV2)"]

    IPHONE["iPhone: Web / PWA (full UI tu sua) + App Telegram (Push 24/7)"]
    ANDROID["Android (POCO C40): APK tu build apps/mobile-nitro (full UI + 3 Home Screen Widgets)"]
    PC["Linux / Laptop: CLI (t3 / agent-cli) + Web UI"]

    SRV --> TS
    SRV -->|"Waiting approval / Turn completed / Error"| TG
    TS --> IPHONE
    TS --> ANDROID
    SRV --> PC
    TG -->|"Push tuc thi khi tat app (0 USD)"| IPHONE
    TG -->|"Push tuc thi khi tat app (0 USD)"| ANDROID
```

Ba mảnh ghép bù trừ hoàn hảo cho nhau:

1. **Đường truyền ra ngoài LAN miễn phí & bảo mật:** Tailscale Serve (hoặc IP Tailnet) mã hóa WireGuard đầu-cuối, không cần mở port router và không qua T3 Connect Relay.
2. **Kênh thông báo 24/7 không phụ thuộc APNs/FCM:** Một cầu nối **Telegram Bot** gắn thẳng vào luồng sự kiện `EventSinkV2` trên server standalone. Bất cứ khi nào coding agent hoàn thành turn, gặp lỗi hay dừng chờ duyệt lệnh (`waiting_for_approval` / `waiting_for_input`), server đẩy tin nhắn tức thì tới Telegram trên cả iPhone lẫn Android mà không tốn một đồng phí nền tảng nào.
3. **Màn hình tương tác & Widget tùy biến 100%:** Trên iPhone dùng trực tiếp Web/PWA phục vụ từ `apps/server` để hưởng trọn giao diện tự sửa; trên Android (kể cả máy cũ Android 11) tự build `.apk` từ `apps/mobile-nitro` để có app native + 3 Home Screen Widgets (và nếu muốn thêm thanh trạng thái ghim liên tục trên Android 8–15, chỉ cần gắn một **Android Foreground Service + Ongoing Notification** chuẩn của API 26+, vừa hiển thị tiến độ ngay trên thanh thông báo vừa chống MIUI 13 giết kết nối nền).

---

## Lời Kết Cho Toàn Bộ Chuỗi 6 Phần

Đi qua 6 phần từ tổng quan 4 tầng / 7 lớp, xuống tới 67 bảng SQLite và 4 làn outbox, ra tới 5 lớp proxy và 6 bậc định tuyến mạng, đào sâu 18 cơ chế thực chiến ở tầng OS, kiểm toán 2.048 upstream issues và khép lại bằng bài toán đa bề mặt Mobile/Widget 0 USD — ta có một bức tranh hoàn chỉnh về cách một hệ thống điều phối coding agent hiện đại được xây dựng và cách làm chủ hoàn toàn nó trên hạ tầng cá nhân của riêng mình.
