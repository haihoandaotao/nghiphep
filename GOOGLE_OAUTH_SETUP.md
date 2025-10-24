# Hướng dẫn tạo Google OAuth Client ID

## Bước 1: Truy cập Google Cloud Console

1. Mở trình duyệt và truy cập: https://console.cloud.google.com/
2. Đăng nhập bằng tài khoản Google của bạn

## Bước 2: Tạo Project mới (nếu chưa có)

1. Click vào dropdown **Select a project** ở góc trên bên trái
2. Click **NEW PROJECT**
3. Nhập tên project: `Leave Management System`
4. Click **CREATE**
5. Đợi vài giây để project được tạo

## Bước 3: Enable Google+ API (bắt buộc)

1. Trong menu bên trái, chọn **APIs & Services** → **Library**
2. Tìm kiếm: `Google+ API` hoặc `People API`
3. Click vào **Google+ API**
4. Click nút **ENABLE**

## Bước 4: Cấu hình OAuth Consent Screen

1. Trong menu bên trái, chọn **APIs & Services** → **OAuth consent screen**
2. Chọn **External** (cho phép bất kỳ ai có Google account đăng nhập)
3. Click **CREATE**

**🔥 SAU KHI CLICK CREATE, BẠN SẼ THẤY MỘT WIZARD VỚI 4 TABS (BƯỚC) TUẦN TỰ:**

---

### 🔹 BƯỚC 1/4: OAuth consent screen (Tab đầu tiên)

Điền thông tin:
- **App name**: `Leave Management System`
- **User support email**: Chọn email của bạn từ dropdown
- **App logo**: (Optional - có thể bỏ qua)
- **Application home page**: `http://localhost:3000`
- **Authorized domains**: Để trống (cho development)
- **Developer contact information - Email addresses**: Nhập email của bạn

✅ Click **SAVE AND CONTINUE** → Tự động chuyển sang Tab 2

---

### 🔹 BƯỚC 2/4: Scopes (Tab thứ 2 tự động hiện ra)

- Click nút **ADD OR REMOVE SCOPES**
- Một popup sẽ hiện ra, tìm và check các scopes sau:
  - ✅ `.../auth/userinfo.email`
  - ✅ `.../auth/userinfo.profile`  
  - ✅ `openid`
- Click **UPDATE** (trong popup)
- Click **SAVE AND CONTINUE** → Tự động chuyển sang Tab 3

---

### 🔹 BƯỚC 3/4: Test users (Tab thứ 3 tự động hiện ra)

⚠️ **CHỈ CẦN nếu app ở chế độ Testing** (mặc định khi mới tạo)

- Click **ADD USERS**
- Nhập email của bạn (và đồng nghiệp nếu có) để test
- Click **ADD**
- Click **SAVE AND CONTINUE** → Tự động chuyển sang Tab 4

---

### 🔹 BƯỚC 4/4: Summary (Tab cuối cùng)

- Review lại tất cả thông tin đã nhập
- Click **BACK TO DASHBOARD**

✅ **HOÀN THÀNH!** OAuth Consent Screen đã được cấu hình xong.

## Bước 5: Tạo OAuth 2.0 Client ID

1. Trong menu bên trái, chọn **APIs & Services** → **Credentials**
2. Click **CREATE CREDENTIALS** → **OAuth client ID**
3. Chọn **Application type**: **Web application**

### Điền thông tin:

**Name**: `Leave Management Web Client`

**Authorized JavaScript origins** (nơi frontend chạy):
- Click **ADD URI**
- Nhập: `http://localhost:3000`
- (Sau khi deploy, thêm: `https://your-frontend-domain.com`)

**Authorized redirect URIs** (sau khi đăng nhập Google redirect về đâu):
- Click **ADD URI**
- Nhập: `http://localhost:3000`
- Click **ADD URI** lần nữa
- Nhập: `http://localhost:3000/login`
- (Sau khi deploy, thêm URIs của production)

4. Click **CREATE**

## Bước 6: Copy Client ID

Sau khi tạo xong, một popup sẽ hiện ra với:
- **Your Client ID**: `123456789-xxxxxxxxxxxxxxxxx.apps.googleusercontent.com`
- **Your Client Secret**: `GOCSPX-xxxxxxxxxxxxxxxxxxxxx`

**LƯU Ý QUAN TRỌNG:**
- Copy **Client ID** (bạn cần dùng cái này)
- **Client Secret** không cần dùng (vì dùng OAuth implicit flow)
- Click **OK**

## Bước 7: Cấu hình vào Project

### Backend `.env`:
```env
GOOGLE_CLIENT_ID=123456789-xxxxxxxxxxxxxxxxx.apps.googleusercontent.com
```

### Frontend `.env`:
```env
VITE_GOOGLE_CLIENT_ID=123456789-xxxxxxxxxxxxxxxxx.apps.googleusercontent.com
```

## Bước 8: Lưu ý khi Deploy Production

Khi deploy lên Render/Vercel, cần:

1. Quay lại **Credentials** → Click vào OAuth client đã tạo
2. Thêm **Authorized JavaScript origins**:
   - `https://your-frontend-domain.onrender.com`
   - `https://your-custom-domain.com`

3. Thêm **Authorized redirect URIs**:
   - `https://your-frontend-domain.onrender.com`
   - `https://your-frontend-domain.onrender.com/login`

4. Click **SAVE**

## Troubleshooting

### Lỗi "redirect_uri_mismatch"
- Kiểm tra lại URI trong Google Console khớp CHÍNH XÁC với URI trong app
- Không có trailing slash `/` thừa
- Protocol phải khớp (`http` vs `https`)

### Lỗi "Access blocked: This app's request is invalid"
- Kiểm tra OAuth consent screen đã điền đủ thông tin
- Thêm email test user nếu app ở chế độ Testing

### Lỗi "idpiframe_initialization_failed"
- Kiểm tra domain đã được add vào Authorized JavaScript origins
- Xóa cache và cookies của browser

## Testing

Sau khi cấu hình xong:

1. Chạy backend: `cd backend && npm run dev`
2. Chạy frontend: `cd frontend && npm run dev`
3. Truy cập: `http://localhost:3000`
4. Click "Đăng nhập với Google"
5. Chọn tài khoản Google để đăng nhập

## Chế độ Production

Để đưa app lên production (cho mọi người dùng):

1. Truy cập **OAuth consent screen**
2. Click **PUBLISH APP**
3. Google sẽ review app (có thể mất vài ngày)
4. Sau khi được approve, mọi người đều có thể đăng nhập

**Lưu ý**: Với mục đích internal/testing, không cần publish, chỉ cần thêm test users là đủ.

---

## Quick Reference

- **Google Cloud Console**: https://console.cloud.google.com/
- **OAuth consent screen**: APIs & Services → OAuth consent screen
- **Credentials**: APIs & Services → Credentials
- **Client ID format**: `XXXXXXXXX-XXXXXXXXXXXXXXXXXXXXXXXX.apps.googleusercontent.com`
