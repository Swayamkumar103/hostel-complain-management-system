'use client';

import { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, Building2, FileText,
  UserCheck, Check, X, Clock, Mail, Phone, Wrench, BarChart3
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Manage Users', icon: Users },
  { href: '/admin/hostels', label: 'Manage Hostels', icon: Building2 },
  { href: '/admin/complaints', label: 'All Complaints', icon: FileText },
  { href: '/admin/approvals', label: 'Pending Approvals', icon: UserCheck },
  { href: '/admin/analytics', label: 'Reports & Analytics', icon: BarChart3 },
];

export default function AdminApprovalsPage() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState('');

  async function loadPending() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users?approvalStatus=pending');
      const data = await res.json();
      if (res.ok) {
        setPendingUsers(data.users || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPending();
  }, []);

  async function handleApproval(userId, status) {
    setActionLoading(userId);
    setMessage('');
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvalStatus: status }),
      });
      const data = await res.json();
      if (res.ok) {
        setPendingUsers(pendingUsers.filter((u) => u._id !== userId));
        setMessage(`User ${status === 'approved' ? 'approved' : 'rejected'} successfully.`);
      } else {
        setMessage(data.error || 'Failed to update approval status.');
      }
    } catch (err) {
      setMessage('Something went wrong.');
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="admin">
      <PageHeader
        title="Pending Registrations"
        subtitle="Review and approve technician and warden registration requests"
      />

      {message && (
        <div className="mb-6 p-4 rounded-xl border border-blue-100 bg-blue-50 text-sm text-blue-700">
          {message}
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Checking for pending requests..." />
      ) : pendingUsers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
          <div
            className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4 text-white"
            style={{ backgroundColor: '#059669' }}
          >
            <Check size={28} />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">All caught up!</h3>
          <p className="text-sm text-gray-500">There are no pending account approval requests at this moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pendingUsers.map((user) => (
            <div
              key={user._id}
              className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-base">{user.name}</h3>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize mt-1 bg-amber-100 text-amber-800">
                      {user.role}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600 my-4 border-t border-b border-gray-50 py-3">
                  <div className="flex items-center gap-2">
                    <Mail size={15} className="text-gray-400" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={15} className="text-gray-400" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  {user.specialization && (
                    <div className="flex items-center gap-2">
                      <Wrench size={15} className="text-gray-400" />
                      <span>Specialization: <strong>{user.specialization}</strong></span>
                    </div>
                  )}
                  {user.hostel?.name && (
                    <div className="flex items-center gap-2">
                      <Building2 size={15} className="text-gray-400" />
                      <span>Hostel: {user.hostel.name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => handleApproval(user._id, 'approved')}
                  disabled={actionLoading === user._id}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  <Check size={14} />
                  Approve
                </button>
                <button
                  onClick={() => handleApproval(user._id, 'rejected')}
                  disabled={actionLoading === user._id}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  <X size={14} />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
