import { Router, Request, Response } from 'express';
import prisma from '../config/database';
import { authenticate, isAdmin } from '../middleware/auth.middleware';

const router = Router();

// Get all users (Admin only)
router.get('/', authenticate, isAdmin, async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        role: true,
        annualLeaveDays: true,
        createdAt: true
      }
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi lấy danh sách người dùng' });
  }
});

// Get user statistics
router.get('/:userId/statistics', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // Check permission
    if (req.user?.userId !== userId && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Không có quyền truy cập' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ error: 'Người dùng không tồn tại' });
    }

    // Calculate used leave days (only approved requests)
    const approvedLeaves = await prisma.leaveRequest.aggregate({
      where: {
        userId,
        status: 'APPROVED',
        startDate: {
          gte: new Date(new Date().getFullYear(), 0, 1) // Start of current year
        }
      },
      _sum: {
        totalDays: true
      }
    });

    const usedDays = approvedLeaves._sum.totalDays || 0;
    const remainingDays = user.annualLeaveDays - usedDays;

    // Get leave requests count by status
    const statusCounts = await prisma.leaveRequest.groupBy({
      by: ['status'],
      where: { userId },
      _count: true
    });

    const stats = {
      totalAllowedDays: user.annualLeaveDays,
      usedDays,
      remainingDays,
      statusCounts: statusCounts.reduce((acc, item) => {
        acc[item.status] = item._count;
        return acc;
      }, {} as Record<string, number>)
    };

    res.json(stats);
  } catch (error) {
    console.error('Statistics error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy thống kê' });
  }
});

// Update user role (Admin only)
router.patch('/:userId/role', authenticate, isAdmin, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['EMPLOYEE', 'ADMIN'].includes(role)) {
      return res.status(400).json({ error: 'Role không hợp lệ' });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role }
    });

    res.json({ message: 'Cập nhật role thành công', user });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi cập nhật role' });
  }
});

// Update annual leave days (Admin only)
router.patch('/:userId/leave-days', authenticate, isAdmin, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { annualLeaveDays } = req.body;

    if (typeof annualLeaveDays !== 'number' || annualLeaveDays < 0) {
      return res.status(400).json({ error: 'Số ngày phép không hợp lệ' });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { annualLeaveDays }
    });

    res.json({ message: 'Cập nhật số ngày phép thành công', user });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi cập nhật số ngày phép' });
  }
});

export default router;
