# BL Run · Bạc Liêu Runner Challenge

Web app tổ chức giải chạy bộ cơ quan. Runner tự tạo tài khoản, chọn phòng ban và mức đăng ký km. Sau mỗi buổi chạy, runner bấm **Nộp kết quả**: nhập km, thời gian, link hoạt động và ảnh chụp màn hình từ bất kỳ app nào (Strava, Garmin, Apple Watch...). Bài nộp được kiểm tra theo luật, BTC xem ảnh và duyệt hoặc loại, kết quả cộng vào bảng xếp hạng và tự tạo giấy chứng nhận khi đạt mục tiêu.

Kết nối Strava API tự động là **tùy chọn**: chỉ bật khi cấu hình `STRAVA_CLIENT_ID` (xem phần Strava bên dưới).

## Tính năng

**Người dùng**
- Đăng ký bằng tên đăng nhập và mật khẩu, chọn phòng ban và mức đăng ký km.
- Nộp kết quả từng buổi: ngày giờ, km, thời gian, link (không bắt buộc), ảnh chụp (tự nén trên điện thoại). Mỗi link chỉ nộp được một lần. Runner xoá được bài chưa được BTC xử lý.
- (Tùy chọn) Kết nối Strava một lần (OAuth), đồng bộ tự động qua webhook.
- Bảng xếp hạng: top phòng ban, chạy nhiều nhất, pace nhanh nhất, về đích sớm nhất.
- Trang thống kê toàn bộ thành viên, lọc theo phòng ban.
- Trang cá nhân: tiến độ, số buổi, pace, lịch sử hoạt động kèm lý do nếu bị loại.
- Giấy chứng nhận tự động khi đạt mục tiêu: tải ảnh PNG, chia sẻ trên iPhone, in hoặc lưu PDF.
- PWA: trên iPhone mở bằng Safari, bấm Chia sẻ, chọn **Thêm vào MH chính** để có icon BL Run.

**Quản trị** (`/admin`)
- Cấu hình chương trình: tên, thời gian, các mức đăng ký, mở/đóng đăng ký.
- Luật hợp lệ: km tối thiểu mỗi buổi, khoảng pace cho phép, km tối thiểu để vào BXH pace, bài tự nộp tính ngay hay chờ BTC duyệt.
- Mẫu giấy chứng nhận: tên cơ quan, tiêu đề, nội dung, địa danh, chức danh và người ký.
- Phòng ban: thêm hàng loạt, đổi tên, sắp xếp, xoá.
- Thành viên: sửa thông tin, đổi phòng, đổi mục tiêu, cấp quyền quản trị, khoá, đặt lại mật khẩu, xoá.
- Duyệt hoạt động: tab Cần xem hiện ảnh minh chứng của bài tự nộp và hoạt động bị luật loại; Duyệt hoặc Loại kèm ghi chú (runner thấy ghi chú).
- Xuất báo cáo Excel (thành viên, phòng ban, toàn bộ hoạt động).

## Công nghệ

Next.js 15 (App Router) · Supabase Postgres · Vercel. Đăng nhập tự quản lý (bcrypt + cookie JWT). Mọi truy cập database chạy trên server bằng service role key; RLS bật và không có policy nên khoá public không đọc được dữ liệu.

## Cài đặt

### 1. Supabase
Tạo project, chạy lần lượt các file trong `supabase/migrations/` trong SQL Editor (file 0002 tạo kho ảnh `evidence`). Lấy **Project URL** và **service_role key** ở Project Settings > API.

### 2. (Tùy chọn) Strava API app
Từ 06/2026 Strava yêu cầu chủ app có gói Strava trả phí (khoảng 79,99 USD/năm), app quá 10 người phải được Strava xét duyệt, và chính sách API chỉ cho hiển thị dữ liệu Strava cho chính chủ, nên bảng xếp hạng công khai có thể vi phạm. Vì vậy app mặc định dùng hình thức tự nộp. Nếu vẫn muốn bật:
1. Tạo ứng dụng tại https://www.strava.com/settings/api, **Authorization Callback Domain** là tên miền app (ví dụ `bl-run.vercel.app`).
2. Điền `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_VERIFY_TOKEN` trên Vercel. Nút Kết nối Strava và mục Webhook ở trang quản trị sẽ tự hiện.

### 3. Vercel
Import repo, thêm biến môi trường như trong `.env.example`:

| Biến | Giá trị |
|---|---|
| `SUPABASE_URL` | Project URL của Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (bí mật) |
| `SESSION_SECRET` | chuỗi ngẫu nhiên ≥ 32 ký tự (`openssl rand -hex 32`) |
| `APP_URL` | địa chỉ app, ví dụ `https://bl-run.vercel.app` |
| `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_VERIFY_TOKEN` | chỉ khi bật Strava (bước 2) |
| `ADMIN_USERNAMES` | tên đăng nhập sẽ là quản trị viên, ví dụ `admin` |

### 4. Sau khi deploy
1. Đăng ký tài khoản với tên đăng nhập nằm trong `ADMIN_USERNAMES` để có quyền quản trị. Khi chưa có phòng ban nào, form đăng ký bỏ qua ô chọn phòng.
2. Vào **Quản trị**: nhập phòng ban, thời gian, mức đăng ký, luật và mẫu chứng nhận.
3. Nếu bật Strava: bấm **Đăng ký lại webhook** để Strava bắt đầu đẩy hoạt động mới về app.

## Chạy local

```bash
cp .env.example .env.local   # điền giá trị
npm install
npm run dev
```

## Cách tính

- Chỉ tính buổi chạy có ngày (giờ địa phương) nằm trong thời gian chương trình (với Strava: Run, Trail Run, Virtual Run).
- Bị loại nếu: ngắn hơn km tối thiểu, pace ngoài khoảng cho phép, nhập tay trên Strava (khi không cho phép), hoặc bài tự nộp chưa được duyệt (khi bật chế độ chờ duyệt). Quyết định Duyệt/Loại của BTC luôn được ưu tiên.
- Đổi luật thì toàn bộ hoạt động được tính lại ngay.
- **Về đích**: thời điểm buổi chạy làm tổng km hợp lệ đạt mức đăng ký.
- **Pace TB**: tổng thời gian di chuyển / tổng km hợp lệ, chỉ xếp hạng ai đã chạy đủ số km tối thiểu.
- **Phòng ban**: xếp theo tổng km, kèm trung bình km/người và số người về đích.
