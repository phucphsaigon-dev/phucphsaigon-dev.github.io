# Hướng dẫn đăng bài bằng Decap CMS

## 1. Chuẩn bị đăng nhập GitHub (làm 1 lần)

### Bước 1: Tạo GitHub OAuth App

Vào https://github.com/settings/applications/new:

| Trường | Giá trị |
|---|---|
| Application name | `Blog CMS` |
| Homepage URL | `https://phucphsaigon-dev.github.io` |
| Authorization callback URL | `https://blog-cms-auth.phucph-saigon.workers.dev/callback` |

Bấm **Register application**. Lưu **Client ID**. Bấm **Generate a new client secret** và lưu **Client Secret**.

### Bước 2: Deploy OAuth proxy (Cloudflare Worker)

Mở terminal tại thư mục blog:

```bash
npx wrangler login
npx wrangler secret put GITHUB_OAUTH_ID -c oauth-proxy/wrangler.jsonc
npx wrangler secret put GITHUB_OAUTH_SECRET -c oauth-proxy/wrangler.jsonc
npx wrangler deploy -c oauth-proxy/wrangler.jsonc
```

Dán Client ID và Client Secret khi được hỏi. Sau khi deploy, mở:

`https://blog-cms-auth.phucph-saigon.workers.dev/`

Nếu thấy `Decap OAuth proxy is running.` là đúng.

### Bước 3: Đăng nhập CMS

1. Mở https://phucphsaigon-dev.github.io/admin/
2. Bấm **Login with GitHub**.
3. Chọn tài khoản GitHub và bấm **Authorize**.
4. Nếu thành công, bạn vào được danh sách bài viết.

> Chỉ tài khoản GitHub có quyền ghi vào repo `phucphsaigon-dev/phucphsaigon-dev.github.io` mới đăng bài được.

## 2. Đăng bài mới

1. Trong `/admin/`, chọn **Bài viết** → **New Bài viết**.
2. Nhập **Tiêu đề**, **Mô tả ngắn**, **Ngày đăng**, chọn **Thẻ**, viết **Nội dung**.
3. Bấm **Save**. Bài sẽ ở trạng thái **Draft**.
4. Khi sẵn sàng, chuyển trạng thái sang **Ready** rồi bấm **Publish**.
5. Decap tạo/merge pull request vào nhánh `main`; GitHub Actions tự build và đăng lên https://phucphsaigon-dev.github.io/.

## 3. Xử lý lỗi thường gặp

- **Không hiện popup đăng nhập:** cho phép popup cho trang blog.
- **No Auth Provider Found / trang trắng:** kiểm tra `base_url` trong `public/admin/config.yml` khớp URL Worker, và đã đặt đủ 2 secret.
- **Repository not found:** kiểm tra `repo` và `branch` trong `public/admin/config.yml`.
- **Không thấy bài sau khi Publish:** vào repo → **Actions**, xem workflow **Deploy to GitHub Pages** có chạy xong không.
