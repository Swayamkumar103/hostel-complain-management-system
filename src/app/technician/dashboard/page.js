'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Wrench, Clock, CheckCircle, AlertCircle, LayoutDashboard, User, Bell } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import DashboardCard from '@/components/DashboardCard';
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

export default function TechnicianDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await fetch('/api/complaints');
        const data = await res.json();
        if (res.ok) setJobs(data.complaints || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, []);

  const stats = {
    total: jobs.length,
    assigned: jobs.filter((j) => j.status === 'assigned').length,
    inProgress: jobs.filter((j) => j.status === 'in-progress').length,
    completed: jobs.filter((j) => j.status === 'completed').length,
  };

  const activeJobs = jobs.filter((j) => ['assigned', 'in-progress'].includes(j.status));

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="technician">
      <PageHeader title="My Dashboard" subtitle="Overview of your assigned maintenance jobs" />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard title="Total Jobs" value={stats.total} icon={Wrench} color="#5038FF" bgColor="#EEF2FF" />
        <DashboardCard title="Assigned" value={stats.assigned} icon={Clock} color="#F59E0B" bgColor="#FFFBEB" />
        <DashboardCard title="In Progress" value={stats.inProgress} icon={AlertCircle} color="#8B5CF6" bgColor="#F5F3FF" />
        <DashboardCard title="Completed" value={stats.completed} icon={CheckCircle} color="#059669" bgColor="#ECFDF5" />
      </div>

      {/* Active jobs requiring attention */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Active Jobs</h2>
          <Link href="/technician/jobs" className="text-sm font-medium hover:underline" style={{ color: '#5038FF' }}>
            View all
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading jobs..." />
        ) : activeJobs.length === 0 ? (
          <div className="text-center py-14">
            <CheckCircle size={40} className="mx-auto text-green-400 mb-3" />
            <p className="text-gray-500 text-sm font-medium">All caught up — no active jobs!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {activeJobs.slice(0, 5).map((job) => (
              <div key={job._id} className="px-6 py-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{job.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {job.category} · Room {job.roomNumber} · {formatDate(job.createdAt)}
                  </p>
                </div>
                <PriorityBadge priority={job.priority} />
                <StatusBadge status={job.status} />
                <Link
                  href={`/technician/jobs/${job._id}`}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 flex-shrink-0"
                >
                  Work on it
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
