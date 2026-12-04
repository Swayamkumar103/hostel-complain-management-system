import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';

// PUT: Update the current user's own profile
export async function PUT(request) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();

    const body = await request.json();

    // Only allow updating these safe fields — never role, email, password
    const allowedUpdates = {};
    if (body.name) allowedUpdates.name = body.name.trim();
    if (body.phone !== undefined) allowedUpdates.phone = body.phone;
    if (body.roomNumber !== undefined) allowedUpdates.roomNumber = body.roomNumber;
    if (body.specialization !== undefined) allowedUpdates.specialization = body.specialization;

    const updatedUser = await User.findByIdAndUpdate(
      tokenUser.userId,
      allowedUpdates,
      { new: true }
    ).select('-password');

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
