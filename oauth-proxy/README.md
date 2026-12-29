# OAuth proxy cho Decap CMS

Worker này xử lý đăng nhập GitHub cho trang `/admin/` của blog (GitHub Pages không có sẵn OAuth server).

## 1. Tạo GitHub OAuth App

Vào https://github.com/settings/applications/new:

- **Application name:** `Blog CMS`
- **Homepage URL:** `https://phucphsaigon-dev.github.io`
- **Authorization callback URL:** `https://blog-cms-auth.phucph-saigon.workers.dev/callback`
- Bấm **Register application**.
- Lưu **Client ID** và tạo **Client Secret**.

## 2. Đặt secret và deploy Worker

Trong thư mục gốc blog:

```bash
npx wrangler login
npx wrangler secret put GITHUB_OAUTH_ID -c oauth-proxy/wrangler.jsonc
npx wrangler secret put GITHUB_OAUTH_SECRET -c oauth-proxy/wrangler.jsonc
npx wrangler deploy -c oauth-proxy/wrangler.jsonc
```

Kiểm tra: mở https://blog-cms-auth.phucph-saigon.workers.dev/ phải thấy `Decap OAuth proxy is running.`

Nếu URL Worker khác, sửa `base_url` trong `public/admin/config.yml` và callback URL trong GitHub OAuth App cho khớp.

## 3. Đăng nhập

Mở https://phucphsaigon-dev.github.io/admin/ → **Login with GitHub** → cấp quyền.

Chỉ tài khoản GitHub có quyền ghi vào repo mới đăng bài được.
