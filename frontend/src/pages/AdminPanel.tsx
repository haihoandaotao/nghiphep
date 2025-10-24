import { useState, useEffect } from 'react';
import { getLeaveRequests, updateLeaveRequest, getAllUsers } from '../api/api';
import type { LeaveRequest, User } from '../api/api';
import './AdminPanel.css';

export default function AdminPanel() {
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [allLeaves, setAllLeaves] = useState<LeaveRequest[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'all' | 'users'>('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pending, all, usersData] = await Promise.all([
        getLeaveRequests({ status: 'PENDING' }),
        getLeaveRequests({}),
        getAllUsers()
      ]);
      setPendingLeaves(pending);
      setAllLeaves(all);
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (id: string, status: 'APPROVED' | 'REJECTED', rejectionNote?: string) => {
    try {
      await updateLeaveRequest(id, { status, rejectionNote });
      alert(`${status === 'APPROVED' ? 'Đã duyệt' : 'Đã từ chối'} đơn thành công!`);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Có lỗi xảy ra');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      PENDING: { text: 'Chờ duyệt', class: 'status-pending' },
      APPROVED: { text: 'Đã duyệt', class: 'status-approved' },
      REJECTED: { text: 'Không duyệt', class: 'status-rejected' }
    };
    const badge = badges[status as keyof typeof badges] || badges.PENDING;
    return <span className={`status-badge ${badge.class}`}>{badge.text}</span>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const renderPendingLeaves = () => (
    <div className="leaves-list">
      {pendingLeaves.length === 0 ? (
        <div className="empty-state">Không có đơn chờ duyệt</div>
      ) : (
        pendingLeaves.map((leave) => (
          <div key={leave.id} className="leave-card">
            <div className="leave-header">
              <div className="user-info">
                <img 
                  src={leave.user?.avatar || 'https://via.placeholder.com/40'} 
                  alt={leave.user?.name}
                  className="user-avatar"
                />
                <div>
                  <h3>{leave.user?.name}</h3>
                  <p>{leave.user?.email}</p>
                </div>
              </div>
              <span className="leave-type">{leave.leaveType}</span>
            </div>
            <div className="leave-body">
              <p><strong>Thời gian:</strong> {formatDate(leave.startDate)} - {formatDate(leave.endDate)}</p>
              <p><strong>Số ngày:</strong> {leave.totalDays} ngày</p>
              <p><strong>Lý do:</strong> {leave.reason}</p>
              <p><strong>Ngày tạo:</strong> {formatDate(leave.createdAt)}</p>
            </div>
            <div className="leave-actions">
              <button 
                onClick={() => handleApproveReject(leave.id, 'APPROVED')}
                className="btn-approve"
              >
                ✓ Duyệt
              </button>
              <button 
                onClick={() => {
                  const note = prompt('Nhập lý do từ chối:');
                  if (note) handleApproveReject(leave.id, 'REJECTED', note);
                }}
                className="btn-reject"
              >
                ✗ Từ chối
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderAllLeaves = () => (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            <th>Nhân viên</th>
            <th>Loại phép</th>
            <th>Thời gian</th>
            <th>Số ngày</th>
            <th>Trạng thái</th>
            <th>Người duyệt</th>
          </tr>
        </thead>
        <tbody>
          {allLeaves.map((leave) => (
            <tr key={leave.id}>
              <td>
                <div className="user-cell">
                  <img 
                    src={leave.user?.avatar || 'https://via.placeholder.com/32'} 
                    alt={leave.user?.name}
                  />
                  <span>{leave.user?.name}</span>
                </div>
              </td>
              <td>{leave.leaveType}</td>
              <td>{formatDate(leave.startDate)} - {formatDate(leave.endDate)}</td>
              <td>{leave.totalDays} ngày</td>
              <td>{getStatusBadge(leave.status)}</td>
              <td>{leave.approvedBy?.name || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderUsers = () => (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            <th>Nhân viên</th>
            <th>Email</th>
            <th>Role</th>
            <th>Số ngày phép/năm</th>
            <th>Ngày tham gia</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <div className="user-cell">
                  <img 
                    src={user.avatar || 'https://via.placeholder.com/32'} 
                    alt={user.name}
                  />
                  <span>{user.name}</span>
                </div>
              </td>
              <td>{user.email}</td>
              <td>
                <span className={`role-badge ${user.role.toLowerCase()}`}>
                  {user.role}
                </span>
              </td>
              <td>{user.annualLeaveDays} ngày</td>
              <td>{formatDate(user.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (loading) {
    return <div className="loading">Đang tải...</div>;
  }

  return (
    <div className="admin-panel">
      <h1>🛡️ Quản trị hệ thống</h1>

      <div className="tabs">
        <button 
          className={activeTab === 'pending' ? 'active' : ''}
          onClick={() => setActiveTab('pending')}
        >
          Chờ duyệt ({pendingLeaves.length})
        </button>
        <button 
          className={activeTab === 'all' ? 'active' : ''}
          onClick={() => setActiveTab('all')}
        >
          Tất cả đơn ({allLeaves.length})
        </button>
        <button 
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          Nhân viên ({users.length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'pending' && renderPendingLeaves()}
        {activeTab === 'all' && renderAllLeaves()}
        {activeTab === 'users' && renderUsers()}
      </div>
    </div>
  );
}
