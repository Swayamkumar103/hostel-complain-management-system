import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Hostel from '@/models/Hostel';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';

// PUT: Update hostel details (name, type, warden, etc.)
export async function PUT(request, { params }) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    const body = await request.json();
    const hostel = await Hostel.findById(params.id);
    if (!hostel) return NextResponse.json({ error: 'Hostel not found' }, { status: 404 });

    // Update allowed fields
    if (body.name) hostel.name = body.name.trim();
    if (body.type) hostel.type = body.type;
    if (body.totalRooms !== undefined) hostel.totalRooms = body.totalRooms;
    if (body.address !== undefined) hostel.address = body.address;
    if (body.description !== undefined) hostel.description = body.description;
    if (body.isActive !== undefined) hostel.isActive = body.isActive;

    // Assign warden to hostel
    if (body.wardenId !== undefined) {
      const oldWardenId = hostel.warden;
      hostel.warden = body.wardenId || null;

      // Also update the warden user's hostel field
      if (body.wardenId) {
        await User.findByIdAndUpdate(body.wardenId, { hostel: hostel._id });
      }
      // Remove hostel from old warden if there was one
      if (oldWardenId && oldWardenId.toString() !== body.wardenId) {
        await User.findByIdAndUpdate(oldWardenId, { hostel: null });
      }
    }

    await hostel.save();
    const updated = await Hostel.findById(hostel._id).populate('warden', 'name email');
    return NextResponse.json({ hostel: updated });
  } catch (error) {
    console.error('Update hostel error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

// DELETE: Remove a hostel
export async function DELETE(request, { params }) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    await Hostel.findByIdAndDelete(params.id);
    return NextResponse.json({ message: 'Hostel deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
