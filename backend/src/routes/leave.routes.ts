import { Router, Request, Response } from 'express';
import prisma from '../config/database';
import { authenticate, isAdmin } from '../middleware/auth.middleware';

const router = Router();

// Create leave request
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { leaveType, startDate, endDate, totalDays, reason } = req.body;
    const userId = req.user!.userId;

    // Validation
    if (!leaveType || !startDate || !endDate || !totalDays || !reason) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ error: 'Ngày bắt đầu phải trước ngày kết thúc' });
    }

    // Check remaining leave days
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const approvedLeaves = await prisma.leaveRequest.aggregate({
      where: {
        userId,
        status: 'APPROVED',
        startDate: {
          gte: new Date(new Date().getFullYear(), 0, 1)
        }
      },
      _sum: { totalDays: true }
    });

    const usedDays = approvedLeaves._sum.totalDays || 0;
    const remainingDays = user!.annualLeaveDays - usedDays;

    if (totalDays > remainingDays) {
      return res.status(400).json({ 
        error: `Không đủ ngày phép. Còn lại: ${remainingDays} ngày` 
      });
    }

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        userId,
        leaveType,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        totalDays,
        reason,
        status: 'PENDING'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json(leaveRequest);
  } catch (error) {
    console.error('Create leave request error:', error);
    res.status(500).json({ error: 'Lỗi khi tạo đơn nghỉ phép' });
  }
});

// Get leave requests
router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { status, userId } = req.query;
    const currentUser = req.user!;

    let where: any = {};

    // If not admin, only show own requests
    if (currentUser.role !== 'ADMIN') {
      where.userId = currentUser.userId;
    } else if (userId) {
      where.userId = userId as string;
    }

    if (status) {
      where.status = status;
    }

    const leaveRequests = await prisma.leaveRequest.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(leaveRequests);
  } catch (error) {
    console.error('Get leave requests error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách đơn nghỉ phép' });
  }
});

// Get single leave request
router.get('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!leaveRequest) {
      return res.status(404).json({ error: 'Không tìm thấy đơn nghỉ phép' });
    }

    // Check permission
    if (req.user!.role !== 'ADMIN' && leaveRequest.userId !== req.user!.userId) {
      return res.status(403).json({ error: 'Không có quyền truy cập' });
    }

    res.json(leaveRequest);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi lấy thông tin đơn nghỉ phép' });
  }
});

// Update leave request (Admin only - Approve/Reject)
router.patch('/:id', authenticate, isAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, rejectionNote } = req.body;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!leaveRequest) {
      return res.status(404).json({ error: 'Không tìm thấy đơn nghỉ phép' });
    }

    if (leaveRequest.status !== 'PENDING') {
      return res.status(400).json({ error: 'Đơn này đã được xử lý' });
    }

    // If approving, check if user has enough leave days
    if (status === 'APPROVED') {
      const approvedLeaves = await prisma.leaveRequest.aggregate({
        where: {
          userId: leaveRequest.userId,
          status: 'APPROVED',
          startDate: {
            gte: new Date(new Date().getFullYear(), 0, 1)
          }
        },
        _sum: { totalDays: true }
      });

      const usedDays = approvedLeaves._sum.totalDays || 0;
      const remainingDays = leaveRequest.user.annualLeaveDays - usedDays;

      if (leaveRequest.totalDays > remainingDays) {
        return res.status(400).json({ 
          error: `Người dùng không đủ ngày phép. Còn lại: ${remainingDays} ngày` 
        });
      }
    }

    const updatedRequest = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status,
        approvedById: req.user!.userId,
        approvedAt: new Date(),
        rejectionNote: status === 'REJECTED' ? rejectionNote : null
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.json(updatedRequest);
  } catch (error) {
    console.error('Update leave request error:', error);
    res.status(500).json({ error: 'Lỗi khi cập nhật đơn nghỉ phép' });
  }
});

// Delete leave request (Own request only, and only if PENDING)
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id }
    });

    if (!leaveRequest) {
      return res.status(404).json({ error: 'Không tìm thấy đơn nghỉ phép' });
    }

    // Only owner can delete, and only if PENDING
    if (leaveRequest.userId !== req.user!.userId) {
      return res.status(403).json({ error: 'Không có quyền xóa đơn này' });
    }

    if (leaveRequest.status !== 'PENDING') {
      return res.status(400).json({ error: 'Chỉ có thể xóa đơn đang chờ duyệt' });
    }

    await prisma.leaveRequest.delete({
      where: { id }
    });

    res.json({ message: 'Xóa đơn nghỉ phép thành công' });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi xóa đơn nghỉ phép' });
  }
});

// Get dashboard statistics (Admin only)
router.get('/admin/dashboard', authenticate, isAdmin, async (req: Request, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    
    const pendingRequests = await prisma.leaveRequest.count({
      where: { status: 'PENDING' }
    });

    const approvedThisMonth = await prisma.leaveRequest.count({
      where: {
        status: 'APPROVED',
        approvedAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      }
    });

    const recentRequests = await prisma.leaveRequest.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      }
    });

    res.json({
      totalUsers,
      pendingRequests,
      approvedThisMonth,
      recentRequests
    });
  } catch (error) {
    console.error('Dashboard statistics error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy thống kê' });
  }
});

export default router;
