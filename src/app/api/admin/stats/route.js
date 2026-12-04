import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Complaint from '@/models/Complaint';
import Hostel from '@/models/Hostel';
import { getCurrentUser } from '@/lib/auth';

// GET: Admin dashboard stats
export async function GET() {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    // Run all count queries in parallel for speed
    const [
      totalUsers,
      totalStudents,
      totalTechnicians,
      totalWardens,
      totalHostels,
      totalComplaints,
      pendingComplaints,
      completedComplaints,
      pendingApprovals,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'technician' }),
      User.countDocuments({ role: 'warden' }),
      Hostel.countDocuments({ isActive: true }),
      Complaint.countDocuments({}),
      Complaint.countDocuments({ status: 'pending' }),
      Complaint.countDocuments({ status: 'completed' }),
      User.countDocuments({ approvalStatus: 'pending', role: { $ne: 'admin' } }),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalStudents,
        totalTechnicians,
        totalWardens,
        totalHostels,
        totalComplaints,
        pendingComplaints,
        completedComplaints,
        pendingApprovals,
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
