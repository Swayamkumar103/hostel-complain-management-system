import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';

// PUT: Approve or reject a user, or update isActive
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    const body = await request.json();
    const user = await User.findById(id);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // Update approval status
    if (body.approvalStatus) {
      user.approvalStatus = body.approvalStatus;

      if (body.approvalStatus === 'approved') {
        await createNotification({
          recipientId: user._id,
          title: 'Account Approved',
          message: 'Your account has been approved. You can now log in to HostelFix.',
          type: 'account_approved',
        });
      }
      if (body.approvalStatus === 'rejected') {
        await createNotification({
          recipientId: user._id,
          title: 'Account Rejected',
          message: 'Your account registration has been rejected. Please contact the administrator.',
          type: 'account_rejected',
        });
      }
    }

    // Toggle active status
    if (body.isActive !== undefined) {
      user.isActive = body.isActive;
    }

    // Assign hostel to warden
    if (body.hostelId !== undefined) {
      user.hostel = body.hostelId || null;
    }

    await user.save();

    const updated = await User.findById(user._id).select('-password').populate('hostel', 'name');
    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

// DELETE: Deactivate (soft delete) a user
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    await User.findByIdAndUpdate(id, { isActive: false });
    return NextResponse.json({ message: 'User deactivated successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
