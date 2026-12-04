'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Wrench, Clock, LayoutDashboard, User, Bell } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import SearchBar from '@/components/SearchBar';
import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/technician/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/technician/jobs', label: 'My Jobs', icon: Wrench },
  { href: '/technician/notifications', label: 'Notifications', icon: Bell },
  { href: '/technician/profile', label: 'My Profile', icon: User },
];

export default function TechnicianJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    async function loadJobs() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.append('status', statusFilter);
        const res = await fetch(`/api/complaints?${params.toString()}`);
        const data = await res.json();
        if (res.ok) setJobs(data.complaints || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, [statusFilter]);

  const filtered = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.category.toLowerCase().includes(search.toLowerCase())
  );

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="technician">
      <PageHeader title="My Jobs" subtitle="All complaints assigned to you" />

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search jobs..." />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 text-sm border border-gray-200 text-black rounded-xl focus:outline-none bg-white"
        >
          <option value="">All Statuses</option>
          <option value="assigned">Assigned</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading jobs..." />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Job</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Priority</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((job) => (
                  <tr key={job._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-900 truncate max-w-xs">{job.title}</p>
                      <p className="text-xs text-gray-500">{job.category} · Room {job.roomNumber}</p>
                    </td>
                    <td className="px-5 py-4"><PriorityBadge priority={job.priority} /></td>
                    <td className="px-5 py-4"><StatusBadge status={job.status} /></td>
                    <td className="px-5 py-4 text-xs text-gray-500 whitespace-nowrap">{formatDate(job.createdAt)}</td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/technician/jobs/${job._id}`}
                        className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-14">
                <Wrench size={36} className="mx-auto text-gray-300 mb-3" />
                <p className="text-sm text-gray-400">No jobs found</p>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
