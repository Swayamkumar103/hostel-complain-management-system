import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Hostel from '@/models/Hostel';

// GET: Return active hostels (no auth required - used in registration form)
export async function GET() {
  try {
    await connectDB();
    const hostels = await Hostel.find({ isActive: true }).select('name type').sort({ name: 1 });
    return NextResponse.json({ hostels });
  } catch (error) {
    return NextResponse.json({ error: 'Could not load hostels' }, { status: 500 });
  }
}
