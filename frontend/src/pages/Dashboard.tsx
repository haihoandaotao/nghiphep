import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserStatistics, getLeaveRequests } from '../api/api';
import type { Statistics, LeaveRequest } from '../api/api';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Statistics | null>(null);
  const [recentLeaves, setRecentLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [statsData, leavesData] = await Promise.all([
        getUserStatistics(user!.id),
        getLeaveRequests({})
      ]);
      setStats(statsData);
      setRecentLeaves(leavesData.slice(0, 5));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return <div className="loading">Đang tải...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Chào mừng, {user?.name}! 👋</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>Tổng số ngày phép</h3>
            <div className="stat-value">{stats?.totalAllowedDays || 0} ngày</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Đã sử dụng</h3>
            <div className="stat-value">{stats?.usedDays || 0} ngày</div>
          </div>
        </div>

        <div className="stat-card highlight">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <h3>Còn lại</h3>
            <div className="stat-value">{stats?.remainingDays || 0} ngày</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>Chờ duyệt</h3>
            <div className="stat-value">{stats?.statusCounts.PENDING || 0}</div>
          </div>
        </div>
      </div>

      <div className="recent-section">
        <h2>Đơn nghỉ phép gần đây</h2>
        {recentLeaves.length === 0 ? (
          <p className="empty-state">Chưa có đơn nghỉ phép nào</p>
        ) : (
          <div className="leaves-table">
            <table>
              <thead>
                <tr>
                  <th>Loại phép</th>
                  <th>Thời gian</th>
                  <th>Số ngày</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {recentLeaves.map((leave) => (
                  <tr key={leave.id}>
                    <td>{leave.leaveType}</td>
                    <td>
                      {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                    </td>
                    <td>{leave.totalDays} ngày</td>
                    <td>{getStatusBadge(leave.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
