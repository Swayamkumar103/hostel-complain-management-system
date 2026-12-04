'use client';

import { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, Building2, FileText,
  UserCheck, BarChart3, AlertTriangle, CheckCircle, Clock, Wrench
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';
import DashboardCard from '@/components/DashboardCard';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Manage Users', icon: Users },
  { href: '/admin/hostels', label: 'Manage Hostels', icon: Building2 },
  { href: '/admin/complaints', label: 'All Complaints', icon: FileText },
  { href: '/admin/approvals', label: 'Pending Approvals', icon: UserCheck },
  { href: '/admin/analytics', label: 'Reports & Analytics', icon: BarChart3 },
];

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await fetch('/api/admin/analytics');
        const json = await res.json();
        if (res.ok) {
          setData(json);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <DashboardLayout navItems={navItems} requiredRole="admin">
        <LoadingSpinner text="Crunching system analytics..." />
      </DashboardLayout>
    );
  }

  const { summary, categoryStats, hostelStats, technicianPerformance, monthlyStats } = data || {
    summary: {},
    categoryStats: [],
    hostelStats: [],
    technicianPerformance: [],
    monthlyStats: [],
  };

  // Find max monthly count for CSS bar scale
  const maxMonthly = Math.max(...monthlyStats.map((m) => m.count), 1);
  const maxCategory = Math.max(...categoryStats.map((c) => c.count), 1);

  return (
    <DashboardLayout navItems={navItems} requiredRole="admin">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Detailed metrics on complaint volumes, hostel breakdowns, and technician performance"
      />

      {/* Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <DashboardCard title="Total Complaints" value={summary.totalComplaints} icon={FileText} color="#5038FF" bgColor="#EEF2FF" />
        <DashboardCard title="Pending" value={summary.pendingComplaints} icon={Clock} color="#F59E0B" bgColor="#FFFBEB" />
        <DashboardCard title="In Progress" value={summary.inProgressComplaints} icon={Wrench} color="#8B5CF6" bgColor="#F5F3FF" />
        <DashboardCard title="Completed" value={summary.completedComplaints} icon={CheckCircle} color="#059669" bgColor="#ECFDF5" />
        <DashboardCard title="Overdue" value={summary.overdueComplaints} icon={AlertTriangle} color="#DC2626" bgColor="#FEF2F2" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Complaint Trend (Simple clean bar chart) */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 text-base mb-1">Monthly Complaint Volume</h3>
          <p className="text-xs text-gray-500 mb-6">Recent 6-month complaint submission activity</p>

          <div className="flex items-end justify-between gap-4 h-44 pt-4 border-b border-gray-100">
            {monthlyStats.map((m) => {
              const heightPct = Math.round((m.count / maxMonthly) * 100);
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center h-full justify-end">
                  <span className="text-xs font-semibold text-gray-700 mb-1">{m.count}</span>
                  <div
                    className="w-full max-w-[40px] rounded-t-lg transition-all"
                    style={{
                      height: `${Math.max(heightPct, 6)}%`,
                      backgroundColor: '#5038FF',
                    }}
                  />
                  <span className="text-xs text-gray-500 mt-2 font-medium">{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 text-base mb-1">Complaints by Category</h3>
          <p className="text-xs text-gray-500 mb-5">Distribution of problems across maintenance types</p>

          {categoryStats.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No complaints recorded yet</p>
          ) : (
            <div className="space-y-3">
              {categoryStats.map((c) => {
                const pct = Math.round((c.count / maxCategory) * 100);
                return (
                  <div key={c.category}>
                    <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                      <span>{c.category}</span>
                      <span className="text-gray-900 font-bold">{c.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: '#5038FF' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hostel-wise complaints */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 text-base mb-1">Hostel-wise Breakdown</h3>
          <p className="text-xs text-gray-500 mb-5">Complaints originating from each campus hostel</p>

          {hostelStats.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No hostel complaint data</p>
          ) : (
            <div className="space-y-3">
              {hostelStats.map((h) => (
                <div key={h.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Building2 size={18} className="text-indigo-600" />
                    <span className="text-sm font-semibold text-gray-800">{h.name}</span>
                  </div>
                  <span className="text-sm font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                    {h.count} complaints
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Technician Performance */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 text-base mb-1">Technician Performance</h3>
          <p className="text-xs text-gray-500 mb-5">Job completion and resolution metrics</p>

          {technicianPerformance.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No active technicians registered</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 pb-2">
                    <th className="pb-2 font-medium">Technician</th>
                    <th className="pb-2 font-medium text-center">Assigned</th>
                    <th className="pb-2 font-medium text-center">Done</th>
                    <th className="pb-2 font-medium text-right">Completion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {technicianPerformance.map((tech) => {
                    const rate = tech.assigned > 0 ? Math.round((tech.completed / tech.assigned) * 100) : 0;
                    return (
                      <tr key={tech.name}>
                        <td className="py-2.5">
                          <p className="font-semibold text-gray-900">{tech.name}</p>
                          <p className="text-gray-400 text-[11px]">{tech.specialization}</p>
                        </td>
                        <td className="py-2.5 text-center font-medium text-gray-700">{tech.assigned}</td>
                        <td className="py-2.5 text-center font-medium text-emerald-700">{tech.completed}</td>
                        <td className="py-2.5 text-right font-bold text-indigo-700">{rate}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
