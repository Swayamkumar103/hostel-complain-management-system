import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema(
  {
    // The user who receives this notification
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Notification title
    title: {
      type: String,
      required: true,
    },
    // Notification message body
    message: {
      type: String,
      required: true,
    },
    // Type of notification for styling and filtering
    type: {
      type: String,
      enum: [
        'complaint_submitted',
        'complaint_assigned',
        'work_started',
        'work_completed',
        'account_approved',
        'account_rejected',
        'complaint_overdue',
        'priority_changed',
        'general',
      ],
      default: 'general',
    },
    // Link to the related complaint (if applicable)
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      default: null,
    },
    // Whether the user has read this notification
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);

export default Notification;
