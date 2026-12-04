import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Complaint from '@/models/Complaint';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';
import { addComplaintHistory, createNotification } from '@/lib/notifications';

export async function POST() {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!['admin', 'warden'].includes(tokenUser.role)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    await connectDB();

    const deadlineHours = {
      urgent: 24,
      high: 48,
      medium: 72,
      low: 120,
    };

    const complaints = await Complaint.find({
      status: { $ne: 'completed' },
    }).populate('hostel', 'name');

    let overdueCount = 0;
    for (const complaint of complaints) {
      if (tokenUser.role === 'warden' && tokenUser.hostel &&
          complaint.hostel._id.toString() !== tokenUser.hostel) {
        continue;
      }

      const deadline = new Date(
        complaint.createdAt.getTime() +
        deadlineHours[complaint.priority] * 60 * 60 * 1000
      );
      if (deadline >= new Date()) continue;

      overdueCount += 1;

      const wardens = await User.find({
        role: 'warden',
        hostel: complaint.hostel._id,
        approvalStatus: 'approved',
        isActive: true,
      });

      for (const warden of wardens) {
        await createNotification({
          recipientId: warden._id,
          title: 'Overdue Complaint',
          message: `Complaint "${complaint.title}" has exceeded its ${complaint.priority} priority deadline.`,
          type: 'complaint_overdue',
          complaintId: complaint._id,
        });
      }

      await addComplaintHistory({
        complaintId: complaint._id,
        performedById: tokenUser.userId,
        action: 'Overdue status identified',
      });
    }

    return NextResponse.json({ overdueCount });
  } catch (error) {
    console.error('Overdue check error:', error);
    return NextResponse.json({ error: 'Something went wrong', }, { status: 500 });
  }
}
