import mongoose from 'mongoose';

const ComplaintSchema = new mongoose.Schema(
  {
    // Short title of the problem
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    // Detailed description of the problem
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    // Category of the complaint
    category: {
      type: String,
      enum: ['Electrical', 'Plumbing', 'Carpentry', 'Masonry', 'Appliance', 'Cleaning', 'General Maintenance'],
      required: true,
    },
    // Current status of the complaint
    // pending → assigned → in-progress → completed
    status: {
      type: String,
      enum: ['pending', 'assigned', 'in-progress', 'completed', 'rejected'],
      default: 'pending',
    },
    // Priority set by the warden
    priority: {
      type: String,
      enum: ['urgent', 'high', 'medium', 'low'],
      default: 'medium',
    },
    // The student who submitted the complaint
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Which hostel the complaint is from
    hostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hostel',
      required: true,
    },
    // Room number where the problem is
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },
    // The technician assigned to fix this complaint
    assignedTechnician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Photos uploaded by the student when submitting
    photos: {
      type: [String], // Array of image URLs or file paths
      default: [],
    },
    // Photos uploaded by the technician after completing work
    completionPhotos: {
      type: [String],
      default: [],
    },
    // Notes added by the technician during/after work
    workNotes: {
      type: String,
      default: '',
    },
    // Scheduled date for maintenance (set by warden)
    scheduledDate: {
      type: Date,
      default: null,
    },
    // When the work was actually completed
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // createdAt and updatedAt
  }
);

const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', ComplaintSchema);

export default Complaint;
