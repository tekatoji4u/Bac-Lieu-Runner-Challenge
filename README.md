# BL Run · Bạc Liêu Runner Challenge

Web app tổ chức giải chạy bộ cơ quan. Runner tự tạo tài khoản, chọn phòng ban và mức đăng ký km, rồi bấm **Kết nối với Strava**. Từ đó mọi buổi chạy trên Strava tự động về app qua webhook, được kiểm tra theo luật của chương trình, cộng vào bảng xếp hạng, và tự tạo giấy chứng nhận khi runner đạt mục tiêu.

## Tính năng

**Người dùng**
- Đăng ký bằng tên đăng nhập và mật khẩu, chọn phòng ban và mức đăng ký km.
- Kết nối Strava một lần (OAuth), đồng bộ tự động qua webhook, có nút Đồng bộ lại.
- Bảng xếp hạng: top phòng ban, chạy nhiều nhất, pace nhanh nhất, về đích sớm nhất.
- Trang thống kê toàn bộ thành viên, lọc theo phòng ban.
- Trang cá nhân: tiến độ, số buổi, pace, lịch sử hoạt động kèm lý do nếu bị loại.
- Giấy chứng nhận tự động khi đạt mục tiêu: tải ảnh PNG, chia sẻ trên iPhone, in hoặc lưu PDF.
- PWA: trên iPhone mở bằng Safari, bấm Chia sẻ, chọn **Thêm vào MH chính** để có icon BL Run.

**Quản trị** (`/admin`)
- Cấu hình chương trình: tên, thời gian, các mức đăng ký, mở/đóng đăng ký.
- Luật hợp lệ: km tối thiểu mỗi buổi, khoảng pace cho phép, có nhận hoạt động nhập tay không, km tối thiểu để vào BXH pace.
- Mẫu giấy chứng nhận: tên cơ quan, tiêu đề, nội dung, địa danh, chức danh và người ký.
- Phòng ban: thêm hàng loạt, đổi tên, sắp xếp, xoá.
- Thành viên: sửa thông tin, đổi phòng, đổi mục tiêu, cấp quyền quản trị, khoá, đặt lại mật khẩu, xoá.
- Duyệt hoạt động: xem hoạt động bị loại hoặc bị Strava gắn cờ, Duyệt hoặc Loại kèm ghi chú.
- Xuất báo cáo Excel (thành viên, phòng ban, toàn bộ hoạt động).

## Công nghệ

Next.js 15 (App Router) · Supabase Postgres · Vercel. Đăng nhập tự quản lý (bcrypt + cookie JWT). Mọi truy cập database chạy trên server bằng service role key; RLS bật và không có policy nên khoá public không đọc được dữ liệu.

## Cài đặt

### 1. Supabase
Tạo project, chạy `supabase/migrations/0001_init.sql` trong SQL Editor. Lấy **Project URL** và **service_role key** ở Project Settings > API.

### 2. Strava API app
1. Vào https://www.strava.com/settings/api và tạo ứng dụng.
2. **Authorization Callback Domain**: tên miền app, ví dụ `bl-run.vercel.app` (không có https://).
3. Ghi lại **Client ID** và **Client Secret**.
4. App mới chỉ cho phép 1 vận động viên kết nối. Với khoảng 100 người, gửi form nâng hạn mức ("Strava Developer Program") trong trang API settings. Thường mất vài ngày.

### 3. Vercel
Import repo, thêm biến môi trường như trong `.env.example`:

| Biến | Giá trị |
|---|---|
| `SUPABASE_URL` | Project URL của Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (bí mật) |
| `SESSION_SECRET` | chuỗi ngẫu nhiên ≥ 32 ký tự (`openssl rand -hex 32`) |
| `APP_URL` | địa chỉ app, ví dụ `https://bl-run.vercel.app` |
| `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET` | từ bước 2 |
| `STRAVA_VERIFY_TOKEN` | chuỗi tự đặt bất kỳ |
| `ADMIN_USERNAMES` | tên đăng nhập sẽ là quản trị viên, ví dụ `admin` |

### 4. Sau khi deploy
1. Đăng ký tài khoản với tên đăng nhập nằm trong `ADMIN_USERNAMES` để có quyền quản trị. Khi chưa có phòng ban nào, form đăng ký bỏ qua ô chọn phòng.
2. Vào **Quản trị**: nhập phòng ban, thời gian, mức đăng ký, luật và mẫu chứng nhận.
3. Bấm **Đăng ký lại webhook** để Strava bắt đầu đẩy hoạt động mới về app.

## Chạy local

```bash
cp .env.example .env.local   # điền giá trị
npm install
npm run dev
```

## Cách tính

- Chỉ tính Run, Trail Run, Virtual Run có ngày (giờ địa phương) nằm trong thời gian chương trình.
- Bị loại nếu: ngắn hơn km tối thiểu, pace ngoài khoảng cho phép, nhập tay (khi không cho phép). Quyết định Duyệt/Loại của BTC luôn được ưu tiên.
- Đổi luật thì toàn bộ hoạt động được tính lại ngay.
- **Về đích**: thời điểm buổi chạy làm tổng km hợp lệ đạt mức đăng ký.
- **Pace TB**: tổng thời gian di chuyển / tổng km hợp lệ, chỉ xếp hạng ai đã chạy đủ số km tối thiểu.
- **Phòng ban**: xếp theo tổng km, kèm trung bình km/người và số người về đích.
