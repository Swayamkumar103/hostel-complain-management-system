import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Complaint from '@/models/Complaint';
import User from '@/models/User';
import Hostel from '@/models/Hostel';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    const now = new Date();

    // 1. Basic counts
    const totalComplaints = await Complaint.countDocuments({});
    const pendingComplaints = await Complaint.countDocuments({ status: 'pending' });
    const inProgressComplaints = await Complaint.countDocuments({ status: 'in-progress' });
    const completedComplaints = await Complaint.countDocuments({ status: 'completed' });
    const overdueComplaints = await Complaint.countDocuments({
      status: { $ne: 'completed' },
      scheduledDate: { $lt: now, $ne: null },
    });

    // 2. Category-wise complaints (simple MongoDB aggregate)
    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // 3. Hostel-wise complaints
    const hostelStatsRaw = await Complaint.aggregate([
      { $group: { _id: '$hostel', count: { $sum: 1 } } },
    ]);

    // Populate hostel names
    const hostelStats = await Promise.all(
      hostelStatsRaw.map(async (item) => {
        const h = await Hostel.findById(item._id).select('name');
        return {
          name: h ? h.name : 'Unknown',
          count: item.count,
        };
      })
    );

    // 4. Technician performance (total assigned vs completed)
    const technicians = await User.find({ role: 'technician', approvalStatus: 'approved' }).select('name specialization');
    const technicianPerformance = await Promise.all(
      technicians.map(async (tech) => {
        const assigned = await Complaint.countDocuments({ assignedTechnician: tech._id });
        const completed = await Complaint.countDocuments({ assignedTechnician: tech._id, status: 'completed' });
        return {
          name: tech.name,
          specialization: tech.specialization,
          assigned,
          completed,
        };
      })
    );

    // 5. Monthly complaints (last 6 months)
    const monthlyStats = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const startOfMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

      const count = await Complaint.countDocuments({
        createdAt: { $gte: startOfMonth, $lte: endOfMonth },
      });

      const monthName = startOfMonth.toLocaleString('default', { month: 'short' });
      monthlyStats.push({ month: monthName, count });
    }

    return NextResponse.json({
      summary: {
        totalComplaints,
        pendingComplaints,
        inProgressComplaints,
        completedComplaints,
        overdueComplaints,
      },
      categoryStats: categoryStats.map((c) => ({ category: c._id, count: c.count })),
      hostelStats,
      technicianPerformance,
      monthlyStats,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json({ error: 'Something went wrong fetching analytics' }, { status: 500 });
  }
}
