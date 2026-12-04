import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Notification from '@/models/Notification';
import { getCurrentUser } from '@/lib/auth';

// GET: Fetch all notifications for the current user
export async function GET(request) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    // Get all notifications for this user, newest first
    const notifications = await Notification.find({ recipient: tokenUser.userId })
      .sort({ createdAt: -1 })
      .limit(50); // Limit to last 50

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
