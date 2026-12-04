'use client';

import { useState, useEffect } from 'react';
import { FileText, Users, Wrench, Clock, LayoutDashboard, Bell } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import NotificationCard from '@/components/NotificationCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/warden/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/warden/complaints', label: 'All Complaints', icon: FileText },
  { href: '/warden/technicians', label: 'Technicians', icon: Users },
  { href: '/warden/notifications', label: 'Notifications', icon: Bell },
  { href: '/warden/profile', label: 'My Profile', icon: Wrench },
];

export default function WardenNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (res.ok) setNotifications(data.notifications || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function handleMarkRead(id) {
    await fetch(`/api/notifications/${id}`, { method: 'PUT' });
    setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
  }

  async function handleMarkAllRead() {
    await fetch('/api/notifications/mark-all-read', { method: 'PUT' });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout navItems={navItems} requiredRole="warden">
      <PageHeader title="Notifications" subtitle={`${unreadCount} unread`}>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="px-4 py-2 text-sm border border-gray-200 rounded-xl hover:bg-gray-50">
            Mark all as read
          </button>
        )}
      </PageHeader>
      {loading ? <LoadingSpinner /> : (
        <div className="space-y-2 max-w-2xl">
          {notifications.map((n) => <NotificationCard key={n._id} notification={n} onMarkRead={handleMarkRead} />)}
          {notifications.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <Bell size={40} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-400">No notifications yet</p>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
