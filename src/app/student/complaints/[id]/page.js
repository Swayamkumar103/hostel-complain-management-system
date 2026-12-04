'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, AlertCircle, Bell, Plus, ArrowLeft, User, MapPin, Tag, Calendar } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/student/dashboard', label: 'Dashboard', icon: FileText },
  { href: '/student/complaints', label: 'My Complaints', icon: AlertCircle },
  { href: '/student/complaints/new', label: 'New Complaint', icon: Plus },
  { href: '/student/notifications', label: 'Notifications', icon: Bell },
  { href: '/student/profile', label: 'My Profile', icon: User },
];

export default function ComplaintDetail() {
  const router = useRouter();
  const [complaintId, setComplaintId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const id = window.location.pathname.split('/').filter(Boolean).pop();
    setComplaintId(id || '');
  }, []);

  useEffect(() => {
    if (!complaintId) return;

    async function loadData() {
      try {
        const [compRes, histRes] = await Promise.all([
          fetch(`/api/complaints/${complaintId}`),
          fetch(`/api/complaint-history/${complaintId}`),
        ]);
        const compData = await compRes.json();
        const histData = await histRes.json();
        if (compRes.ok) setComplaint(compData.complaint);
        if (histRes.ok) setHistory(histData.history || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [complaintId]);

  function formatDate(dateStr) {
    if (!dateStr) return 'Not set';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  async function deleteComplaint() {
    if (!confirm('Delete this pending complaint?')) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/complaints/${complaintId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        router.push('/student/complaints');
      } else {
        alert(data.error || 'Could not delete complaint');
      }
    } catch (error) {
      alert('Could not delete complaint');
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <DashboardLayout navItems={navItems} requiredRole="student"><LoadingSpinner /></DashboardLayout>;
  if (!complaint) return <DashboardLayout navItems={navItems} requiredRole="student"><p className="text-gray-500">Complaint not found.</p></DashboardLayout>;

  return (
    <DashboardLayout navItems={navItems} requiredRole="student">
      <PageHeader title="Complaint Details" subtitle={`Submitted on ${formatDate(complaint.createdAt)}`}>
        {complaint.status === 'pending' && (
          <button
            type="button"
            onClick={deleteComplaint}
            disabled={deleting}
            className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-xl hover:bg-red-50 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete Complaint'}
          </button>
        )}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
        >
          <ArrowLeft size={16} /> Back
        </button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: main complaint info */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title, status, description */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h2 className="text-lg font-bold text-gray-900">{complaint.title}</h2>
              <StatusBadge status={complaint.status} />
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-5">{complaint.description}</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Tag size={14} className="flex-shrink-0" />
                <span>{complaint.category}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <MapPin size={14} className="flex-shrink-0" />
                <span>Room {complaint.roomNumber}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <FileText size={14} className="flex-shrink-0" />
                <span>{complaint.hostel?.name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar size={14} className="flex-shrink-0" />
                <span>{formatDate(complaint.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Priority and schedule */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Priority</h3>
            <PriorityBadge priority={complaint.priority} />
            {complaint.scheduledDate && (
              <p className="text-sm text-gray-500 mt-3">
                📅 Scheduled: {formatDate(complaint.scheduledDate)}
              </p>
            )}
          </div>

          {/* Assigned technician (if any) */}
          {complaint.assignedTechnician && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Assigned Technician</h3>
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg"
                  style={{ backgroundColor: '#5038FF' }}
                >
                  {complaint.assignedTechnician.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{complaint.assignedTechnician.name}</p>
                  <p className="text-xs text-gray-500">{complaint.assignedTechnician.specialization}</p>
                  {complaint.assignedTechnician.phone && (
                    <p className="text-xs text-gray-500">📞 {complaint.assignedTechnician.phone}</p>
                  )}
                </div>
              </div>

              {complaint.workNotes && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-xs font-semibold text-gray-700 mb-1">Work Notes from Technician:</p>
                  <p className="text-sm text-gray-600">{complaint.workNotes}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: activity timeline */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-5">Activity Timeline</h3>
          {history.length === 0 ? (
            <p className="text-sm text-gray-400">No activity recorded yet</p>
          ) : (
            <div className="space-y-4">
              {history.map((entry, index) => (
                <div key={entry._id} className="flex gap-3">
                  {/* Dot + line */}
                  <div className="flex flex-col items-center">
                    <div
                      className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0"
                      style={{ backgroundColor: '#5038FF' }}
                    />
                    {index < history.length - 1 && (
                      <div className="w-px flex-1 bg-gray-200 my-1" />
                    )}
                  </div>
                  {/* Text */}
                  <div className="pb-3">
                    <p className="text-xs font-semibold text-gray-900">{entry.action}</p>
                    {entry.details && <p className="text-xs text-gray-500">{entry.details}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">
                      {entry.performedBy?.name} · {formatDate(entry.createdAt)}
                    </p>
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
