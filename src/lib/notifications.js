import Notification from '@/models/Notification';
import ComplaintHistory from '@/models/ComplaintHistory';

// Create a notification for a user
export async function createNotification({ recipientId, title, message, type, complaintId = null }) {
  try {
    const notification = new Notification({
      recipient: recipientId,
      title,
      message,
      type,
      complaintId,
    });
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

// Add an entry to the complaint history
export async function addComplaintHistory({ complaintId, performedById, action, details = '' }) {
  try {
    const historyEntry = new ComplaintHistory({
      complaint: complaintId,
      performedBy: performedById,
      action,
      details,
    });
    await historyEntry.save();
    return historyEntry;
  } catch (error) {
    console.error('Error adding complaint history:', error);
  }
}
