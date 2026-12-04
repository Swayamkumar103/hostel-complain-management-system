'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Wrench, Clock, LayoutDashboard, User, Bell, ArrowLeft, Tag, MapPin, Calendar, Save, CheckCircle } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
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

export default function TechnicianJobDetail() {
  const router = useRouter();
  const [jobId, setJobId] = useState('');

  const [job, setJob] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Form state
  const [newStatus, setNewStatus] = useState('');
  const [workNotes, setWorkNotes] = useState('');
  const [completionFiles, setCompletionFiles] = useState([]);

  useEffect(() => {
    const id = window.location.pathname.split('/').filter(Boolean).pop();
    setJobId(id || '');
  }, []);

  useEffect(() => {
    if (!jobId) return;

    async function loadData() {
      try {
        const [jobRes, histRes] = await Promise.all([
          fetch(`/api/complaints/${jobId}`),
          fetch(`/api/complaint-history/${jobId}`),
        ]);
        const jobData = await jobRes.json();
        const histData = await histRes.json();

        if (jobRes.ok) {
          setJob(jobData.complaint);
          setNewStatus(jobData.complaint.status);
          setWorkNotes(jobData.complaint.workNotes || '');
        }
        if (histRes.ok) setHistory(histData.history || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [jobId]);

  async function handleUpdate(e) {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      let completionPhotos = job.completionPhotos || [];
      if (completionFiles.length > 0) {
        const uploadData = new FormData();
        completionFiles.forEach((file) => uploadData.append('files', file));
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: uploadData,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) {
          setMessage({ text: uploadJson.error || 'Photo upload failed', type: 'error' });
          setSaving(false);
          return;
        }
        completionPhotos = uploadJson.urls;
      }

      const res = await fetch(`/api/complaints/${jobId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, workNotes, completionPhotos }),
      });
      const data = await res.json();

      if (res.ok) {
        setJob(data.complaint);
        setMessage({ text: 'Job updated successfully!', type: 'success' });
        // Reload history
        const histRes = await fetch(`/api/complaint-history/${jobId}`);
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

  if (loading) return <DashboardLayout navItems={navItems} requiredRole="technician"><LoadingSpinner /></DashboardLayout>;
  if (!job) return <DashboardLayout navItems={navItems} requiredRole="technician"><p className="text-gray-500">Job not found.</p></DashboardLayout>;

  return (
    <DashboardLayout navItems={navItems} requiredRole="technician">
      <PageHeader title="Job Details" subtitle={job.title}>
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
        >
          <ArrowLeft size={16} /> Back
        </button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: job info + update form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Job info card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h2 className="text-lg font-bold text-gray-900">{job.title}</h2>
              <StatusBadge status={job.status} />
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-5">{job.description}</p>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-500"><Tag size={14} /><span>{job.category}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-500"><MapPin size={14} /><span>Room {job.roomNumber}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-500"><MapPin size={14} /><span>{job.hostel?.name}</span></div>
              {job.scheduledDate && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar size={14} />
                  <span>Scheduled: {formatDate(job.scheduledDate)}</span>
                </div>
              )}
            </div>

            <PriorityBadge priority={job.priority} />
          </div>

          {/* Update job status form */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-5">Update Job</h3>

            {message.text && (
              <div className={`mb-5 p-3 rounded-xl border text-sm ${message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
                {message.text}
              </div>
            )}

            {job.status === 'completed' ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-center gap-2 text-green-700 font-medium mb-1">
                  <CheckCircle size={18} />
                  <span>This job has been completed</span>
                </div>
                <p className="text-xs text-green-600">Completed on: {formatDate(job.completedAt)}</p>
              </div>
            ) : (
              <form onSubmit={handleUpdate} className="space-y-4">
                {/* Status update */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Update Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
                  >
                    <option value="assigned">Assigned — Not started yet</option>
                    <option value="in-progress">In Progress — Currently working</option>
                    <option value="completed">Completed — Work is done</option>
                  </select>
                </div>

                {/* Work notes */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-900">Work Notes</label>
                  <textarea
                    value={workNotes}
                    onChange={(e) => setWorkNotes(e.target.value)}
                    placeholder="Describe what was done, parts used, observations, any follow-up needed..."
                    rows={5}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Completion Photos</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setCompletionFiles(Array.from(e.target.files || []).slice(0, 5))}
                    className="w-full text-sm  file:mr-3 text-black file:rounded-lg file:border-0 file:px-3 file:py-2 file:bg-indigo-50 file:text-indigo-700"
                  />
                  <p className="text-xs text-gray-400">Up to 5 images, 5 MB each</p>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: '#5038FF' }}
                >
                  <Save size={15} />
                  {saving ? 'Updating...' : 'Update Job'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: activity timeline */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-5">Activity Timeline</h3>
          {history.length === 0 ? (
            <p className="text-sm text-gray-400">No activity recorded yet</p>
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
