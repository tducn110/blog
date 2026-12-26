---
title: "NCKH Daily Log — 26/12/2026 (daily.md)"
description: "Nhật ký nghiên cứu ngày 26/12/2026: cấu hình VS Code cho Markdown/CSV/Foam, cài và sửa lỗi gitnexus 1.7.0-rc.1 + repomix, gắn MCP cho Codex/Antigravity, kiểm tra UI và bổ sung bản đọc task2612."
publishDate: 2026-12-26
category: "nckh"
tags: ["NCKH", "DailyLog", "GitNexus", "VSCode", "Tooling", "ResearchNotes"]
recommendedFont: "sans"
lang: "vi"
---

> File ghi chú cá nhân đồng bộ từ `daily.md` trong repo `nckh` (đã nằm trong `.gitignore` của repo nghiên cứu). Bản ngày `25/12/2026` đã chuyển sang [NCKH Daily Log — 25/12/2026 (ytd.md)](/posts/nckh-ytd-2026-12-25).

## 1. Cấu hình VS Code (`1.151.0`) cho Markdown, CSV và Knowledge Graph

- Cập nhật `~/.config/Code/User/settings.json` (giữ nguyên `chat.tools.terminal.autoApprove`):
  - `workbench.editorAssociations["*.md"] = "vscode.markdown.preview.editor"` và `markdown.preview.doubleClickToSwitchToEditor = true` để bấm `.md` mở thẳng Markdown Preview, double-click trong preview chuyển sang source editor tại đúng dòng (Explorer của VS Code chỉ dùng double-click để giữ tab, không tách single-click preview / double-click sửa).
  - Cài `grapecity.gc-excelviewer@4.2.67` và thêm `workbench.editorAssociations["*.csv"] = "gc-excelviewer-csv-editor"` để mở `notes/evidence.csv` (50 dòng gồm header, 10 cột, dấu `,`, UTF-8) dạng bảng có sort/filter. Ghi nhận: extension này đã có thông báo ngừng bảo trì tích cực.
  - Cài `foam.foam-vscode@0.53.0` và bật `foam.graph.navigateToPreview = true` để click node trên `Foam: Show Graph` mở thẳng preview. Đã kiểm log: `searKing.preview-vscode@2.5.1`, `GrapeCity.gc-excelviewer@4.2.67`, `foam.foam-vscode@0.53.0` đều kích hoạt không lỗi; Foam nạp xong workspace `nckh` trong `288 ms` (`18 notes`, `2 attachments`, `Graph loaded in 7ms`, `Tags loaded in 0ms` vì repo chưa gắn `#tag` / YAML `tags:`).

## 2. Cài đặt và xử lý lỗi `gitnexus` + `repomix`

- Cài vào `~/.local` (trực tiếp trong `PATH`, tránh bị `vite-plus` giấu bin global): `/home/pro/.local/bin/repomix` (`1.19.0`) và `/home/pro/.local/bin/gitnexus` (`1.7.0-rc.1`).
- Xác định nguyên nhân gốc lỗi `HTTP 404` của extension `fts` trên `gitnexus@1.6.12`: từ `2026-12-19`, `extension.ladybugdb.com` chỉ còn lưu `v0.20.0`–`v0.24.0` (đã gỡ `v0.18.x`), nên `@ladybugdb/core@0.18.3` gọi URL `v0.18.1` bị `404`.
- Nâng `gitnexus` lên `1.7.0-rc.1` (`@ladybugdb/core@0.22.0`), cài thành công `fts/libfts.lbug_extension` (`2.3 MB`) và `vector/libvector.lbug_extension` (`1.1 MB`) vào `~/.lbdb/extension/0.22.0/linux_amd64/`, xóa thư mục trống cũ `~/.lbdb/extension/0.18.1/`.
- Chạy `gitnexus embeddings install` (CPU mode): cài `@huggingface/transformers@^4.1.0` và `onnxruntime-node@^1.24.0` vào `~/.gitnexus/embedding-runtime` (`43 packages`).
- Xác minh `vendor/leiden` chỉ gồm JS thuần (`index.cjs`, `utils.cjs`); 11 grammar `tree-sitter-*` trong `node_modules` (`tree-sitter-c-sharp` dạng ESM) và 7 grammar trong `vendor/` đều load OK.
- Kiểm chứng thực chạy:
  - `repomix` đóng gói repo tạm 3 file -> `repomix-out.xml` (`529 tokens`, `2,288 bytes`, security check OK).
  - `gitnexus doctor` xanh toàn bộ (`Graph store`, `Full-text search`, `VECTOR extension`, `local embeddings supported`).
  - `gitnexus analyze --embeddings` trên repo tạm: `50.3s` (gồm tải model lần đầu), `12 nodes | 21 edges | 2 clusters | 1 flows`, `embeddings: 5`, `Search indexes ready`, `Indexing completed embeddings`.
  - `gitnexus serve` (`GET /api/repos` HTTP `200`, `POST /api/mcp` Streamable HTTP JSON-RPC hợp lệ) và stdio MCP (`initialize` trả `serverInfo: gitnexus 1.7.0-rc.1`). Đã xóa sạch repo tạm và registry.

