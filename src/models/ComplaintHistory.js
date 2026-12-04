import mongoose from 'mongoose';

const ComplaintHistorySchema = new mongoose.Schema(
  {
    // Which complaint this history record belongs to
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
    },
    // Who performed this action
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // What action was taken
    // e.g., 'Complaint submitted', 'Priority changed to High', 'Technician assigned'
    action: {
      type: String,
      required: true,
    },
    // Optional extra details about the action
    details: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true, // The createdAt timestamp tells us WHEN this action happened
  }
);

const ComplaintHistory =
  mongoose.models.ComplaintHistory || mongoose.model('ComplaintHistory', ComplaintHistorySchema);

export default ComplaintHistory;
