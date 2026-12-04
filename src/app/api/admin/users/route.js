import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';

// GET: Get all users (with optional role filter)
export async function GET(request) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const approvalStatus = searchParams.get('approvalStatus');

    let filter = { role: { $ne: 'admin' } }; // Don't show other admins
    if (role) filter.role = role;
    if (approvalStatus) filter.approvalStatus = approvalStatus;

    const users = await User.find(filter)
      .select('-password')
      .populate('hostel', 'name')
      .sort({ createdAt: -1 });

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
