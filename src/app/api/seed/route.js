import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Hostel from '@/models/Hostel';
import Complaint from '@/models/Complaint';
import Notification from '@/models/Notification';
import ComplaintHistory from '@/models/ComplaintHistory';

export async function GET() {
  try {
    await connectDB();

    // 1. Create or ensure Hostels exist
    let hostelA = await Hostel.findOne({ name: 'Block A - Aryabhatta Hostel' });
    if (!hostelA) {
      hostelA = await Hostel.create({
        name: 'Block A - Aryabhatta Hostel',
        type: 'Boys',
        totalRooms: 120,
        address: 'North Campus, Sector 4',
        description: 'Undergraduate boys hostel with Wi-Fi and solar water heating.',
      });
    }

    let hostelB = await Hostel.findOne({ name: 'Block B - Gargi Hostel' });
    if (!hostelB) {
      hostelB = await Hostel.create({
        name: 'Block B - Gargi Hostel',
        type: 'Girls',
        totalRooms: 100,
        address: 'East Campus, Sector 2',
        description: 'Undergraduate and postgraduate girls hostel.',
      });
    }

    // 2. Hash standard demo password
    const adminPassword = await bcrypt.hash('admin123', 12);
    const commonPassword = await bcrypt.hash('password123', 12);

    // 3. Admin Account - always ensure password is set to admin123
    let admin = await User.findOneAndUpdate(
      { email: 'admin@hostelfix.com' },
      {
        name: 'Super Admin',
        email: 'admin@hostelfix.com',
        password: adminPassword,
        phone: '+91 9999900001',
        role: 'admin',
        approvalStatus: 'approved',
        isActive: true,
      },
      { upsert: true, new: true }
    );

    // 4. Warden Account
    let warden = await User.findOneAndUpdate(
      { email: 'warden@hostelfix.com' },
      {
        name: 'Dr. Rajesh Sharma',
        email: 'warden@hostelfix.com',
        password: commonPassword,
        phone: '+91 9999900002',
        role: 'warden',
        approvalStatus: 'approved',
        hostel: hostelA._id,
        isActive: true,
      },
      { upsert: true, new: true }
    );
    hostelA.warden = warden._id;
    await hostelA.save();

    // 5. Technician Account (Electrical)
    let technician = await User.findOneAndUpdate(
      { email: 'electrician@hostelfix.com' },
      {
        name: 'Manoj Kumar',
        email: 'electrician@hostelfix.com',
        password: commonPassword,
        phone: '+91 9999900003',
        role: 'technician',
        specialization: 'Electrical',
        approvalStatus: 'approved',
        isActive: true,
      },
      { upsert: true, new: true }
    );

    // 6. Technician Account (Plumbing)
    let plumber = await User.findOneAndUpdate(
      { email: 'plumber@hostelfix.com' },
      {
        name: 'Suresh Patel',
        email: 'plumber@hostelfix.com',
        password: commonPassword,
        phone: '+91 9999900004',
        role: 'technician',
        specialization: 'Plumbing',
        approvalStatus: 'approved',
        isActive: true,
      },
      { upsert: true, new: true }
    );

    // 7. Student Account
    let student = await User.findOneAndUpdate(
      { email: 'student@hostelfix.com' },
      {
        name: 'Aarav Verma',
        email: 'student@hostelfix.com',
        password: commonPassword,
        phone: '+91 9999900005',
        role: 'student',
        approvalStatus: 'approved',
        hostel: hostelA._id,
        roomNumber: '204',
        isActive: true,
      },
      { upsert: true, new: true }
    );

    // 8. Sample Complaint for testing
    let sampleComplaint = await Complaint.findOne({ student: student._id });
    if (!sampleComplaint) {
      sampleComplaint = await Complaint.create({
        title: 'Ceiling fan regulator sparking and not working',
        description: 'The fan in room 204 produces a burning smell whenever turned on. The regulator sparks intermittently.',
        category: 'Electrical',
        status: 'assigned',
        priority: 'urgent',
        student: student._id,
        hostel: hostelA._id,
        roomNumber: '204',
        assignedTechnician: technician._id,
        scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });

      // Audit history
      await ComplaintHistory.create({
        complaint: sampleComplaint._id,
        performedBy: student._id,
        action: 'Complaint submitted',
        details: 'Category: Electrical',
      });
      await ComplaintHistory.create({
        complaint: sampleComplaint._id,
        performedBy: warden._id,
        action: 'Priority set to urgent and assigned to Manoj Kumar',
      });

      // Notification
      await Notification.create({
        recipient: student._id,
        title: 'Technician Assigned',
        message: 'Manoj Kumar (Electrical) has been assigned to your complaint.',
        type: 'complaint_assigned',
        complaintId: sampleComplaint._id,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully with demo accounts and data!',
      accounts: {
        admin: { email: 'admin@hostelfix.com', password: 'admin123', role: 'admin' },
        warden: { email: 'warden@hostelfix.com', password: 'password123', role: 'warden' },
        technician: { email: 'electrician@hostelfix.com', password: 'password123', role: 'technician' },
        student: { email: 'student@hostelfix.com', password: 'password123', role: 'student' },
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
