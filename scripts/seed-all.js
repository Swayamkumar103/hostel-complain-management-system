const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split('\n').forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
        process.env[key] = val.trim();
      }
    });
  }
}

loadEnv();

const MONGODB_URI = process.env.MONGODB_URI;

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    password: String,
    phone: String,
    role: String,
    approvalStatus: String,
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel' },
    roomNumber: String,
    specialization: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const HostelSchema = new mongoose.Schema(
  {
    name: { type: String, unique: true },
    type: String,
    totalRooms: Number,
    address: String,
    warden: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    description: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const ComplaintSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    category: String,
    status: { type: String, default: 'pending' },
    priority: { type: String, default: 'medium' },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel' },
    roomNumber: String,
    assignedTechnician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    scheduledDate: Date,
    workNotes: String,
    completedAt: Date,
  },
  { timestamps: true }
);

const NotificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    title: String,
    message: String,
    type: String,
    complaintId: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ComplaintHistorySchema = new mongoose.Schema(
  {
    complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint' },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: String,
    details: String,
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Hostel = mongoose.models.Hostel || mongoose.model('Hostel', HostelSchema);
const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', ComplaintSchema);
const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
const ComplaintHistory = mongoose.models.ComplaintHistory || mongoose.model('ComplaintHistory', ComplaintHistorySchema);

async function seed() {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected!');

    // 1. Hostels
    const hostelA = await Hostel.findOneAndUpdate(
      { name: 'Block A - BH-1' },
      {
        name: 'Block A - BH-1',
        type: 'Boys',
        totalRooms: 120,
        address: 'North Campus, Sector 4',
        description: 'Undergraduate boys hostel with Wi-Fi and solar water heating.',
        isActive: true,
      },
      { upsert: true, returnDocument: 'after' }
    );

    const hostelB = await Hostel.findOneAndUpdate(
      { name: 'Block A - Gh-1' },
      {
        name: 'Block A - GH-1',
        type: 'Girls',
        totalRooms: 100,
        address: 'East Campus, Sector 2',
        description: 'Undergraduate and postgraduate girls hostel.',
        isActive: true,
      },
      { upsert: true, returnDocument: 'after' }
    );

    // 2. Passwords
    const adminPassword = await bcrypt.hash('admin123', 12);
    const commonPassword = await bcrypt.hash('password123', 12);

    // 3. Admin
    const admin = await User.findOneAndUpdate(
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
      { upsert: true, returnDocument: 'after' }
    );

    // 4. Warden
    const warden = await User.findOneAndUpdate(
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
      { upsert: true, returnDocument: 'after' }
    );

    await Hostel.findByIdAndUpdate(hostelA._id, { warden: warden._id });

    // 5. Electrician
    const technician = await User.findOneAndUpdate(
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
      { upsert: true, returnDocument: 'after' }
    );

    // 6. Plumber
    const plumber = await User.findOneAndUpdate(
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
      { upsert: true, returnDocument: 'after' }
    );

    // 7. Student
    const student = await User.findOneAndUpdate(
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
      { upsert: true, returnDocument: 'after' }
    );

    // 8. Sample Complaint
    let complaint = await Complaint.findOne({ student: student._id });
    if (!complaint) {
      complaint = await Complaint.create({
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

      await ComplaintHistory.create({
        complaint: complaint._id,
        performedBy: student._id,
        action: 'Complaint submitted',
        details: 'Category: Electrical',
      });

      await ComplaintHistory.create({
        complaint: complaint._id,
        performedBy: warden._id,
        action: 'Priority set to urgent and assigned to Manoj Kumar',
      });

      await Notification.create({
        recipient: student._id,
        title: 'Technician Assigned',
        message: 'Manoj Kumar (Electrical) has been assigned to your complaint.',
        type: 'complaint_assigned',
        complaintId: complaint._id,
      });
    }

    console.log('\n=============================================');
    console.log('✅ ALL DEMO DATA & ACCOUNTS ARE READY!');
    console.log('---------------------------------------------');
    console.log('👑 Admin:      admin@hostelfix.com       / admin123');
    console.log('🏢 Warden:     warden@hostelfix.com      / password123');
    console.log('⚡ Technician: electrician@hostelfix.com / password123');
    console.log('🎓 Student:    student@hostelfix.com     / password123');
    console.log('=============================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Error seeding data:', err.message);
    process.exit(1);
  }
}

seed();
