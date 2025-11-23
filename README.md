# CSRF Attack Demo - Web Banking Simulation

Demo trực quan về tấn công **Cross-Site Request Forgery (CSRF)** trên một ứng dụng ngân hàng giả lập. Project này minh họa cách kẻ tấn công (Bob) lợi dụng cookie session của người dùng hợp lệ (Alice) để thực hiện các giao dịch chuyển tiền trái phép mà không cần biết mật khẩu hay đánh cắp cookie.

## Mục lục

- [Giới thiệu](#giới-thiệu)
- [Cấu trúc Project](#cấu-trúc-project)
- [Cài đặt](#cài-đặt)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)

## Giới thiệu

### CSRF là gì?

**Cross-Site Request Forgery (CSRF)** là kỹ thuật tấn công lợi dụng quyền chứng thực của người dùng đối với một website. Kẻ tấn công "mượn quyền" của người dùng đã đăng nhập để thực hiện các hành động trái phép mà không cần biết mật khẩu hay đánh cắp cookie.

### Điểm quan trọng

- **Bob KHÔNG lấy được cookie** của Alice
- **Bob chỉ lợi dụng** cookie mà Alice đã có sẵn trong trình duyệt
- **Trình duyệt tự động gửi cookie** khi submit form hoặc tải tài nguyên
- **Backend tưởng đây là request hợp lệ** từ Alice

### Kịch bản Demo

1. **Alice** đăng nhập vào hệ thống ngân hàng → Cookie `session=alice-session` được tạo
2. **Bob** đăng bài viết độc hại lên mục "Diễn đàn" với link giả mạo
3. **Alice** click vào link → Mở tab mới với trang độc hại chứa thẻ `<img>` ẩn
4. Trình duyệt tự động load image → Gửi GET request chuyển tiền kèm cookie
5. **Backend** nhận cookie hợp lệ → Thực thi chuyển tiền → Alice mất $2,000, Bob nhận được

## Cấu trúc Project

```
Demo_CSRF/
├── src/
│   ├── server.js          # Express server ngân hàng (port 3000)
│   └── attacker-server.js # Express server attacker (port 3001)
├── public/
│   ├── login.html         # Trang đăng nhập của Alice
│   ├── dashboard.html     # Dashboard chính của Alice
│   ├── attacker.html      # Trang độc hại chứa payload CSRF
│   ├── attacker-console.html  # Console để Bob đăng bài
│   ├── debug.html         # Trang debug để xem cookie & headers
│   ├── victim.html        # Control center (optional)
│   └── styles.css         # CSS chung
├── start-all.js           # Script chạy cả 2 server
├── package.json
├── README.md
└── DEMO-GUIDE.md         # Hướng dẫn demo chi tiết
```

## Cài đặt

### Yêu cầu

- Node.js (v14 trở lên)
- npm hoặc yarn

### Các bước

1. **Clone repository:**
   ```bash
   git clone <repository-url>
   cd Demo_CSRF
   ```

2. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

3. **Khởi động server:**

   **Cách 1: Chạy cả 2 server cùng lúc (Khuyến nghị)**
   ```bash
   npm run start:all
   ```
   
   **Cách 2: Chạy riêng từng server (2 terminal)**
   ```bash
   # Terminal 1: Bank server
   npm run start:bank
   
   # Terminal 2: Attacker server
   npm run start:attacker
   ```

4. **Mở trình duyệt:**
   - **Bank Server**: `http://localhost:3000` (Server ngân hàng)
   - **Attacker Server**: `http://localhost:3001` (Server độc hại của Bob)
   
   **Xem hướng dẫn demo chi tiết:** [DEMO-GUIDE.md](./DEMO-GUIDE.md)

## Công nghệ sử dụng

- **Backend**: Node.js + Express.js
- **Frontend**: HTML, CSS, Vanilla JavaScript
- **Dependencies**:
  - `express`: Web framework
  - `cookie-parser`: Parse cookies

## License

MIT License - Xem file LICENSE để biết thêm chi tiết.

## Author

Demo project cho môn học Bảo mật Web - CSRF Attack
