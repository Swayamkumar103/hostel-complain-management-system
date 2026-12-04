'use client';

import { useState, useEffect } from 'react';
import { FileText, AlertCircle, Bell, Plus, User } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import NotificationCard from '@/components/NotificationCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/student/dashboard', label: 'Dashboard', icon: FileText },
  { href: '/student/complaints', label: 'My Complaints', icon: AlertCircle },
  { href: '/student/complaints/new', label: 'New Complaint', icon: Plus },
  { href: '/student/notifications', label: 'Notifications', icon: Bell },
  { href: '/student/profile', label: 'My Profile', icon: User },
];

export default function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadNotifications() {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (res.ok) setNotifications(data.notifications || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function handleMarkRead(notificationId) {
    await fetch(`/api/notifications/${notificationId}`, { method: 'PUT' });
    setNotifications((prev) =>
      prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
    );
  }

  async function handleMarkAllRead() {
    await fetch('/api/notifications/mark-all-read', { method: 'PUT' });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout navItems={navItems} requiredRole="student">
      <PageHeader title="Notifications" subtitle={`${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="px-4 py-2 text-sm border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700"
          >
            Mark all as read
          </button>
        )}
      </PageHeader>

      {loading ? (
        <LoadingSpinner />
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Bell size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2 max-w-2xl">
          {notifications.map((n) => (
            <NotificationCard key={n._id} notification={n} onMarkRead={handleMarkRead} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
