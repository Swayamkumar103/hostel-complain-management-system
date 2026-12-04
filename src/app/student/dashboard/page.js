'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Clock, Wrench, CheckCircle, AlertCircle, Plus, Bell, User } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import DashboardCard from '@/components/DashboardCard';
import StatusBadge from '@/components/StatusBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

// Sidebar navigation items for students
const navItems = [
  { href: '/student/dashboard', label: 'Dashboard', icon: FileText },
  { href: '/student/complaints', label: 'My Complaints', icon: AlertCircle },
  { href: '/student/complaints/new', label: 'New Complaint', icon: Plus },
  { href: '/student/notifications', label: 'Notifications', icon: Bell },
  { href: '/student/profile', label: 'My Profile', icon: User },
];

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadComplaints() {
      try {
        const res = await fetch('/api/complaints');
        const data = await res.json();
        if (res.ok) setComplaints(data.complaints || []);
      } catch (error) {
        console.error('Error loading complaints:', error);
      } finally {
        setLoading(false);
      }
    }
    loadComplaints();
  }, []);

  // Count complaints by status for the stat cards
  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === 'pending').length,
    assigned: complaints.filter((c) => c.status === 'assigned').length,
    inProgress: complaints.filter((c) => c.status === 'in-progress').length,
    completed: complaints.filter((c) => c.status === 'completed').length,
  };

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="student">
      <PageHeader
        title="My Dashboard"
        subtitle="Overview of your maintenance complaints"
      >
        <Link
          href="/student/complaints/new"
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#5038FF' }}
        >
          <Plus size={16} />
          New Complaint
        </Link>
      </PageHeader>

      {/* Stat cards row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <DashboardCard title="Total" value={stats.total} icon={FileText} color="#5038FF" bgColor="#EEF2FF" />
        <DashboardCard title="Pending" value={stats.pending} icon={Clock} color="#F59E0B" bgColor="#FFFBEB" />
        <DashboardCard title="Assigned" value={stats.assigned} icon={Wrench} color="#3B82F6" bgColor="#EFF6FF" />
        <DashboardCard title="In Progress" value={stats.inProgress} icon={AlertCircle} color="#8B5CF6" bgColor="#F5F3FF" />
        <DashboardCard title="Completed" value={stats.completed} icon={CheckCircle} color="#059669" bgColor="#ECFDF5" />
      </div>

      {/* Recent complaints table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Complaints</h2>
          <Link href="/student/complaints" className="text-sm font-medium hover:underline" style={{ color: '#5038FF' }}>
            View all
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading complaints..." />
        ) : complaints.length === 0 ? (
          <div className="text-center py-16">
            <FileText size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm mb-4">No complaints submitted yet</p>
            <Link
              href="/student/complaints/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium"
              style={{ backgroundColor: '#5038FF' }}
            >
              <Plus size={15} />
              Submit your first complaint
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {complaints.slice(0, 6).map((complaint) => (
              <div key={complaint._id} className="px-6 py-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{complaint.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {complaint.category} · Room {complaint.roomNumber} · {formatDate(complaint.createdAt)}
                  </p>
                </div>
                <StatusBadge status={complaint.status} />
                <Link
                  href={`/student/complaints/${complaint._id}`}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 flex-shrink-0"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
