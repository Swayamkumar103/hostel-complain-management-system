import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    // Basic information
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    phone: {
      type: String,
      trim: true,
    },
    // Role determines what the user can do
    // student, technician, warden, admin
    role: {
      type: String,
      enum: ['student', 'technician', 'warden', 'admin'],
      required: true,
    },
    // Admin must approve technician and warden accounts before they can log in
    // Students are auto-approved when they register
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    // Which hostel this user belongs to (for students and wardens)
    hostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hostel',
      default: null,
    },
    // Room number for students
    roomNumber: {
      type: String,
      trim: true,
      default: '',
    },
    // Specialization is only used for technicians
    // e.g., Electrical, Plumbing, Carpentry
    specialization: {
      type: String,
      enum: ['Electrical', 'Plumbing', 'Carpentry', 'Masonry', 'Appliance', 'Cleaning', 'General Maintenance', ''],
      default: '',
    },
    // Profile photo URL (optional)
    profilePhoto: {
      type: String,
      default: '',
    },
    // Whether the account is active or deactivated by admin
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

// Prevent model from being re-compiled on hot-reload
const User = mongoose.models.User || mongoose.model('User', UserSchema);

export default User;
