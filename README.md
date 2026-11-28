# Đấu Trường Trắc Nghiệm Thời Gian Thực (Công Nghệ 10 – Bài 8)

Ứng dụng tổ chức trò chơi trắc nghiệm trực tuyến theo thời gian thực sử dụng **Node.js + Express + Socket.IO**.

- **Luật chơi:** 10 câu hỏi × 20 giây/câu. Trả lời đúng cộng **10 điểm** và ghi nhận thời gian (mili-giây); trả lời sai hoặc bỏ qua cộng **0 điểm**, không loại người chơi. Xếp hạng theo **Tổng điểm cao nhất**, nếu bằng điểm xét **Tổng thời gian trả lời đúng nhanh nhất** (hỗ trợ đồng hạng).
- **Tính năng nổi bật:** Tự động sinh mã QR để khán giả quét bằng điện thoại, tích hợp âm thanh đếm ngược 20 giây kịch tính, xuất bảng kết quả chi tiết ra file **Excel (`.xlsx`)**.

---

## Phần 1: Đưa mã nguồn lên GitHub

1. Đăng nhập vào [GitHub](https://github.com) và bấm nút **New** (tạo kho lưu trữ mới).
2. Đặt tên repository là `quiz-cong-nghe-10`, chọn chế độ **Public** (hoặc Private), sau đó bấm **Create repository**.
3. Mở Terminal (hoặc Command Prompt / Git Bash) tại thư mục chứa dự án trên máy tính của bạn và chạy lần lượt các lệnh sau:

```bash
git init
git add .
git commit -m "Khoi tao ung dung trac nghiem thoi gian thuc"
git branch -M main
git remote add origin https://github.com/<TEN-TAI-KHOAN-GITHUB>/quiz-cong-nghe-10.git
git push -u origin main
```

---

## Phần 2: Triển khai lên Web miễn phí (Chọn 1 trong 2 nền tảng)

### Cách A: Triển khai lên Render.com (Miễn phí)

1. Truy cập [Render.com](https://render.com) và đăng nhập bằng tài khoản **GitHub**.
2. Bấm nút **New +** -> chọn **Web Service**.
3. Chọn repository `quiz-cong-nghe-10` vừa đẩy lên ở Phần 1 và bấm **Connect**.
4. Điền thông tin cấu hình:
   - **Name:** `quiz-cong-nghe-10` (tên này sẽ tạo thành link public của bạn).
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Chọn gói **Free**.
5. Kéo xuống mục **Environment Variables**, bấm **Add Environment Variable** để đặt mật khẩu trang quản trị:
   - Key: `ADMIN_PASSWORD`
   - Value: `congnghe10` (hoặc mật khẩu riêng của bạn)
6. Bấm **Create Web Service** và chờ khoảng 1–2 phút để Render cài đặt thư viện. Khi trạng thái chuyển sang **Live** (màu xanh), bạn sẽ nhận được đường link public dạng: `https://quiz-cong-nghe-10.onrender.com`.

> **Lưu ý khi dùng gói Free của Render:** Server miễn phí sẽ tự tạm nghỉ nếu không có người truy cập trong 15 phút. Trước khi tổ chức sự kiện khoảng 5–10 phút, bạn hãy mở đường link trang quản trị trước để đánh thức server.

### Cách B: Triển khai lên Railway.app

1. Truy cập [Railway.app](https://railway.app) và đăng nhập bằng **GitHub**.
2. Bấm **New Project** -> chọn **Deploy from GitHub repo** -> chọn `quiz-cong-nghe-10`.
3. Vào tab **Variables**, thêm biến `ADMIN_PASSWORD` với mật khẩu mong muốn.
4. Vào tab **Settings** -> mục **Networking** -> bấm **Generate Domain** để lấy đường link public miễn phí (dạng `https://quiz-cong-nghe-10.up.railway.app`).

---

## Phần 3: Hướng dẫn vận hành tại sự kiện

1. **Trên máy tính chiếu lên màn hình chính / máy chiếu:**
   - Truy cập đường dẫn: `https://<link-public-cua-ban>/admin.html`
   - Nhập mật khẩu quản trị (`congnghe10`) để vào phòng chờ.
   - Bật loa máy tính để phát âm thanh đồng hồ đếm ngược 20 giây.
2. **Dành cho người chơi (khán giả):**
   - Dùng camera điện thoại quét trực tiếp **mã QR** hiển thị trên màn hình chính (hoặc truy cập thẳng `https://<link-public-cua-ban>/`).
   - Nhập họ tên và bấm **Tham gia ngay**.
3. **Điều khiển cuộc thi:**
   - Khi đủ thí sinh trong phòng chờ, MC bấm **Bắt đầu cuộc thi**.
   - Sau mỗi câu hỏi (hết 20 giây hoặc khi 100% thí sinh đã trả lời xong), bảng xếp hạng tự động hiện ra; MC bấm **Câu hỏi tiếp theo** cho đến hết Câu 10.
   - Khi cuộc thi kết thúc, bấm nút **Tải kết quả Excel** trên thanh công cụ để lưu toàn bộ bảng điểm và chi tiết từng câu về máy tính.
