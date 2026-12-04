'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Users, Wrench, Clock, LayoutDashboard, ArrowLeft, Bell, Tag, MapPin, User } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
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

export default function WardenComplaintDetail() {
  const router = useRouter();
  const [complaintId, setComplaintId] = useState('');

  const [complaint, setComplaint] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Form fields for the update form
  const [selectedTechnician, setSelectedTechnician] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('medium');
  const [scheduledDate, setScheduledDate] = useState('');

  useEffect(() => {
    const id = window.location.pathname.split('/').filter(Boolean).pop();
    setComplaintId(id || '');
  }, []);

  useEffect(() => {
    if (!complaintId) return;

    async function loadData() {
      try {
        const [compRes, techRes, histRes] = await Promise.all([
          fetch(`/api/complaints/${complaintId}`),
          fetch('/api/users/technicians'),
          fetch(`/api/complaint-history/${complaintId}`),
        ]);
        const compData = await compRes.json();
        const techData = await techRes.json();
        const histData = await histRes.json();

        if (compRes.ok) {
          setComplaint(compData.complaint);
          setSelectedTechnician(compData.complaint.assignedTechnician?._id || '');
          setSelectedPriority(compData.complaint.priority || 'medium');
          setScheduledDate(
            compData.complaint.scheduledDate
              ? new Date(compData.complaint.scheduledDate).toISOString().split('T')[0]
              : ''
          );
        }
        if (techRes.ok) setTechnicians(techData.technicians || []);
        if (histRes.ok) setHistory(histData.history || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [complaintId]);

  async function handleUpdate(e) {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      const res = await fetch(`/api/complaints/${complaintId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priority: selectedPriority,
          assignedTechnicianId: selectedTechnician || null,
          scheduledDate: scheduledDate || null,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setComplaint(data.complaint);
        setMessage({ text: 'Complaint updated successfully!', type: 'success' });
        // Reload history
        const histRes = await fetch(`/api/complaint-history/${complaintId}`);
        const histData = await histRes.json();
        if (histRes.ok) setHistory(histData.history || []);
      } else {
        setMessage({ text: data.error || 'Update failed', type: 'error' });
      }
    } catch (err) {
      setMessage({ text: 'Something went wrong', type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  function formatDate(d) {
    if (!d) return 'Not set';
    return new Date(d).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  if (loading) return <DashboardLayout navItems={navItems} requiredRole="warden"><LoadingSpinner /></DashboardLayout>;
  if (!complaint) return <DashboardLayout navItems={navItems} requiredRole="warden"><p className="text-gray-500">Complaint not found.</p></DashboardLayout>;

  return (
    <DashboardLayout navItems={navItems} requiredRole="warden">
      <PageHeader title="Manage Complaint" subtitle={complaint.title}>
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
        >
          <ArrowLeft size={16} /> Back
        </button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: complaint info + update form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Complaint info */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h2 className="text-lg font-bold text-gray-900">{complaint.title}</h2>
              <StatusBadge status={complaint.status} />
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-5">{complaint.description}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-500"><Tag size={14} /><span>{complaint.category}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-500"><MapPin size={14} /><span>Room {complaint.roomNumber}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-500"><User size={14} /><span>{complaint.student?.name}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-500"><Clock size={14} /><span>{formatDate(complaint.createdAt)}</span></div>
            </div>
          </div>

          {/* Update form */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-5">Update Complaint</h3>

            {message.text && (
              <div className={`mb-5 p-3 rounded-xl border text-sm ${message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              {/* Priority */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Priority Level</label>
                <select
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
                >
                  <option value="urgent">🔴 Urgent — resolve within 24 hours</option>
                  <option value="high">🟠 High — resolve within 48 hours</option>
                  <option value="medium">🟡 Medium — resolve within 72 hours</option>
                  <option value="low">🟢 Low — resolve within 5 days</option>
                </select>
              </div>

              {/* Assign technician */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Assign Technician</label>
                <select
                  value={selectedTechnician}
                  onChange={(e) => setSelectedTechnician(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
                >
                  <option value="">— Unassigned —</option>
                  {technicians.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.specialization}) — {t.activeJobs} active job{t.activeJobs !== 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Schedule date */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Schedule Maintenance Date</label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#5038FF' }}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>

        {/* Right: activity timeline */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-5">Activity Timeline</h3>
          {history.length === 0 ? (
            <p className="text-sm text-gray-400">No activity yet</p>
          ) : (
            <div className="space-y-4">
              {history.map((entry, i) => (
                <div key={entry._id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: '#5038FF' }} />
                    {i < history.length - 1 && <div className="w-px flex-1 bg-gray-200 my-1" />}
                  </div>
                  <div className="pb-3">
                    <p className="text-xs font-semibold text-gray-900">{entry.action}</p>
                    <p className="text-xs text-gray-500">{entry.performedBy?.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(entry.createdAt)}</p>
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
