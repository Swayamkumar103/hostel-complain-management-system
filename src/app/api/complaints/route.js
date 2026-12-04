import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Complaint from '@/models/Complaint';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';
import { createNotification, addComplaintHistory } from '@/lib/notifications';

// GET: Fetch complaints based on who is logged in
export async function GET(request) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;
    const skip = (page - 1) * limit;

    // Build the filter based on role
    let filter = {};

    if (tokenUser.role === 'student') {
      // Students only see their own complaints
      filter.student = tokenUser.userId;
    } else if (tokenUser.role === 'technician') {
      // Technicians only see complaints assigned to them
      filter.assignedTechnician = tokenUser.userId;
    } else if (tokenUser.role === 'warden') {
      // Wardens manage complaints only for their assigned hostel
      if (tokenUser.hostel) filter.hostel = tokenUser.hostel;
    }
    // Wardens and admins see all complaints (no extra filter)

    if (status) filter.status = status;
    if (category) filter.category = category;

    const total = await Complaint.countDocuments(filter);
    const complaints = await Complaint.find(filter)
      .populate('student', 'name email roomNumber')
      .populate('hostel', 'name')
      .populate('assignedTechnician', 'name phone specialization')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return NextResponse.json({
      complaints,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Get complaints error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

// POST: Submit a new complaint (students only)
export async function POST(request) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'student') {
      return NextResponse.json({ error: 'Only students can submit complaints' }, { status: 403 });
    }

    await connectDB();

    const body = await request.json();
    const { title, description, category, hostelId, roomNumber, photos = [] } = body;

    if (!title || !description || !category || !hostelId || !roomNumber) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Create the complaint
    const complaint = new Complaint({
      title: title.trim(),
      description: description.trim(),
      category,
      hostel: hostelId,
      roomNumber: roomNumber.trim(),
      student: tokenUser.userId,
      status: 'pending',
      priority: 'medium',
      photos: Array.isArray(photos) ? photos.slice(0, 5) : [],
    });

    await complaint.save();

    // Add first entry to complaint history
    await addComplaintHistory({
      complaintId: complaint._id,
      performedById: tokenUser.userId,
      action: 'Complaint submitted',
      details: `Category: ${category}`,
    });

    // Notify the student
    await createNotification({
      recipientId: tokenUser.userId,
      title: 'Complaint Submitted',
      message: `Your complaint "${title}" has been submitted and is pending review.`,
      type: 'complaint_submitted',
      complaintId: complaint._id,
    });

    // Find wardens of this hostel and notify them
    const wardens = await User.find({ role: 'warden', hostel: hostelId, approvalStatus: 'approved' });
    for (const warden of wardens) {
      await createNotification({
        recipientId: warden._id,
        title: 'New Complaint Received',
        message: `A new ${category} complaint has been submitted for Room ${roomNumber}.`,
        type: 'complaint_submitted',
        complaintId: complaint._id,
      });
    }

    return NextResponse.json({ complaint }, { status: 201 });
  } catch (error) {
    console.error('Create complaint error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
