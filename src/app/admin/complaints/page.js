'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard, Users, Building2, FileText,
  UserCheck, Tag, MapPin, BarChart3
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import SearchBar from '@/components/SearchBar';
import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';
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

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  async function loadComplaints() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (categoryFilter) params.append('category', categoryFilter);

      const res = await fetch(`/api/complaints?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setComplaints(data.complaints || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, categoryFilter]);

  const filtered = complaints.filter((c) => {
    const term = search.toLowerCase();
    return (
      c.title?.toLowerCase().includes(term) ||
      c.student?.name?.toLowerCase().includes(term) ||
      c.hostel?.name?.toLowerCase().includes(term) ||
      c.roomNumber?.toLowerCase().includes(term) ||
      c.assignedTechnician?.name?.toLowerCase().includes(term)
    );
  });

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="admin">
      <PageHeader
        title="All System Complaints"
        subtitle="Full visibility into all student complaints across all campus hostels"
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, student, hostel, room, technician..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none bg-white"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="assigned">Assigned</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none bg-white"
        >
          <option value="">All Categories</option>
          <option value="Electrical">Electrical</option>
          <option value="Plumbing">Plumbing</option>
          <option value="Carpentry">Carpentry</option>
          <option value="Masonry">Masonry</option>
          <option value="Appliance">Appliance</option>
          <option value="Cleaning">Cleaning</option>
          <option value="General Maintenance">General Maintenance</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading all complaints..." />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="px-5 py-3">Complaint Details</th>
                  <th className="px-5 py-3">Hostel & Room</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Technician</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-sm font-semibold text-gray-900 truncate max-w-xs">{c.title}</p>
                      <p className="text-xs text-gray-500">{c.category}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-700">
                      <p className="font-medium text-gray-900">{c.hostel?.name || '—'}</p>
                      <p className="text-gray-500">Room {c.roomNumber}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-700">
                      <p className="font-medium text-gray-900">{c.student?.name || '—'}</p>
                      <p className="text-gray-400">{c.student?.email || ''}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-700">
                      {c.assignedTechnician ? (
                        <>
                          <p className="font-medium text-indigo-700">{c.assignedTechnician.name}</p>
                          <p className="text-gray-400">{c.assignedTechnician.specialization}</p>
                        </>
                      ) : (
                        <span className="text-gray-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3"><PriorityBadge priority={c.priority} /></td>
                    <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-5 py-3 text-xs text-gray-400 whitespace-nowrap">{formatDate(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <FileText size={36} className="mx-auto text-gray-300 mb-2" />
                <p className="text-sm text-gray-500">No complaints match your criteria</p>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
