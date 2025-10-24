import api from './axios';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'EMPLOYEE' | 'ADMIN';
  annualLeaveDays: number;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  leaveType: 'ANNUAL' | 'SICK' | 'PERSONAL' | 'UNPAID';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedById?: string;
  approvedAt?: string;
  rejectionNote?: string;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  approvedBy?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface Statistics {
  totalAllowedDays: number;
  usedDays: number;
  remainingDays: number;
  statusCounts: {
    PENDING?: number;
    APPROVED?: number;
    REJECTED?: number;
  };
}

// Auth
export const loginWithGoogle = async (token: string) => {
  const response = await api.post('/auth/google', { token });
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get<User>('/auth/me');
  return response.data;
};

// Leave Requests
export const createLeaveRequest = async (data: {
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
}) => {
  const response = await api.post<LeaveRequest>('/leaves', data);
  return response.data;
};

export const getLeaveRequests = async (params?: { status?: string; userId?: string }) => {
  const response = await api.get<LeaveRequest[]>('/leaves', { params });
  return response.data;
};

export const updateLeaveRequest = async (id: string, data: {
  status: 'APPROVED' | 'REJECTED';
  rejectionNote?: string;
}) => {
  const response = await api.patch<LeaveRequest>(`/leaves/${id}`, data);
  return response.data;
};

export const deleteLeaveRequest = async (id: string) => {
  const response = await api.delete(`/leaves/${id}`);
  return response.data;
};

// Statistics
export const getUserStatistics = async (userId: string) => {
  const response = await api.get<Statistics>(`/users/${userId}/statistics`);
  return response.data;
};

// Admin
export const getAllUsers = async () => {
  const response = await api.get<User[]>('/users');
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get('/leaves/admin/dashboard');
  return response.data;
};

export const updateUserRole = async (userId: string, role: 'EMPLOYEE' | 'ADMIN') => {
  const response = await api.patch(`/users/${userId}/role`, { role });
  return response.data;
};

export const updateUserLeaveDays = async (userId: string, annualLeaveDays: number) => {
  const response = await api.patch(`/users/${userId}/leave-days`, { annualLeaveDays });
  return response.data;
};
