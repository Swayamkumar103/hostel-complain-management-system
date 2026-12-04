'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard, Users, Building2, FileText,
  CheckCircle, Clock, AlertTriangle, UserCheck, BarChart3, User
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import DashboardCard from '@/components/DashboardCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Manage Users', icon: Users },
  { href: '/admin/hostels', label: 'Manage Hostels', icon: Building2 },
  { href: '/admin/complaints', label: 'All Complaints', icon: FileText },
  { href: '/admin/approvals', label: 'Pending Approvals', icon: UserCheck },
  { href: '/admin/analytics', label: 'Reports & Analytics', icon: BarChart3 },
  { href: '/admin/profile', label: 'My Profile', icon: User },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsRes, usersRes] = await Promise.all([
          fetch('/api/admin/stats'),
          fetch('/api/admin/users'),
        ]);
        const statsData = await statsRes.json();
        const usersData = await usersRes.json();
        if (statsRes.ok) setStats(statsData.stats);
        if (usersRes.ok) setRecentUsers((usersData.users || []).slice(0, 6));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="admin">
      <PageHeader title="Admin Dashboard" subtitle="Full system overview and management" />

      {loading ? <LoadingSpinner /> : (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <DashboardCard title="Total Users" value={stats?.totalUsers} icon={Users} color="#5038FF" bgColor="#EEF2FF" />
            <DashboardCard title="Students" value={stats?.totalStudents} icon={Users} color="#3B82F6" bgColor="#EFF6FF" />
            <DashboardCard title="Technicians" value={stats?.totalTechnicians} icon={Users} color="#F59E0B" bgColor="#FFFBEB" />
            <DashboardCard title="Wardens" value={stats?.totalWardens} icon={Users} color="#8B5CF6" bgColor="#F5F3FF" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <DashboardCard title="Hostels" value={stats?.totalHostels} icon={Building2} color="#059669" bgColor="#ECFDF5" />
            <DashboardCard title="Total Complaints" value={stats?.totalComplaints} icon={FileText} color="#6B7280" bgColor="#F9FAFB" />
            <DashboardCard title="Pending Complaints" value={stats?.pendingComplaints} icon={Clock} color="#F59E0B" bgColor="#FFFBEB" />
            <DashboardCard title="Pending Approvals" value={stats?.pendingApprovals} icon={UserCheck} color="#DC2626" bgColor="#FEF2F2" />
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Recent users */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Recent Users</h2>
                <Link href="/admin/users" className="text-sm font-medium hover:underline" style={{ color: '#5038FF' }}>View all</Link>
              </div>
              <div className="divide-y divide-gray-50">
                {recentUsers.map((u) => (
                  <div key={u._id} className="px-6 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: '#5038FF' }}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{u.name}</p>
                        <p className="text-xs text-gray-500 capitalize">{u.role}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      u.approvalStatus === 'approved' ? 'bg-green-100 text-green-700' :
                      u.approvalStatus === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {u.approvalStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                {[
                  { href: '/admin/approvals', label: 'Review Pending Approvals', icon: UserCheck, color: '#DC2626' },
                  { href: '/admin/hostels', label: 'Manage Hostels', icon: Building2, color: '#059669' },
                  { href: '/admin/users', label: 'Manage All Users', icon: Users, color: '#5038FF' },
                  { href: '/admin/complaints', label: 'View All Complaints', icon: FileText, color: '#F59E0B' },
                ].map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: action.color + '20' }}>
                        <Icon size={16} style={{ color: action.color }} />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{action.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
