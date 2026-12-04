'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, AlertCircle, Clock, Plus, Bell, User } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import ComplaintCard from '@/components/ComplaintCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import SearchBar from '@/components/SearchBar';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/student/dashboard', label: 'Dashboard', icon: FileText },
  { href: '/student/complaints', label: 'My Complaints', icon: AlertCircle },
  { href: '/student/complaints/new', label: 'New Complaint', icon: Plus },
  { href: '/student/notifications', label: 'Notifications', icon: Bell },
  { href: '/student/profile', label: 'My Profile', icon: User },
];

export default function StudentComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    async function loadComplaints() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.append('status', statusFilter);
        if (categoryFilter) params.append('category', categoryFilter);

        const res = await fetch(`/api/complaints?${params.toString()}`);
        const data = await res.json();
        if (res.ok) setComplaints(data.complaints || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadComplaints();
  }, [statusFilter, categoryFilter]);

  // Local search filtering
  const filtered = complaints.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout navItems={navItems} requiredRole="student">
      <PageHeader title="My Complaints" subtitle="All your submitted maintenance complaints">
        <Link
          href="/student/complaints/new"
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium hover:opacity-90"
          style={{ backgroundColor: '#5038FF' }}
        >
          <Plus size={16} />
          New Complaint
        </Link>
      </PageHeader>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search complaints..." />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 text-sm border text-black border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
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
          className="px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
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
        <LoadingSpinner text="Loading complaints..." />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <FileText size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No complaints found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((complaint) => (
            <ComplaintCard key={complaint._id} complaint={complaint} linkPrefix="/student/complaints" />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
