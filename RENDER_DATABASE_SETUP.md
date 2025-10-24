# Hướng dẫn tạo PostgreSQL Database trên Render (FREE)

## Bước 1: Đăng nhập Render

1. Truy cập: https://dashboard.render.com/
2. Click **"Get Started"** hoặc **"Sign In"**
3. Đăng nhập bằng:
   - **GitHub** (khuyên dùng - dễ deploy code sau này)
   - Google
   - GitLab
   - Email

## Bước 2: Tạo PostgreSQL Database

1. Sau khi đăng nhập, click **"New +"** (góc trên bên phải)
2. Chọn **"PostgreSQL"**

### Điền thông tin:

**Name**: `leave-management-db`
- Tên database, có thể đặt tùy ý

**Database**: `leave_management` 
- Tên database trong PostgreSQL, để mặc định hoặc đổi

**User**: `leave_management_user`
- Username để kết nối, để mặc định hoặc đổi

**Region**: 
- Chọn **Singapore** (gần Việt Nam nhất)
- Hoặc **Oregon (US West)** nếu không có Singapore

**PostgreSQL Version**: 
- Chọn bản mới nhất (16 hoặc 15)

**Datadog API Key**: 
- Để trống (không cần)

**Instance Type**: 
- ⚠️ **QUAN TRỌNG**: Chọn **"Free"** (0$/month)
- Free plan có:
  - 256 MB RAM
  - 1 GB Storage  
  - Expires sau 90 ngày (tự động xóa nếu không nâng cấp)

3. Click **"Create Database"**

## Bước 3: Đợi Database được tạo

- Quá trình tạo mất khoảng 1-2 phút
- Bạn sẽ thấy status: **"Creating..."** → **"Available"**

## Bước 4: Lấy Connection String

Sau khi database được tạo, bạn sẽ thấy trang chi tiết với các thông tin:

### Connection Info (ở tab "Info"):

Tìm phần **"Connections"**, bạn sẽ thấy:

1. **Internal Database URL** (dùng cho app cũng deploy trên Render):
   ```
   postgresql://user:password@internal-hostname:5432/dbname
   ```

2. **External Database URL** (dùng cho local development):
   ```
   postgresql://user:password@external-hostname:5432/dbname
   ```

### Các thông tin riêng lẻ:

- **Host**: `dpg-xxxxx.oregon-postgres.render.com`
- **Port**: `5432`
- **Database**: `leave_management`
- **Username**: `leave_management_user`
- **Password**: `xxxxxxxxxxxxxxxxxxxxx`

## Bước 5: Copy External Database URL

1. Tìm phần **"External Database URL"**
2. Click icon **Copy** để copy URL
3. Đây là chuỗi bạn cần dùng cho local development

Format sẽ giống như:
```
postgresql://leave_management_user:abcd1234efgh5678ijkl@dpg-xxxxx-a.oregon-postgres.render.com/leave_management
```

## Bước 6: Cập nhật file `.env` của Backend

Mở file `backend/.env` và thay thế dòng `DATABASE_URL`:

```env
PORT=5000
DATABASE_URL=postgresql://leave_management_user:abcd1234efgh5678ijkl@dpg-xxxxx-a.oregon-postgres.render.com/leave_management
JWT_SECRET=dangkynghiphep-secret-key-2025-very-secure
GOOGLE_CLIENT_ID=527504872381-fntma5hi9l5to0pefdkesoa36pe8si9c.apps.googleusercontent.com
FRONTEND_URL=http://localhost:3000
```

## Bước 7: Chạy Prisma Migrations

Sau khi cập nhật `.env`, chạy lệnh trong terminal:

```powershell
cd backend
npx prisma migrate dev --name init
```

Lệnh này sẽ:
- Tạo các bảng trong database
- Tạo schema từ file `prisma/schema.prisma`

Nếu thành công, bạn sẽ thấy:
```
✔ Generated Prisma Client
✔ Your database is now in sync with your Prisma schema
```

## Bước 8: (Optional) Xem Database với Prisma Studio

```powershell
npx prisma studio
```

Sẽ mở browser tại `http://localhost:5555` để xem/quản lý database trực quan.

## ⚠️ Lưu ý quan trọng về FREE plan:

### Giới hạn:
- **90 ngày**: Database sẽ tự động xóa sau 90 ngày
- **256 MB RAM**: Đủ cho testing/development
- **1 GB Storage**: Đủ cho app nhỏ
- **Không backup tự động**: Cần tự export data nếu quan trọng

### Nâng cấp:
- Nếu cần dùng lâu dài, nâng cấp lên **Starter** ($7/month)
- Sẽ không bị xóa và có backup

### Reset 90 ngày:
- Nếu database sắp hết hạn, export data
- Tạo database mới và import lại

## Troubleshooting

### Lỗi "Could not connect to database"
- Kiểm tra URL có đúng không (copy từ Render)
- Kiểm tra database status phải là "Available"
- Thử dùng External URL (không phải Internal)

### Lỗi "SSL connection required"
Thêm `?sslmode=require` vào cuối URL:
```
postgresql://user:pass@host:5432/db?sslmode=require
```

### Prisma migrate bị lỗi
```powershell
# Reset migrations (xóa hết data)
npx prisma migrate reset

# Hoặc push schema trực tiếp (không tạo migration files)
npx prisma db push
```

## Security Tips

🔒 **KHÔNG COMMIT file `.env` lên GitHub!**

File `.gitignore` đã có `.env` rồi, nhưng cần kiểm tra:
- Không share DATABASE_URL công khai
- Không commit password vào code

---

## Quick Commands Summary

```powershell
# Tạo migrations
cd backend
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate

# Xem database
npx prisma studio

# Reset database (xóa hết data)
npx prisma migrate reset

# Push schema không tạo migration
npx prisma db push
```

---

**Sau khi hoàn thành, bạn đã có:**
✅ PostgreSQL database trên Render (free)
✅ Connection string trong `.env`
✅ Sẵn sàng chạy app!
