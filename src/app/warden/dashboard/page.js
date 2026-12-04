'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Users, Wrench, Clock, LayoutDashboard, CheckCircle, AlertTriangle, Bell } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import DashboardCard from '@/components/DashboardCard';
import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/warden/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/warden/complaints', label: 'All Complaints', icon: FileText },
  { href: '/warden/technicians', label: 'Technicians', icon: Users },
  { href: '/warden/notifications', label: 'Notifications', icon: Bell },
  { href: '/warden/profile', label: 'My Profile', icon: Wrench },
];

export default function WardenDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(null);

  useEffect(() => {
    setCurrentTime(Date.now());

    async function loadData() {
      try {
        const [compRes, techRes] = await Promise.all([
          fetch('/api/complaints'),
          fetch('/api/users/technicians'),
        ]);
        const compData = await compRes.json();
        const techData = await techRes.json();
        if (compRes.ok) setComplaints(compData.complaints || []);
        if (techRes.ok) setTechnicians(techData.technicians || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === 'pending').length,
    assigned: complaints.filter((c) => c.status === 'assigned').length,
    inProgress: complaints.filter((c) => c.status === 'in-progress').length,
    completed: complaints.filter((c) => c.status === 'completed').length,
    // A complaint is overdue if it has a scheduled date in the past and isn't completed
    overdue: complaints.filter((c) => {
      if (c.status === 'completed') return false;
      if (!c.scheduledDate) return false;
      return currentTime !== null && new Date(c.scheduledDate).getTime() < currentTime;
    }).length,
  };

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="warden">
      <PageHeader title="Warden Dashboard" subtitle="Manage and monitor all hostel complaints" />

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
        <DashboardCard title="Total" value={stats.total} icon={FileText} color="#5038FF" bgColor="#EEF2FF" />
        <DashboardCard title="Pending" value={stats.pending} icon={Clock} color="#F59E0B" bgColor="#FFFBEB" />
        <DashboardCard title="Assigned" value={stats.assigned} icon={Wrench} color="#3B82F6" bgColor="#EFF6FF" />
        <DashboardCard title="In Progress" value={stats.inProgress} icon={AlertTriangle} color="#8B5CF6" bgColor="#F5F3FF" />
        <DashboardCard title="Completed" value={stats.completed} icon={CheckCircle} color="#059669" bgColor="#ECFDF5" />
        <DashboardCard title="Overdue" value={stats.overdue} icon={AlertTriangle} color="#DC2626" bgColor="#FEF2F2" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent complaints */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Recent Complaints</h2>
            <Link href="/warden/complaints" className="text-sm font-medium hover:underline" style={{ color: '#5038FF' }}>
              View all
            </Link>
          </div>

          {loading ? <LoadingSpinner /> : (
            <div className="divide-y divide-gray-50">
              {complaints.slice(0, 7).map((c) => (
                <div key={c._id} className="px-6 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{c.title}</p>
                    <p className="text-xs text-gray-500">{c.student?.name} · {c.category} · {formatDate(c.createdAt)}</p>
                  </div>
                  <PriorityBadge priority={c.priority} />
                  <StatusBadge status={c.status} />
                  <Link
                    href={`/warden/complaints/${c._id}`}
                    className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700 flex-shrink-0"
                  >
                    Manage
                  </Link>
                </div>
              ))}
              {complaints.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-sm text-gray-400">No complaints yet</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Technician workload */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Technician Workload</h2>
          </div>
          {loading ? <LoadingSpinner /> : (
            <div className="p-4 space-y-3">
              {technicians.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">No technicians available</p>
              ) : technicians.map((tech) => (
                <div key={tech._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{tech.name}</p>
                    <p className="text-xs text-gray-500">{tech.specialization}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className="text-lg font-bold"
                      style={{ color: tech.activeJobs > 3 ? '#DC2626' : '#059669' }}
                    >
                      {tech.activeJobs}
                    </p>
                    <p className="text-xs text-gray-400">active jobs</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
