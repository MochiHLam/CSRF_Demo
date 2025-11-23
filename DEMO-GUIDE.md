# Hướng dẫn Demo CSRF Attack

## Cách chạy demo

### Cách 1: Chạy cả 2 server cùng lúc (Khuyến nghị)

```bash
npm run start:all
```

Sẽ khởi động:
- **Bank Server**: `http://localhost:3000` (Server ngân hàng)
- **Attacker Server**: `http://localhost:3001` (Server độc hại của Bob)

### Cách 2: Chạy riêng từng server (2 terminal)

**Terminal 1:**
```bash
npm run start:bank
```

**Terminal 2:**
```bash
npm run start:attacker
```

---

## Các bước demo

### Bước 1: Alice đăng nhập

1. Mở trình duyệt: `http://localhost:3000`
2. Đăng nhập với tài khoản `alice.nguyen`
3. Xem Dashboard → Số dư ban đầu: **$5,000**
4. Mở DevTools (F12) → Tab **Application** → **Cookies**
5. Kiểm tra cookie: `session=alice-session`

**Giải thích:**
- Cookie được tạo sau khi đăng nhập
- Cookie được lưu trong trình duyệt của Alice
- Bob không thể thấy cookie này

### Bước 2: Bob đăng bài độc hại

1. Mở tab mới: `http://localhost:3000/attacker-console`
2. Tab **"Đăng bài"** → Giữ nguyên nội dung mẫu hoặc tùy chỉnh
3. Nhấn **"Đăng bài"**
4. Xem tab **"Số dư của Bob"** → Số dư: **$0**

**Giải thích:**
- Bob không cần đăng nhập
- Bob không cần cookie của Alice
- Bài viết được lưu vào hệ thống diễn đàn
- Link trong bài viết trỏ đến attacker server: `http://localhost:3001/uu-dai-2025`

### Bước 3: Alice xem diễn đàn và bị lừa

1. Quay lại tab Alice → Mở tab **"Diễn đàn"**
2. Refresh để thấy bài viết mới của Bob
3. Mở DevTools → Tab **Network** (để theo dõi request)
4. Click vào link **"Chi tiết tại http://localhost:3001/uu-dai-2025"**
5. Link sẽ mở **tab mới** với trang từ **attacker server** (port 3001)
6. Trong trang đó có thẻ `<img>` ẩn tự động load URL transfer

**Quan sát DevTools Network:**
- Tìm request `transfer` → Click vào
- Tab **Headers** → **Request Headers** → Tìm `Cookie:`
- Thấy: `Cookie: session=alice-session`
- **Điểm quan trọng:** Cookie được trình duyệt tự động gửi!

**Giải thích:**
- Alice click link → Mở tab mới với trang từ attacker server (cross-origin)
- Trang chứa thẻ `<img>` ẩn với src trỏ đến transfer endpoint
- Trình duyệt tự động gửi cookie của bank server khi load image (vì cookie thuộc về domain đó)
- Bob không cần biết giá trị cookie

### Bước 4: Hậu quả - CSRF thành công

1. Tab Alice → Dashboard → Tab **"Tài khoản"**
2. Nhấn **"Làm mới"** → Số dư giảm còn **$3,000**
3. Xem **"Lịch sử giao dịch"** → Ghi nhận: *"Đã chuyển $2,000 tới ACC-BOB-1337"*

4. Tab Bob → Tab **"Số dư của Bob"** → Nhấn **"Làm mới"**
5. Số dư tăng lên **$2,000**
6. Xem **"Lịch sử nhận tiền"** → Ghi nhận nhận tiền từ Alice

**Xem Terminal (Server logs):**
```
========== CSRF ATTACK DETECTED ==========
[TRANSFER] Cookie có tồn tại: true
[TRANSFER] Cookie value: alice-session
[TRANSFER] Request từ: http://localhost:3001
[CSRF ATTACK] Trình duyệt tự động gửi cookie: session=alice-session
==========================================
```

---

## Điểm nhấn cho thuyết trình

### 1. SOP không ngăn được CSRF

- **Thẻ img cross-origin** từ `localhost:3001` → `localhost:3000` **ĐƯỢC PHÉP**
- SOP chỉ ngăn JavaScript đọc response, không ngăn gửi request
- Trình duyệt tự động gửi cookie của `localhost:3000` (vì cookie thuộc về domain đó)

### 2. Bob không cần cookie của Alice

- Bob không biết giá trị cookie
- Bob chỉ lợi dụng cookie Alice đã có sẵn trong trình duyệt
- Trình duyệt tự động gửi cookie khi load image

### 3. Cross-Origin Attack

- Server ngân hàng: `localhost:3000`
- Server attacker: `localhost:3001` (CROSS-ORIGIN)
- Thẻ img từ attacker server → bank server vẫn hoạt động

### 4. CORS không ngăn được CSRF

- CORS chỉ áp dụng cho JavaScript requests (fetch/XHR)
- CSRF tấn công bằng thẻ img (GET request)
- Thẻ img không cần CORS headers → Vẫn hoạt động cross-origin

---

## Dừng demo

Nhấn `Ctrl+C` trong terminal để dừng cả 2 server.

---

## Lưu ý

- Đảm bảo cả 2 server đều chạy (port 3000 và 3001)
- Nếu port bị chiếm, có thể sửa port trong code
- Demo này chỉ dùng cho mục đích học tập
