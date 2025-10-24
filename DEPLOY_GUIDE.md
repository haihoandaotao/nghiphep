# Hướng dẫn Deploy lên Render từ GitHub

## 📋 Tổng quan

Sau khi làm theo hướng dẫn này, bạn sẽ có:
- ✅ Code được lưu trên GitHub
- ✅ Backend API tự động deploy lên Render
- ✅ Frontend tự động deploy lên Render
- ✅ Database PostgreSQL trên Render
- ✅ Mỗi lần push code lên GitHub → Render tự động deploy lại

---

## BƯỚC 1: Chuẩn bị code trước khi push

### 1.1. Kiểm tra file `.gitignore`

Đảm bảo các file nhạy cảm KHÔNG bị push lên GitHub:

```
node_modules/
dist/
.env
*.log
.DS_Store
dev.db
dev.db-journal
```

### 1.2. Xóa file `.env` khỏi git (nếu đã commit nhầm)

```powershell
cd D:\Project\Nghi phep
git rm --cached backend/.env
git rm --cached frontend/.env
git commit -m "Remove .env files"
```

---

## BƯỚC 2: Đưa code lên GitHub

### Cách 1: Dùng GitHub CLI (Nhanh - Khuyên dùng)

```powershell
# Di chuyển vào thư mục project
cd "D:\Project\Nghi phep"

# Khởi tạo git (nếu chưa có)
git init

# Cấu hình thông tin (chỉ cần 1 lần)
git config user.name "Tên của bạn"
git config user.email "email@example.com"

# Thêm tất cả files
git add -A

# Commit
git commit -m "Initial commit: Hệ thống quản lý nghỉ phép"

# Tạo repo GitHub và push (thay <username> bằng username GitHub của bạn)
gh repo create <username>/leave-management --public --source=. --remote=origin --push
```

### Cách 2: Tạo thủ công trên GitHub

1. Truy cập: https://github.com/new
2. Điền thông tin:
   - Repository name: `leave-management`
   - Chọn: **Public** hoặc **Private**
   - Bỏ check: ❌ Add a README file
   - Click: **Create repository**

3. Sau đó chạy lệnh GitHub hiển thị:

```powershell
cd "D:\Project\Nghi phep"
git init
git add -A
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<username>/leave-management.git
git push -u origin main
```

**Thay `<username>` bằng username GitHub của bạn!**

---

## BƯỚC 3: Sửa file `render.yaml`

File `render.yaml` đã được tạo tại: `d:\Project\Nghi phep\render.yaml`

**Cần sửa URL repo:**

Mở file và thay:
```yaml
repo: https://github.com/<your-github-username>/<your-repo-name>
```

Thành (ví dụ):
```yaml
repo: https://github.com/haihoandau/leave-management
```

Sau đó commit và push:

```powershell
git add render.yaml
git commit -m "Update render.yaml với repo URL"
git push
```

---

## BƯỚC 4: Tạo Database trên Render

1. Truy cập: https://dashboard.render.com/
2. Click: **New +** → **PostgreSQL**
3. Điền thông tin:
   - **Name**: `leave-management-db`
   - **Database**: `leave_management`
   - **User**: `leave_management_user`
   - **Region**: **Singapore** (gần VN nhất)
   - **Plan**: ⚠️ **Free** (quan trọng!)
4. Click: **Create Database**
5. Đợi 1-2 phút để database được tạo

**SAU KHI TẠO XONG:**
- Vào tab **Info**
- Copy **External Database URL** (dạng: `postgresql://user:pass@host.com/db`)
- LƯU LẠI URL này - sẽ dùng ở bước sau

---

## BƯỚC 5: Deploy Backend lên Render

### 5.1. Tạo Web Service cho Backend

1. Trên Render Dashboard, click: **New +** → **Web Service**
2. Click: **Connect account** → Authorize GitHub
3. Chọn repository: `leave-management`
4. Click: **Connect**

### 5.2. Cấu hình Backend Service

Điền thông tin:

- **Name**: `leave-management-backend`
- **Region**: **Singapore**
- **Branch**: `main`
- **Root Directory**: `backend`
- **Environment**: **Node**
- **Build Command**:
  ```
  npm install && npx prisma generate && npm run build
  ```
- **Start Command**:
  ```
  npm start
  ```
- **Plan**: **Free**

### 5.3. Thêm Environment Variables

Click tab **Environment** → **Add Environment Variable**:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | (Paste External Database URL từ bước 4) |
| `JWT_SECRET` | `dangkynghiphep-secret-key-2025-very-secure` |
| `GOOGLE_CLIENT_ID` | `527504872381-fntma5hi9l5to0pefdkesoa36pe8si9c.apps.googleusercontent.com` |
| `FRONTEND_URL` | `https://leave-management-frontend.onrender.com` (sẽ có sau khi tạo frontend) |

Click: **Create Web Service**

### 5.4. Chạy Migrations

Sau khi deploy xong (5-10 phút):

1. Vào backend service → Tab **Shell**
2. Chạy lệnh:
```bash
npx prisma migrate deploy
```

