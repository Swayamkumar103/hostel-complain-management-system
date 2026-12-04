'use client';

import { useState, useEffect } from 'react';
import { FileText, Users, Wrench, Clock, LayoutDashboard, Bell } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/warden/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/warden/complaints', label: 'All Complaints', icon: FileText },
  { href: '/warden/technicians', label: 'Technicians', icon: Users },
  { href: '/warden/notifications', label: 'Notifications', icon: Bell },
  { href: '/warden/profile', label: 'My Profile', icon: Wrench },
];

export default function WardenTechnicians() {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/users/technicians');
        const data = await res.json();
        if (res.ok) setTechnicians(data.technicians || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <DashboardLayout navItems={navItems} requiredRole="warden">
      <PageHeader title="Technicians" subtitle="View all approved technicians and their current workload" />

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {technicians.map((tech) => (
            <div key={tech._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              {/* Avatar + name */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold"
                  style={{ backgroundColor: '#5038FF' }}
                >
                  {tech.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{tech.name}</p>
                  <span className="inline-block px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">
                    {tech.specialization}
                  </span>
                </div>
              </div>

              {/* Contact info */}
              <div className="space-y-1.5 text-sm text-gray-600 mb-4">
                <p>✉️ {tech.email}</p>
                <p>📞 {tech.phone || 'Not provided'}</p>
              </div>

              {/* Workload indicator */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className="text-sm text-gray-500">Active Jobs</span>
                <span
                  className="text-xl font-bold"
                  style={{ color: tech.activeJobs > 3 ? '#DC2626' : '#059669' }}
                >
                  {tech.activeJobs}
                </span>
              </div>

              {/* Workload bar */}
              <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min((tech.activeJobs / 5) * 100, 100)}%`,
                    backgroundColor: tech.activeJobs > 3 ? '#DC2626' : '#059669',
                  }}
                />
              </div>
            </div>
          ))}

          {technicians.length === 0 && (
            <div className="col-span-3 text-center py-16 bg-white rounded-2xl border border-gray-100">
              <Users size={40} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No approved technicians found</p>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
