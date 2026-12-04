import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Complaint from '@/models/Complaint';
import ComplaintHistory from '@/models/ComplaintHistory';
import { getCurrentUser } from '@/lib/auth';
import { addComplaintHistory, createNotification } from '@/lib/notifications';

// GET: Get a single complaint by ID
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();

    const complaint = await Complaint.findById(id)
      .populate('student', 'name email phone roomNumber')
      .populate('hostel', 'name type address')
      .populate('assignedTechnician', 'name email phone specialization');

    if (!complaint) return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });

    // Access control
    if (tokenUser.role === 'student' && complaint.student._id.toString() !== tokenUser.userId) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    if (
      tokenUser.role === 'technician' &&
      complaint.assignedTechnician?._id.toString() !== tokenUser.userId
    ) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    if (
      tokenUser.role === 'warden' &&
      tokenUser.hostel &&
      complaint.hostel._id.toString() !== tokenUser.hostel
    ) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json({ complaint });
  } catch (error) {
    console.error('Get complaint error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

// PUT: Update a complaint
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();

    const complaint = await Complaint.findById(id);
    if (!complaint) return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });

    const body = await request.json();

    // Warden or Admin: can set priority, assign technician, schedule date
    if (tokenUser.role === 'warden' || tokenUser.role === 'admin') {
      if (
        tokenUser.role === 'warden' &&
        tokenUser.hostel &&
        complaint.hostel.toString() !== tokenUser.hostel
      ) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }

      if (body.priority && body.priority !== complaint.priority) {
        await addComplaintHistory({
          complaintId: complaint._id,
          performedById: tokenUser.userId,
          action: `Priority changed to ${body.priority}`,
        });
        complaint.priority = body.priority;
      }

      if (body.assignedTechnicianId !== undefined) {
        const wasAssigned = !!complaint.assignedTechnician;
        const newTech = body.assignedTechnicianId || null;
        complaint.assignedTechnician = newTech;
        complaint.status = newTech ? 'assigned' : 'pending';

        await addComplaintHistory({
          complaintId: complaint._id,
          performedById: tokenUser.userId,
          action: newTech ? 'Technician assigned' : 'Technician unassigned',
        });

        // Notify technician if newly assigned
        if (newTech) {
          await createNotification({
            recipientId: newTech,
            title: 'New Job Assigned',
            message: `You have been assigned a new ${complaint.category} complaint.`,
            type: 'complaint_assigned',
            complaintId: complaint._id,
          });
          // Notify student
          await createNotification({
            recipientId: complaint.student,
            title: 'Technician Assigned',
            message: `A technician has been assigned to your complaint "${complaint.title}".`,
            type: 'complaint_assigned',
            complaintId: complaint._id,
          });
        }
      }
      if (body.scheduledDate !== undefined) {
        complaint.scheduledDate = body.scheduledDate || null;
        if (body.scheduledDate) {
          await addComplaintHistory({
            complaintId: complaint._id,
            performedById: tokenUser.userId,
            action: `Maintenance scheduled for ${new Date(body.scheduledDate).toLocaleDateString()}`,
          });
        }
      }
    }

    // Technician: can update status and work notes
    if (tokenUser.role === 'technician') {
      if (complaint.assignedTechnician?.toString() !== tokenUser.userId) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }

      if (body.status && body.status !== complaint.status) {
        const oldStatus = complaint.status;
        complaint.status = body.status;

        if (body.status === 'in-progress') {
          await addComplaintHistory({
            complaintId: complaint._id,
            performedById: tokenUser.userId,
            action: 'Work started',
          });
          // Notify student
          await createNotification({
            recipientId: complaint.student,
            title: 'Work Started',
            message: `The technician has started working on your complaint "${complaint.title}".`,
            type: 'work_started',
            complaintId: complaint._id,
          });
        }

        if (body.status === 'completed') {
          complaint.completedAt = new Date();
          await addComplaintHistory({
            complaintId: complaint._id,
            performedById: tokenUser.userId,
            action: 'Work completed',
          });
          // Notify student
          await createNotification({
            recipientId: complaint.student,
            title: 'Work Completed',
            message: `The maintenance work for "${complaint.title}" has been completed.`,
            type: 'work_completed',
            complaintId: complaint._id,
          });
        }
      }

      if (body.workNotes !== undefined) {
        complaint.workNotes = body.workNotes;
        if (body.workNotes) {
          await addComplaintHistory({
            complaintId: complaint._id,
            performedById: tokenUser.userId,
            action: 'Work notes added',
          });
        }
      }

      if (Array.isArray(body.completionPhotos)) {
        complaint.completionPhotos = body.completionPhotos.slice(0, 5);
        if (complaint.completionPhotos.length > 0) {
          await addComplaintHistory({
            complaintId: complaint._id,
            performedById: tokenUser.userId,
            action: 'Completion photographs added',
          });
        }
      }
    }

    await complaint.save();

    // Return the populated complaint
    const updated = await Complaint.findById(complaint._id)
      .populate('student', 'name email phone roomNumber')
      .populate('hostel', 'name type')
      .populate('assignedTechnician', 'name email phone specialization');

    return NextResponse.json({ complaint: updated });
  } catch (error) {
    console.error('Update complaint error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'student') {
      return NextResponse.json({ error: 'Only students can delete complaints' }, { status: 403 });
    }

    await connectDB();

    const complaint = await Complaint.findById(id);
    if (!complaint) return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    if (complaint.student.toString() !== tokenUser.userId) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    if (complaint.status !== 'pending') {
      return NextResponse.json({ error: 'Only pending complaints can be deleted' }, { status: 400 });
    }

    await ComplaintHistory.deleteMany({ complaint: id });
    await Complaint.findByIdAndDelete(id);

    return NextResponse.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Delete complaint error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
