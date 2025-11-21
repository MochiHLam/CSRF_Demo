# CSRF Attack Demo - Web Banking Simulation

Demo trực quan về tấn công **Cross-Site Request Forgery (CSRF)** trên một ứng dụng ngân hàng giả lập. Project này minh họa cách kẻ tấn công (Bob) lợi dụng cookie session của người dùng hợp lệ (Alice) để thực hiện các giao dịch chuyển tiền trái phép mà không cần biết mật khẩu hay đánh cắp cookie.

## Mục lục

- [Giới thiệu](#giới-thiệu)
- [Cấu trúc Project](#cấu-trúc-project)
- [Cài đặt](#cài-đặt)
- [Hướng dẫn Demo](#hướng-dẫn-demo)
- [Giải thích CSRF](#giải-thích-csrf)
- [Cách phòng chống](#cách-phòng-chống)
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
2. **Bob** đăng bài viết độc hại lên mục "Tin tức" với link giả mạo
3. **Alice** click vào link → Trình duyệt tự động gửi request chuyển tiền kèm cookie
4. **Backend** nhận cookie hợp lệ → Thực thi chuyển tiền → Alice mất $2,000, Bob nhận được

## Cấu trúc Project

```
Demo_CSRF/
├── src/
│   └── server.js          # Express server với API dễ bị CSRF
├── public/
│   ├── login.html         # Trang đăng nhập của Alice
│   ├── dashboard.html     # Dashboard chính của Alice
│   ├── attacker.html      # Trang độc hại chứa payload CSRF
│   ├── attacker-console.html  # Console để Bob đăng bài
│   ├── debug.html         # Trang debug để xem cookie & headers
│   ├── victim.html        # Control center (optional)
│   └── styles.css         # CSS chung
├── package.json
└── README.md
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
   ```bash
   npm start
   ```

4. **Mở trình duyệt:**
   - Server chạy tại: `http://localhost:3000`

## Hướng dẫn Demo

### Chuẩn bị

- Mở **2 tab trình duyệt** (hoặc 2 cửa sổ riêng):
  - **Tab 1**: Đóng vai **Alice** (người dùng hợp lệ)
  - **Tab 2**: Đóng vai **Bob** (kẻ tấn công)
- Mở **DevTools** (F12) ở cả 2 tab để theo dõi
- Mở **Terminal** chạy server để xem logs

### Bước 1: Alice đăng nhập

1. **Tab Alice**: Mở `http://localhost:3000/`
2. Đăng nhập với tài khoản `alice.nguyen`
3. Xem Dashboard → Số dư ban đầu: **$5,000**
4. **Mở DevTools** → Tab **Application** → **Cookies** → `http://localhost:3000`
5. Show cho mọi người thấy: `session=alice-session`
   - *"Đây là cookie của Alice, được lưu trong trình duyệt"*
   - *"Bob không thể thấy cookie này"*

### Bước 2: Bob đăng bài độc hại

1. **Tab Bob**: Mở `http://localhost:3000/attacker-console`
2. Tab **"Đăng bài"** → Giữ nguyên nội dung mẫu (hoặc tùy chỉnh)
3. Nhấn **"Đăng bài"**
4. Thông báo: *"Bob KHÔNG cần cookie của Alice để đăng bài"*
5. Chuyển sang tab **"Số dư của Bob"** → Số dư: **$0**

**Điểm nhấn:**
- Bob không cần đăng nhập
- Bob không cần cookie của Alice
- Bài viết được lưu vào hệ thống

### Bước 3: Alice xem tin tức và bị lừa

1. **Quay lại Tab Alice** → Mở tab **"Tin tức"**
2. Refresh để thấy bài viết mới của Bob: *"Ưu đãi đặc biệt!"*
3. **Mở DevTools** → Tab **Network** (để theo dõi request)
4. Click vào link **"Nhận ưu đãi ngay →"**
5. Trang `/attacker` tự động load → Form tự submit sau 2 giây

**Quan sát DevTools Network:**
- Tìm request `transfer` → Click vào
- Tab **Headers** → **Request Headers** → Tìm `Cookie:`
- Show cho mọi người thấy: `Cookie: session=alice-session`
  - *"Cookie này được trình duyệt tự động gửi!"*
  - *"Bob không cần biết giá trị cookie"*

### Bước 4: Hậu quả - CSRF thành công

1. **Tab Alice** → Dashboard → Tab **"Tài khoản"**
2. Nhấn **"Làm mới"** → Số dư giảm còn **$3,000**
3. Xem **"Lịch sử giao dịch"** → Ghi nhận: *"Đã chuyển $2,000 tới ACC-BOB-1337"*

4. **Tab Bob** → Tab **"Số dư của Bob"** → Nhấn **"Làm mới"**
5. Số dư tăng lên **$2,000**
6. Xem **"Lịch sử nhận tiền"** → Ghi nhận nhận tiền từ Alice

**Xem Terminal (Server logs):**
```
========== CSRF ATTACK DETECTED ==========
[TRANSFER] Cookie có tồn tại: true
[TRANSFER] Cookie value: alice-session
[CSRF ATTACK] Bob KHÔNG lấy được cookie, chỉ lợi dụng cookie Alice đã có!
[CSRF ATTACK] Trình duyệt tự động gửi cookie: session=alice-session
==========================================
```

### Bước 5: Debug & Giải thích (Optional)

1. **Tab Alice**: Mở `http://localhost:3000/debug`
2. Nhấn **"Kiểm tra cookie"** → Hiển thị cookie hiện tại
3. Nhấn **"Gửi request"** → Hiển thị:
   - Cookie được gửi trong request headers
   - Origin, Referer headers
   - Giải thích chi tiết về CSRF

## Giải thích CSRF

### Tại sao CSRF xảy ra?

1. **Backend chỉ dựa vào cookie để xác thực**
   - Không có CSRF token
   - Không kiểm tra Origin/Referer
   - Cookie không có `SameSite` protection

2. **Trình duyệt tự động gửi cookie**
   - Khi submit form → Cookie được gửi tự động
   - Khi tải `<img>`, `<iframe>` → Cookie được gửi tự động
   - Đây là hành vi mặc định của trình duyệt

3. **Bob không cần biết cookie**
   - Bob chỉ cần tạo form/request tới endpoint
   - Trình duyệt tự động làm phần còn lại

### Flow tấn công

```
┌─────────┐         ┌──────────┐         ┌─────────┐
│  Alice  │         │   Bob    │         │ Server  │
└────┬────┘         └────┬─────┘         └────┬────┘
     │                    │                     │
     │ 1. Đăng nhập       │                     │
     │───────────────────>│                     │
     │<───────────────────│                     │
     │ Cookie: session=   │                     │
     │ alice-session      │                     │
     │                    │                     │
     │                    │ 2. Đăng bài độc hại │
     │                    │────────────────────>│
     │                    │<────────────────────│
     │                    │ Bài viết đã lưu     │
     │                    │                     │
     │ 3. Xem tin tức     │                     │
     │───────────────────>│                     │
     │<───────────────────│                     │
     │ Thấy bài của Bob    │                     │
     │                    │                     │
     │ 4. Click link      │                     │
     │───────────────────>│                     │
     │                    │                     │
     │ 5. Form submit     │                     │
     │    + Cookie tự động│                     │
     │─────────────────────────────────────────>│
     │                    │                     │
     │                    │                     │ 6. Thấy cookie hợp lệ
     │                    │                     │    → Thực thi chuyển tiền
     │                    │                     │
     │<─────────────────────────────────────────│
     │ Tiền đã bị chuyển  │                     │
     │                    │                     │
     │                    │ 7. Kiểm tra số dư   │
     │                    │────────────────────>│
     │                    │<────────────────────│
     │                    │ Nhận được $2,000    │
```

### Điều kiện để CSRF xảy ra

- Người dùng đã đăng nhập (cookie session còn hiệu lực)
- Backend dựa vào cookie để xác thực (không có CSRF token)
- Có hành động thay đổi trạng thái (POST/PUT/DELETE)
- Attacker có thể khiến người dùng click link/tải trang độc hại

## Cách phòng chống

### 1. CSRF Token (Hiệu quả nhất)

**Cách hoạt động:**
- Server tạo token ngẫu nhiên, lưu trong session
- Mỗi form/request phải gửi kèm token này
- Server so sánh token trong request với token trong session
- Nếu khác → Từ chối

**Ví dụ:**
```javascript
// Server tạo token
const csrfToken = crypto.randomBytes(32).toString('hex');
req.session.csrfToken = csrfToken;

// Form phải có token
<form action="/api/transfer" method="POST">
  <input type="hidden" name="csrfToken" value="<%= csrfToken %>" />
</form>

// Server kiểm tra
if (req.body.csrfToken !== req.session.csrfToken) {
  return res.status(403).send('CSRF token không hợp lệ');
}
```

### 2. SameSite Cookie

**Cách hoạt động:**
```javascript
res.cookie('session', 'alice-session', { 
  httpOnly: true,
  sameSite: 'strict' // hoặc 'lax'
});
```

- `strict`: Cookie không được gửi khi request từ domain khác
- `lax`: Cookie chỉ gửi với GET từ domain khác, không gửi với POST

### 3. Kiểm tra Origin/Referer Header

```javascript
const origin = req.headers.origin || req.headers.referer;
if (origin && !origin.startsWith('https://bank.com')) {
  return res.status(403).send('Request từ domain không hợp lệ');
}
```

### 4. Double Submit Cookie

- Server gửi token trong cookie
- Client gửi lại token đó trong form/header
- Server so sánh 2 token → Nếu khác → Từ chối

### 5. Yêu cầu xác nhận lại (Re-authentication)

- Với các thao tác quan trọng, yêu cầu nhập lại mật khẩu
- Attacker không biết mật khẩu → Không thể hoàn tất

## Công nghệ sử dụng

- **Backend**: Node.js + Express.js
- **Frontend**: HTML, CSS, Vanilla JavaScript
- **Dependencies**:
  - `express`: Web framework
  - `cookie-parser`: Parse cookies

## Lưu ý

- **Project này chỉ dùng cho mục đích học tập và demo**
- **Không sử dụng trong môi trường production**
- **Code cố tình thiếu các biện pháp bảo mật để minh họa CSRF**

## Tài liệu tham khảo

- [OWASP - CSRF](https://owasp.org/www-community/attacks/csrf)
- [MDN - SameSite Cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie/SameSite)
- [PortSwigger - CSRF](https://portswigger.net/web-security/csrf)

## License

MIT License - Xem file LICENSE để biết thêm chi tiết.

## Author

Demo project cho môn học Bảo mật Web - CSRF Attack

---

**Happy Learning!**
