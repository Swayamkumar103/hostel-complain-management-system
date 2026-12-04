import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Hostel from '@/models/Hostel';
import { getCurrentUser } from '@/lib/auth';

// GET: Get all hostels (admin view with warden info)
export async function GET() {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    const hostels = await Hostel.find({})
      .populate('warden', 'name email')
      .sort({ name: 1 });

    return NextResponse.json({ hostels });
  } catch (error) {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

// POST: Create a new hostel
export async function POST(request) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (tokenUser.role !== 'admin') return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    await connectDB();

    const body = await request.json();
    const { name, type, totalRooms, address, description } = body;

    if (!name || !type) {
      return NextResponse.json({ error: 'Name and type are required' }, { status: 400 });
    }

    const hostel = new Hostel({
      name: name.trim(),
      type,
      totalRooms: totalRooms || 0,
      address: address || '',
      description: description || '',
    });

    await hostel.save();
    return NextResponse.json({ hostel }, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ error: 'A hostel with this name already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