## 3. Gắn MCP `gitnexus` cho Codex và Antigravity

- Chạy `gitnexus setup --coding-agent codex,antigravity` (có backup config cũ):
  - **Codex**: thêm `[mcp_servers.gitnexus]` trong `~/.codex/config.toml`, tạo `~/.codex/hooks.json` (`PreToolUse`, `PostToolUse`), cài 12 skill ở `~/.agents/skills/`.
  - **Antigravity**: phát hiện `gitnexus setup` ghi vào đường dẫn cũ `~/.gemini/antigravity/mcp_config.json`; đã thêm `gitnexus` vào đúng đường dẫn global `~/.gemini/config/mcp_config.json` và validate JSON hợp lệ.
  - Giữ nguyên chưa chép 12 skill từ `~/.gemini/antigravity/skills/` sang `~/.gemini/config/skills/`, và chưa chép hook `AfterTool` (format Gemini CLI) từ `~/.gemini/settings.json` sang `~/.gemini/config/hooks.json` (khác schema).

## 4. Kiểm tra trực quan UI

- **GitNexus Web UI**: chụp và xem trực quan bằng headless Chrome `158` + Puppeteer tại `http://127.0.0.1:4747/` (`gitnexus-home.png`, `gitnexus-graph.png`, `gitnexus-canvas.png`). Tự kết nối server, mở đúng canvas đồ thị (`13 nodes | 24 edges`, cây `src/`, `Force Graph` / `Sequential Layout` / `Radial Layout`, `Query`, `Ready`), không có JS `pageerror`, chỉ `404 /favicon.ico`.
- **VS Code desktop**: chưa chụp trực quan được từ CLI (host chạy Ubuntu GNOME Wayland, `grim` báo `compositor doesn't support wlr-screencopy-unstable-v1`, không có `xvfb`).

## 5. Việc cần làm tiếp theo

1. Mở kiểm tra thực tế trên cửa sổ VS Code: `.md` mở thẳng preview + double-click trong preview sang editor, `notes/evidence.csv` hiển thị dạng bảng, và `Foam: Show Graph`.
2. Gõ `/mcp` trong Antigravity CLI và mở phiên Codex mới để xác nhận runtime nạp MCP `gitnexus`.
3. Khi `npm view gitnexus version` đạt bản stable `>= 1.7.0`, cập nhật bằng `npm install -g --prefix ~/.local gitnexus@latest` (không dùng `sudo`).
4. Quyết định có chép 12 skill `gitnexus-*` sang `~/.gemini/config/skills/` hay đổi `foam.completion.linkFormat` sang `link` (và gắn `#tag` / YAML `tags:` nếu muốn dùng `Tag Explorer`).
5. Tiếp tục các mục nghiên cứu tồn đọng từ [ytd.md](/posts/nckh-ytd-2026-12-25): chốt 1 hướng chính trước `D5` (`G1` vs `G6`/`G7`), phân công `second reader` trên `.tmb/DELEGATES.md`, đọc 4 PDF phản chứng nếu chọn `G6`/`G7`, và đồng bộ local với repo GitHub `tducn110/nckh` (thư mục `.git/` hiện rỗng).

## 6. Đọc tiếp nghiên cứu ngày 26/12/2026

- Bản bổ sung `tasks/task2612/README.md` nối tiếp `tasks/task2512/README.md`. Giữ nguyên bản đọc hôm qua và các highlight. Bản ghi 17 mục (`tasks/task2612/thao-luan.md`) tách khỏi review năm hướng (`tasks/task2612/review.md`).
- `tasks/task2612/evidence.csv` có 25 dòng từ 24 công trình, kiểm từng phần. `tasks/task2612/search.md` ghi truy vấn arXiv, truy vết nguồn và giới hạn Scholar/OpenReview.
- `tasks/task2612/check.py` xác nhận 12/24 nhóm VIBES có tie, 2/4 nhóm k-NN. Đã kiểm các phản ví dụ nhỏ. Chưa có `runs.csv` hay `X1_X2.html` trong repo để kiểm 225 dòng. `XG01` giữ ở dạng điều kiện, `XG02–03` dùng để giải thích. Chưa qua `D4.5`, chưa chạy model mới.
