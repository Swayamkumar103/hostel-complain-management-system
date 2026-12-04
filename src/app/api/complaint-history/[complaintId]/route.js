import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import ComplaintHistory from '@/models/ComplaintHistory';
import Complaint from '@/models/Complaint';
import { getCurrentUser } from '@/lib/auth';

// GET: Get the history timeline for a specific complaint
export async function GET(request, { params }) {
  try {
    const { complaintId } = await params;
    const tokenUser = await getCurrentUser();
    if (!tokenUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    // Check access: student can only see their own complaint history
    if (
      tokenUser.role === 'student' &&
      complaint.student.toString() !== tokenUser.userId
    ) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Technicians can only see history of complaints assigned to them
    if (
      tokenUser.role === 'technician' &&
      complaint.assignedTechnician?.toString() !== tokenUser.userId
    ) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get history, oldest first (to show as a timeline)
    const history = await ComplaintHistory.find({ complaint: complaintId })
      .populate('performedBy', 'name role')
      .sort({ createdAt: 1 });

    return NextResponse.json({ history });
  } catch (error) {
    console.error('Complaint history error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