Hoặc thêm vào Build Command:
```
npm install && npx prisma generate && npx prisma migrate deploy && npm run build
```

---

## BƯỚC 6: Deploy Frontend lên Render

### 6.1. Tạo Static Site cho Frontend

1. Click: **New +** → **Static Site**
2. Chọn repository: `leave-management`
3. Click: **Connect**

### 6.2. Cấu hình Frontend Service

- **Name**: `leave-management-frontend`
- **Region**: **Singapore**
- **Branch**: `main`
- **Root Directory**: `frontend`
- **Build Command**:
  ```
  npm install && npm run build
  ```
- **Publish Directory**: `dist`
- **Plan**: **Free**

### 6.3. Thêm Environment Variables

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://leave-management-backend.onrender.com/api` |
| `VITE_GOOGLE_CLIENT_ID` | `527504872381-fntma5hi9l5to0pefdkesoa36pe8si9c.apps.googleusercontent.com` |

**Chú ý**: Thay `leave-management-backend` bằng tên service backend thực tế của bạn!

Click: **Create Static Site**

---

## BƯỚC 7: Cập nhật Google OAuth Redirect URIs

Sau khi có URL production, cần cập nhật Google Console:

1. Truy cập: https://console.cloud.google.com/apis/credentials
2. Click vào OAuth Client ID đã tạo
3. Thêm **Authorized JavaScript origins**:
   ```
   https://leave-management-frontend.onrender.com
   ```
4. Thêm **Authorized redirect URIs**:
   ```
   https://leave-management-frontend.onrender.com
   https://leave-management-frontend.onrender.com/login
   ```
5. Click **SAVE**

---

## BƯỚC 8: Cập nhật FRONTEND_URL trong Backend

1. Vào backend service trên Render
2. Tab **Environment** → Edit `FRONTEND_URL`
3. Thay bằng URL frontend thực tế:
   ```
   https://leave-management-frontend.onrender.com
   ```
4. Click **Save Changes** → Service sẽ tự động redeploy

---

## ✅ HOÀN TẤT! Bây giờ test

### Kiểm tra Backend:
Truy cập: `https://leave-management-backend.onrender.com/api/health`

Nên thấy:
```json
{
  "status": "OK",
  "message": "Leave Management API is running"
}
```

### Kiểm tra Frontend:
Truy cập: `https://leave-management-frontend.onrender.com`

- Click **"Đăng nhập với Google"**
- Đăng nhập bằng email đã thêm vào Test Users
- Kiểm tra các tính năng

---

## 🔄 Tự động Deploy

**Từ giờ trở đi:**

1. Mỗi khi bạn **push code lên GitHub**:
   ```powershell
   git add .
   git commit -m "Thêm tính năng mới"
   git push
   ```

2. Render sẽ **TỰ ĐỘNG**:
   - Phát hiện thay đổi trên GitHub
   - Build lại backend và frontend
   - Deploy phiên bản mới

3. Xem logs deployment tại:
   - Backend: https://dashboard.render.com → Chọn service → Tab **Logs**
   - Frontend: Tương tự

---

## 🐛 Troubleshooting

### Lỗi "Build failed"
- Kiểm tra logs trong Render
- Đảm bảo `package.json` có đúng scripts:
  - Backend: `"build": "tsc"`
  - Backend: `"start": "node dist/server.js"`
  - Frontend: `"build": "tsc && vite build"`

### Lỗi Database connection
- Kiểm tra `DATABASE_URL` đã đúng chưa
- Đảm bảo đã chạy migrations: `npx prisma migrate deploy`

### Frontend không kết nối được Backend
- Kiểm tra `VITE_API_URL` có đúng URL backend không
- Kiểm tra CORS trong backend (`FRONTEND_URL`)

### Google Login không hoạt động
- Kiểm tra đã thêm URL production vào Google Console chưa
- Kiểm tra `GOOGLE_CLIENT_ID` khớp giữa backend và frontend
- Kiểm tra email đã được thêm vào Test Users (nếu app đang Testing)

---

## 📝 Commands Cheat Sheet

```powershell
# Push code mới lên GitHub
git add .
git commit -m "Mô tả thay đổi"
git push

# Xem status
git status

# Xem logs gần đây
git log --oneline -5

# Tạo branch mới (optional)
git checkout -b feature/new-feature
git push -u origin feature/new-feature
```

---

## 🎯 Lưu ý quan trọng

1. **Free plan Render có giới hạn**:
   - Database: 90 ngày, 256MB RAM, 1GB storage
   - Web services: Sleep sau 15 phút không dùng
   - Static sites: Không giới hạn

2. **Database sẽ bị xóa sau 90 ngày** nếu dùng Free plan
   - Nâng cấp lên Starter ($7/month) để giữ vĩnh viễn

3. **Cold start**: Service sẽ mất 30-60s để "wake up" nếu chưa dùng lâu

4. **Environment variables**: Không bao giờ commit file `.env` lên GitHub!

---

Bạn đã sẵn sàng! Có câu hỏi gì không? 😊
