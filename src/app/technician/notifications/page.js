'use client';

import { useState, useEffect } from 'react';
import { Wrench, Clock, LayoutDashboard, User, Bell } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import NotificationCard from '@/components/NotificationCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/technician/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/technician/jobs', label: 'My Jobs', icon: Wrench },
  { href: '/technician/notifications', label: 'Notifications', icon: Bell },
  { href: '/technician/profile', label: 'My Profile', icon: User },
];

export default function TechnicianNotifications() {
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

  async function markRead(id) {
    await fetch(`/api/notifications/${id}`, { method: 'PUT' });
    setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
  }

  async function markAllRead() {
    await fetch('/api/notifications/mark-all-read', { method: 'PUT' });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout navItems={navItems} requiredRole="technician">
      <PageHeader title="Notifications" subtitle={`${unreadCount} unread`}>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="px-4 py-2 text-sm border text-black border-gray-200 rounded-xl hover:bg-gray-50">
            Mark all as read
          </button>
        )}
      </PageHeader>
      {loading ? <LoadingSpinner /> : (
        <div className="space-y-2 max-w-2xl">
          {notifications.map((n) => <NotificationCard key={n._id} notification={n} onMarkRead={markRead} />)}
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
