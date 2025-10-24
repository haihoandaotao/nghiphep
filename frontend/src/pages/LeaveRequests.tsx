import { useState, useEffect } from 'react';
import { getLeaveRequests, createLeaveRequest, deleteLeaveRequest } from '../api/api';
import type { LeaveRequest } from '../api/api';
import './LeaveRequests.css';

export default function LeaveRequests() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [filter, setFilter] = useState<string>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    leaveType: 'ANNUAL',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    loadLeaves();
  }, [filter]);

  const loadLeaves = async () => {
    try {
      const params = filter !== 'ALL' ? { status: filter } : {};
      const data = await getLeaveRequests(params);
      setLeaves(data);
    } catch (error) {
      console.error('Error loading leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const totalDays = calculateDays();
      await createLeaveRequest({
        ...formData,
        totalDays
      });
      alert('Tạo đơn nghỉ phép thành công!');
      setShowModal(false);
      setFormData({ leaveType: 'ANNUAL', startDate: '', endDate: '', reason: '' });
      loadLeaves();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Có lỗi xảy ra');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa đơn này?')) return;
    try {
      await deleteLeaveRequest(id);
      alert('Xóa đơn thành công!');
      loadLeaves();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Không thể xóa đơn này');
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

  return (
    <div className="leave-requests">
      <div className="page-header">
        <h1>Đơn nghỉ phép của tôi</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          + Tạo đơn mới
        </button>
      </div>

      <div className="filter-bar">
        <button 
          className={filter === 'ALL' ? 'active' : ''} 
          onClick={() => setFilter('ALL')}
        >
          Tất cả
        </button>
        <button 
          className={filter === 'PENDING' ? 'active' : ''} 
          onClick={() => setFilter('PENDING')}
        >
          Chờ duyệt
        </button>
        <button 
          className={filter === 'APPROVED' ? 'active' : ''} 
          onClick={() => setFilter('APPROVED')}
        >
          Đã duyệt
        </button>
        <button 
          className={filter === 'REJECTED' ? 'active' : ''} 
          onClick={() => setFilter('REJECTED')}
        >
          Không duyệt
        </button>
      </div>

      {loading ? (
        <div className="loading">Đang tải...</div>
      ) : leaves.length === 0 ? (
        <div className="empty-state">Không có đơn nghỉ phép nào</div>
      ) : (
        <div className="leaves-list">
          {leaves.map((leave) => (
            <div key={leave.id} className="leave-card">
              <div className="leave-header">
                <div>
                  <span className="leave-type">{leave.leaveType}</span>
                  {getStatusBadge(leave.status)}
                </div>
                {leave.status === 'PENDING' && (
                  <button 
                    onClick={() => handleDelete(leave.id)} 
                    className="btn-delete"
                  >
                    Xóa
                  </button>
                )}
              </div>
              <div className="leave-body">
                <p><strong>Thời gian:</strong> {formatDate(leave.startDate)} - {formatDate(leave.endDate)}</p>
                <p><strong>Số ngày:</strong> {leave.totalDays} ngày</p>
                <p><strong>Lý do:</strong> {leave.reason}</p>
                {leave.rejectionNote && (
                  <p className="rejection-note"><strong>Ghi chú:</strong> {leave.rejectionNote}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Tạo đơn nghỉ phép</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Loại phép</label>
                <select 
                  value={formData.leaveType}
                  onChange={(e) => setFormData({...formData, leaveType: e.target.value})}
                  required
                >
                  <option value="ANNUAL">Nghỉ phép năm</option>
                  <option value="SICK">Nghỉ ốm</option>
                  <option value="PERSONAL">Nghỉ cá nhân</option>
                  <option value="UNPAID">Nghỉ không lương</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Ngày bắt đầu</label>
                  <input 
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Ngày kết thúc</label>
                  <input 
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    required
                  />
                </div>
              </div>

              {formData.startDate && formData.endDate && (
                <p className="days-info">Số ngày: <strong>{calculateDays()} ngày</strong></p>
              )}

              <div className="form-group">
                <label>Lý do</label>
                <textarea 
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  rows={4}
                  required
                  placeholder="Nhập lý do nghỉ phép..."
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Hủy
                </button>
                <button type="submit" className="btn-primary">
                  Gửi đơn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
