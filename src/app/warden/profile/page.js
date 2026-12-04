'use client';

import { useState, useEffect } from 'react';
import { FileText, Users, Wrench, Clock, LayoutDashboard, Bell, Save } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import PageHeader from '@/components/PageHeader';
import LoadingSpinner from '@/components/LoadingSpinner';

const navItems = [
  { href: '/warden/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/warden/complaints', label: 'All Complaints', icon: FileText },
  { href: '/warden/technicians', label: 'Technicians', icon: Users },
  { href: '/warden/notifications', label: 'Notifications', icon: Bell },
  { href: '/warden/profile', label: 'My Profile', icon: Wrench },
];

export default function WardenProfile() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        setFormData({ name: data.user.name || '', phone: data.user.phone || '' });
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setMessage({ text: res.ok ? 'Profile updated!' : (data.error || 'Failed'), type: res.ok ? 'success' : 'error' });
    } catch {
      setMessage({ text: 'Something went wrong', type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <DashboardLayout navItems={navItems} requiredRole="warden"><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout navItems={navItems} requiredRole="warden">
      <PageHeader title="My Profile" subtitle="Update your personal information" />
      <div className="max-w-lg">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold" style={{ backgroundColor: '#5038FF' }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">{user?.name}</p>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <span className="inline-block mt-1 px-2.5 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">Warden</span>
            </div>
          </div>

          {message.text && (
            <div className={`mb-5 p-3 rounded-xl border text-sm ${message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Assigned Hostel</label>
              <input type="text" value={user?.hostel?.name || 'Not assigned yet'} disabled className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-gray-50 text-gray-900 cursor-not-allowed" />
            </div>
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: '#5038FF' }}>
              <Save size={15} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
