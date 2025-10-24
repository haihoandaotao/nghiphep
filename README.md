# 🏖️ Hệ thống Quản lý Nghỉ Phép

Ứng dụng web quản lý nghỉ phép cho nhân viên và quản trị viên với đầy đủ tính năng.

## ✨ Tính năng

### Nhân viên
- ✅ Đăng nhập bằng Google OAuth 2.0
- ✅ Xem thống kê ngày phép (tổng, đã dùng, còn lại)
- ✅ Tạo đơn nghỉ phép mới
- ✅ Xem danh sách đơn nghỉ phép của mình
- ✅ Lọc theo trạng thái (Chờ duyệt, Đã duyệt, Không duyệt)
- ✅ Xóa đơn đang chờ duyệt

### Quản trị viên
- ✅ Xem tất cả đơn nghỉ phép
- ✅ Duyệt/Từ chối đơn nghỉ phép
- ✅ Xem danh sách nhân viên
- ✅ Thống kê tổng quan hệ thống

## 🛠️ Công nghệ

### Backend
- **Node.js** + **Express** + **TypeScript**
- **PostgreSQL** (Render Database)
- **Prisma ORM**
- **Google OAuth 2.0**
- **JWT Authentication**

### Frontend
- **React** + **TypeScript**
- **Vite**
- **React Router**
- **Axios**
- **@react-oauth/google**

## 📦 Cài đặt & Chạy

### 1. Cài đặt Backend

```bash
cd backend
npm install

# Tạo file .env
copy .env.example .env

# Cấu hình .env với thông tin database và Google Client ID
```

File `.env`:
```env
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/leave_management
JWT_SECRET=your-secret-key
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
FRONTEND_URL=http://localhost:3000
```

```bash
# Chạy migrations
npx prisma migrate dev

# Chạy server
npm run dev
```

### 2. Cài đặt Frontend

```bash
cd frontend
npm install

# Tạo file .env
copy .env.example .env
```

File `.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

```bash
# Chạy frontend
npm run dev
```

## 🚀 Deploy lên Render

### 1. Tạo PostgreSQL Database

1. Đăng nhập [Render.com](https://render.com)
2. **New +** → **PostgreSQL**
3. Chọn plan Free hoặc Paid
4. Copy **Internal Database URL**

### 2. Deploy Backend API

1. Push code lên GitHub
2. Trên Render: **New +** → **Web Service**
3. Connect repository
4. Cấu hình:
   - **Build Command**: `cd backend && npm install && npx prisma generate && npm run build`
   - **Start Command**: `cd backend && npm start`
   - **Environment Variables**:
     ```
     DATABASE_URL=<database_url_from_step_1>
     JWT_SECRET=<random_secret>
     GOOGLE_CLIENT_ID=<your_google_client_id>
     FRONTEND_URL=<frontend_url_after_deploy>
     ```

5. Sau khi deploy, vào **Shell** và chạy:
   ```bash
   cd backend && npx prisma migrate deploy
   ```

### 3. Deploy Frontend

**Cách 1: Deploy trên Render**
1. **New +** → **Static Site**
2. Connect repository
3. Cấu hình:
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Publish Directory**: `frontend/dist`
   - **Environment Variables**:
     ```
     VITE_API_URL=<backend_api_url>
     VITE_GOOGLE_CLIENT_ID=<your_google_client_id>
     ```

**Cách 2: Deploy trên Vercel**
1. Import project từ GitHub
2. Set Root Directory: `frontend`
3. Environment Variables tương tự

## 🔐 Cấu hình Google OAuth

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn project có sẵn
3. **APIs & Services** → **Credentials**
4. **Create Credentials** → **OAuth 2.0 Client ID**
5. Chọn **Web application**
6. Thêm Authorized redirect URIs:
   - `http://localhost:3000` (development)
   - `https://your-frontend-url.com` (production)
7. Copy **Client ID** và dùng cho cả backend và frontend

## 📁 Cấu trúc dự án

```
Nghi phep/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── leave.routes.ts
│   │   │   └── user.routes.ts
│   │   └── server.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── axios.ts
    │   │   └── api.ts
    │   ├── components/
    │   │   ├── Layout.tsx
    │   │   └── Layout.css
    │   ├── context/
    │   │   └── AuthContext.tsx
    │   ├── pages/
    │   │   ├── Login.tsx
    │   │   ├── Dashboard.tsx
    │   │   ├── LeaveRequests.tsx
    │   │   └── AdminPanel.tsx
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    └── vite.config.ts
```

## 📊 Database Schema

### User
- `id`: UUID (Primary Key)
- `email`: String (Unique)
- `name`: String
- `googleId`: String (Unique)
- `avatar`: String (Optional)
- `role`: Enum (EMPLOYEE | ADMIN)
- `annualLeaveDays`: Integer (Default: 12)

### LeaveRequest
- `id`: UUID (Primary Key)
- `userId`: UUID (Foreign Key → User)
- `leaveType`: Enum (ANNUAL | SICK | PERSONAL | UNPAID)
- `startDate`: DateTime
- `endDate`: DateTime
- `totalDays`: Float
- `reason`: String
- `status`: Enum (PENDING | APPROVED | REJECTED)
- `approvedById`: UUID (Foreign Key → User, Optional)
- `approvedAt`: DateTime (Optional)
- `rejectionNote`: String (Optional)

## 🔒 Bảo mật

- JWT tokens với expiration time
- Password không cần vì dùng Google OAuth
- Middleware authentication cho protected routes
- Role-based access control (RBAC)
- CORS configuration
- Environment variables cho sensitive data

## 📝 License

MIT

## 👤 Author

Hệ thống quản lý nghỉ phép - 2025
