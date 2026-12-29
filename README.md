# phucphsaigon-dev.github.io

Blog cá nhân kỹ thuật, dựng bằng Astro và deploy lên GitHub Pages.

## Chạy local

```bash
npm install
npm run dev
```

Mở `http://127.0.0.1:4321/`.

## Đăng bài bằng giao diện (Decap CMS)

Trang quản trị: `https://phucphsaigon-dev.github.io/admin/`

- Đăng nhập bằng tài khoản GitHub có quyền ghi vào repo.
- Cần deploy OAuth proxy một lần: xem [`HUONG_DAN_DANG_BAI.md`](./HUONG_DAN_DANG_BAI.md).
- Có quy trình Draft → In review → Ready trước khi publish.

## Viết bài mới

Tạo file Markdown trong `src/content/posts/`, ví dụ `ten-bai-viet.md`:

```md
---
title: "Tiêu đề"
description: "Mô tả ngắn"
pubDate: 2026-12-29
tags: ["astro", "github-pages"]
---

Nội dung bài viết...
```

## Đưa lên GitHub Pages

1. Tạo repo mới trên GitHub với tên **`phucphsaigon-dev.github.io`** (public).
2. Push code lên nhánh `main`.
3. Vào repo → **Settings → Pages** → **Build and deployment** → **Source** chọn **GitHub Actions**.
4. Chờ workflow **Deploy to GitHub Pages** chạy xong.
5. Mở `https://phucphsaigon-dev.github.io/`.

## Build

```bash
npm run build
```

Kết quả nằm trong `dist/`.
