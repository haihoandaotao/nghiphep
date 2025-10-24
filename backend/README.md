# Leave Management System - Backend

Backend API cho hệ thống quản lý nghỉ phép sử dụng PostgreSQL trên Render.

## Công nghệ

- **Node.js** + **Express** + **TypeScript**
- **PostgreSQL** (Database trên Render)
- **Prisma** (ORM)
- **Google OAuth 2.0** (Authentication)
- **JWT** (Authorization)

## Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Tạo file `.env` từ `.env.example`:
```bash
copy .env.example .env
```

3. Cấu hình `.env`:
```env
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/leave_management?schema=public
JWT_SECRET=your-secret-key-here
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
FRONTEND_URL=http://localhost:3000
```

4. Khởi tạo database với Prisma:
```bash
npx prisma migrate dev --name init
npx prisma generate
```

5. (Optional) Mở Prisma Studio để quản lý database:
```bash
npm run prisma:studio
```

## Chạy Development

```bash
npm run dev
```

Server sẽ chạy tại `http://localhost:5000`

## Build Production

```bash
npm run build
npm start
```

## Deploy lên Render

### 1. Tạo PostgreSQL Database trên Render

1. Đăng nhập vào [Render.com](https://render.com)
2. Click **New +** → **PostgreSQL**
3. Đặt tên: `leave-management-db`
4. Chọn plan: **Free** (hoặc Paid nếu cần)
5. Click **Create Database**
6. Copy **Internal Database URL** hoặc **External Database URL**

### 2. Deploy Backend

1. Push code lên GitHub repository
2. Trên Render, click **New +** → **Web Service**
3. Connect GitHub repository
4. Cấu hình:
   - **Name**: `leave-management-api`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npx prisma generate && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Free (hoặc Paid)

5. Thêm Environment Variables:
   ```
   DATABASE_URL=<Internal Database URL từ bước 1>
   JWT_SECRET=<random-secret-key>
   GOOGLE_CLIENT_ID=<your-google-client-id>
   FRONTEND_URL=<URL của frontend sau khi deploy>
   ```

6. Click **Create Web Service**

### 3. Chạy Migrations trên Render

Sau khi deploy, vào **Shell** tab và chạy:
```bash
npx prisma migrate deploy
```

## API Endpoints

### Authentication
- `POST /api/auth/google` - Đăng nhập bằng Google
- `GET /api/auth/me` - Lấy thông tin user hiện tại

### Users
- `GET /api/users` - Lấy danh sách users (Admin)
- `GET /api/users/:userId/statistics` - Thống kê ngày phép
- `PATCH /api/users/:userId/role` - Cập nhật role (Admin)
- `PATCH /api/users/:userId/leave-days` - Cập nhật số ngày phép (Admin)

### Leave Requests
- `POST /api/leaves` - Tạo đơn nghỉ phép
- `GET /api/leaves` - Lấy danh sách đơn nghỉ phép
- `GET /api/leaves/:id` - Lấy chi tiết đơn nghỉ phép
- `PATCH /api/leaves/:id` - Duyệt/Từ chối đơn (Admin)
- `DELETE /api/leaves/:id` - Xóa đơn (chỉ đơn PENDING)
- `GET /api/leaves/admin/dashboard` - Dashboard statistics (Admin)

## Database Schema

### User
- id, email, name, googleId, avatar
- role: EMPLOYEE | ADMIN
- annualLeaveDays: Số ngày phép/năm (mặc định 12)

### LeaveRequest
- id, userId, leaveType, startDate, endDate, totalDays, reason
- status: PENDING | APPROVED | REJECTED
- approvedById, approvedAt, rejectionNote

## License

MIT
