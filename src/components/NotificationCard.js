import { Bell, CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react';

export default function NotificationCard({ notification, onMarkRead }) {
  // Choose icon and color based on notification type
  function getTypeConfig(type) {
    const configs = {
      complaint_submitted: { Icon: Bell, color: '#5038FF', bg: '#EEF2FF' },
      complaint_assigned: { Icon: Info, color: '#3B82F6', bg: '#EFF6FF' },
      work_started: { Icon: Info, color: '#8B5CF6', bg: '#F5F3FF' },
      work_completed: { Icon: CheckCircle, color: '#059669', bg: '#ECFDF5' },
      account_approved: { Icon: CheckCircle, color: '#059669', bg: '#ECFDF5' },
      account_rejected: { Icon: XCircle, color: '#DC2626', bg: '#FEF2F2' },
      complaint_overdue: { Icon: AlertTriangle, color: '#F59E0B', bg: '#FFFBEB' },
    };
    return configs[type] || { Icon: Bell, color: '#64748B', bg: '#F8FAFC' };
  }

  const { Icon, color, bg } = getTypeConfig(notification.type);

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
        notification.isRead ? 'bg-white border-gray-100' : 'border-blue-100'
      }`}
      style={!notification.isRead ? { backgroundColor: '#F0F4FF' } : {}}
    >
      {/* Icon */}
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ backgroundColor: bg }}
      >
        <Icon size={16} style={{ color }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900">{notification.title}</p>
        <p className="text-xs text-gray-500 mt-0.5">{notification.message}</p>
        <p className="text-xs text-gray-400 mt-1">{formatDate(notification.createdAt)}</p>
      </div>

      {/* Mark as read button */}
      {!notification.isRead && onMarkRead && (
        <button
          onClick={() => onMarkRead(notification._id)}
          className="flex-shrink-0 text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          Mark read
        </button>
      )}
    </div>
  );
}
