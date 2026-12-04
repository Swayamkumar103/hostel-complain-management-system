import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Complaint from '@/models/Complaint';
import { getCurrentUser } from '@/lib/auth';

// GET: Get all approved technicians with their active job count
// Used by warden when assigning technicians to complaints
export async function GET() {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (!['warden', 'admin'].includes(tokenUser.role)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    await connectDB();

    const technicians = await User.find({
      role: 'technician',
      approvalStatus: 'approved',
      isActive: true,
    }).select('name email phone specialization');

    // Count active jobs for each technician
    const techsWithWorkload = await Promise.all(
      technicians.map(async (tech) => {
        const activeJobs = await Complaint.countDocuments({
          assignedTechnician: tech._id,
          status: { $in: ['assigned', 'in-progress'] },
        });
        return { ...tech.toObject(), activeJobs };
      })
    );

    return NextResponse.json({ technicians: techsWithWorkload });
  } catch (error) {
    console.error('Get technicians error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
